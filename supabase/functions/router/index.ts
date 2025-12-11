import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

// Service URLs (Environmental or internal)
const SCORING_SPEAKING_URL = Deno.env.get("SCORING_SPEAKING_URL") || "http://localhost:54321/functions/v1/score-speaking";
const SCORING_WRITING_URL = Deno.env.get("SCORING_WRITING_URL") || "http://localhost:54321/functions/v1/score-writing";
const PRACTICE_GEN_URL = Deno.env.get("PRACTICE_GEN_URL") || "http://localhost:54321/functions/v1/generate-practice";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

    try {
        const supabaseClient = createClient(
            Deno.env.get("SUPABASE_URL") ?? "",
            Deno.env.get("SUPABASE_ANON_KEY") ?? "",
            { global: { headers: { Authorization: req.headers.get("Authorization")! } } }
        );

        // 1. Parse Request
        const { module, task_type, prompt_text, response_text, audio_path } = await req.json();

        // 2. Route to Scoring Engine
        let scoreResult;
        let serviceUrl;
        let payload;

        if (module === "speaking") {
            serviceUrl = SCORING_SPEAKING_URL;
            payload = { question_text: prompt_text, transcript: response_text }; // TODO: Handle Audio STT here or before? MVP assumes text/transcript for now as per Phase 1
        } else {
            serviceUrl = SCORING_WRITING_URL;
            payload = { task_type, prompt_text, response_text };
        }

        console.log(`Routing to ${module} engine...`);
        // Call Scoring Service (Microservice architectural style)
        const scoreResponse = await fetch(serviceUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${Deno.env.get("GEMINI_API_KEY")}` }, // Internal Auth or Service key
            body: JSON.stringify(payload)
        });

        if (!scoreResponse.ok) throw new Error(`Scoring Failed: ${await scoreResponse.text()}`);
        scoreResult = await scoreResponse.json();

        // 3. Save to Database (Submissions & Scores tables)
        // (Mocking User ID for MVP if auth header missing, else use getUser)
        const { data: { user } } = await supabaseClient.auth.getUser();
        const userId = user?.id || "00000000-0000-0000-0000-000000000000"; // Fallback for dev

        const { data: submissionData, error: subError } = await supabaseClient
            .from("submissions")
            .insert({ user_id: userId, module, task_type, prompt_text, response_text, audio_path })
            .select().single();

        if (subError) throw subError;

        const { error: scoreDbError } = await supabaseClient
            .from("scores")
            .insert({
                submission_id: submissionData.id,
                overall_band: scoreResult.overall_band,
                criteria_scores: scoreResult.criteria,
                feedback_json: scoreResult,
                engine_version: "v1.0-core"
            });

        if (scoreDbError) throw scoreDbError;

        // 4. Trigger Practice Generator (Async or Sync? Sync for MVP feedback loop)
        // Extract weaknesses from feedback to feed the generator
        const weaknesses = scoreResult.feedback
            .filter((f: any) => f.type === "weakness")
            .map((f: any) => f.text.substring(0, 20)); // simplistic tag extraction

        let practicePlan = null;
        if (weaknesses.length > 0) {
            console.log("Generating Practice Plan...");
            const practiceResponse = await fetch(PRACTICE_GEN_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    current_band: scoreResult.overall_band,
                    weakness_tags: weaknesses,
                    module_focus: module
                })
            });

            if (practiceResponse.ok) {
                practicePlan = await practiceResponse.json();
                await supabaseClient.from("practice_plans").insert({
                    submission_id: submissionData.id,
                    weakness_tags: weaknesses,
                    plan_json: practicePlan
                });
            }
        }

        // 5. Return Unified Response
        return new Response(JSON.stringify({
            success: true,
            submission_id: submissionData.id,
            score: scoreResult,
            practice: practicePlan
        }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    }
});
