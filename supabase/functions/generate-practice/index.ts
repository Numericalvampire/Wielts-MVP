// [LOCKED VERSION - DO NOT REGENERATE]
// Version: v1.0-core - Verified with Gemini 3 Pro
// Date: 2025-12-09
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.1.3";
import { PracticeInputSchema, PracticePackageSchema } from "./schema.ts";
import { SYSTEM_PROMPT, getUserPrompt } from "./prompt.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

    try {
        const apiKey = Deno.env.get("GEMINI_API_KEY");
        if (!apiKey) throw new Error("Missing GEMINI_API_KEY");

        const body = await req.json();

        // 1. Validate Input
        const parseResult = PracticeInputSchema.safeParse(body);
        if (!parseResult.success) {
            return new Response(JSON.stringify({ error: parseResult.error }), {
                status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" }
            });
        }
        const { current_band, weakness_tags, module_focus } = parseResult.data;

        // 2. Call Gemini
        const genAI = new GoogleGenerativeAI(apiKey);
        // Use Gemini 3 for creative content generation
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-pro", // Fallback to stable if preview is flaky, or use "gemini-3-pro-preview" via updated SDK if environment allows
            generationConfig: { responseMimeType: "application/json", temperature: 0.7 }
        });

        const result = await model.generateContent({
            contents: [
                { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                { role: "user", parts: [{ text: getUserPrompt(current_band, weakness_tags, module_focus) }] }
            ]
        });

        // 3. Parse Output
        const text = result.response.text();
        let jsonOutput;
        try {
            jsonOutput = JSON.parse(text);
        } catch {
            jsonOutput = JSON.parse(text.replace(/```json/g, "").replace(/```/g, "").trim());
        }

        const validation = PracticePackageSchema.safeParse(jsonOutput);
        if (!validation.success) {
            console.error("Schema Validation Failed:", validation.error);
            throw new Error("AI returned invalid JSON.");
        }

        return new Response(JSON.stringify(validation.data), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
    }
});
