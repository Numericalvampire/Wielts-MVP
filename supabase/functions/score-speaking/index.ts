// [LOCKED VERSION - DO NOT REGENERATE]
// Version: v1.0-core - Verified with Gemini 3 Pro
// Date: 2025-12-09
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.1.3"; // Check version
import { SpeakingInputSchema, SpeakingOutputSchema } from "./schema.ts";
import { SYSTEM_PROMPT, getUserPrompt } from "./prompt.ts";

const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
    // Handle CORS
    if (req.method === "OPTIONS") {
        return new Response("ok", { headers: corsHeaders });
    }

    try {
        const apiKey = Deno.env.get("GEMINI_API_KEY");
        if (!apiKey) {
            throw new Error("Missing GEMINI_API_KEY");
        }

        const body = await req.json();

        // 1. Validate Input
        const parseResult = SpeakingInputSchema.safeParse(body);
        if (!parseResult.success) {
            return new Response(JSON.stringify({ error: parseResult.error }), {
                status: 400,
                headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
        }
        const { question_text, transcript } = parseResult.data;

        // 2. Call Gemini
        const genAI = new GoogleGenerativeAI(apiKey);
        // Use the latest model available to the key. 
        // Ideally 'gemini-1.5-pro' or 'gemini-2.0-flash-exp' if available.
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-pro",
            generationConfig: {
                responseMimeType: "application/json",
                temperature: 0.3 // Low temp for deterministic scoring
            }
        });

        const result = await model.generateContent({
            contents: [
                { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                { role: "user", parts: [{ text: getUserPrompt(question_text, transcript) }] }
            ]
        });

        const text = result.response.text();

        console.log("Raw Gemini Output:", text);

        // 3. Parse & Validate Output
        let jsonOutput;
        try {
            jsonOutput = JSON.parse(text);
        } catch (e) {
            // Fallback cleanup if markdown fences are present
            const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
            jsonOutput = JSON.parse(cleanText);
        }

        const validation = SpeakingOutputSchema.safeParse(jsonOutput);
        if (!validation.success) {
            console.error("Schema Validation Failed:", validation.error);
            throw new Error("AI returned invalid JSON structure.");
        }

        return new Response(JSON.stringify(validation.data), {
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
    }
});
