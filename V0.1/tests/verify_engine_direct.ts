import { GoogleGenerativeAI } from "https://esm.sh/@google/generative-ai@0.1.3";
import { SpeakingInputSchema, SpeakingOutputSchema } from "../supabase/functions/score-speaking/schema.ts";
import { SYSTEM_PROMPT, getUserPrompt } from "../supabase/functions/score-speaking/prompt.ts";

const TEST_DATA_PATH = "./tests/fixtures/speaking_samples.json";

async function runDirectVerification() {
    console.log("🚀 Starting Direct Engine Verification (Bypassing HTTP)...");

    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
        console.error("❌ Fatal: GEMINI_API_KEY not found in environment.");
        Deno.exit(1);
    }

    // Read fixtures
    let testData;
    try {
        const text = await Deno.readTextFile(TEST_DATA_PATH);
        testData = JSON.parse(text);
    } catch (e) {
        console.error("❌ Failed to read test data:", e);
        Deno.exit(1);
    }

    // Init Gemini
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
        model: "gemini-1.5-pro",
        generationConfig: {
            responseMimeType: "application/json",
            temperature: 0.3 // Deterministic
        }
    });

    for (const caseData of testData) {
        console.log(`\n-----------------------------------`);
        console.log(`Testing ID: ${caseData.id}`);
        console.log(`Input: "${caseData.transcript.substring(0, 50)}..."`);

        // 1. Logic Layer (Validation)
        const payload = {
            part: caseData.part,
            question_text: caseData.question_text,
            transcript: caseData.transcript
        };

        const inputVal = SpeakingInputSchema.safeParse(payload);
        if (!inputVal.success) {
            console.error("⚠️ Input Schema Validation Failed:", inputVal.error);
            continue;
        }

        try {
            // 2. AI Layer (Generation)
            console.log("⏳ Calling Gemini...");
            const start = performance.now();
            const result = await model.generateContent({
                contents: [
                    { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                    { role: "user", parts: [{ text: getUserPrompt(payload.question_text, payload.transcript) }] }
                ]
            });
            const end = performance.now();

            const text = result.response.text();
            // console.log("Raw Response:", text); // Debug if needed

            // 3. Output Layer (Validation)
            let jsonOutput;
            try {
                jsonOutput = JSON.parse(text);
            } catch {
                const cleanText = text.replace(/```json/g, "").replace(/```/g, "").trim();
                jsonOutput = JSON.parse(cleanText);
            }

            const outputVal = SpeakingOutputSchema.safeParse(jsonOutput);

            if (!outputVal.success) {
                console.error("❌ Output Schema Validation Failed:", outputVal.error);
                console.log("Returned JSON:", jsonOutput);
            } else {
                const data = outputVal.data;
                console.log(`✅ Success (${(end - start).toFixed(0)}ms)`);
                console.log(`   Overall Band: ${data.overall_band} (Expected: ${caseData.expected_band_range.join("-")})`);

                // Check Range
                if (data.overall_band >= caseData.expected_band_range[0] && data.overall_band <= caseData.expected_band_range[1]) {
                    console.log("   🎯 PASSED: Score within range.");
                } else {
                    console.warn(`   ⚠️ VARIANCE: Score ${data.overall_band} outside expected ${caseData.expected_band_range.join("-")}`);
                }

                console.log(`   Feedback: ${data.feedback[0]?.text.substring(0, 50)}...`);
            }

        } catch (e) {
            console.error("❌ Execution Error:", e);
        }
    }
}

runDirectVerification();
