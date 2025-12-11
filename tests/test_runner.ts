import { SpeakingInputSchema } from "../supabase/functions/score-speaking/schema.ts";

const FUNCTION_URL = "http://localhost:54321/functions/v1/score-speaking";
const TEST_DATA_PATH = "./tests/fixtures/speaking_samples.json";

async function runTests() {
    console.log("🚀 Starting Speaking Engine Tests...");
    console.log(`Target URL: ${FUNCTION_URL}`);

    let testData;
    try {
        const text = await Deno.readTextFile(TEST_DATA_PATH);
        testData = JSON.parse(text);
    } catch (e) {
        console.error("❌ Failed to read test data:", e);
        Deno.exit(1);
    }

    for (const caseData of testData) {
        console.log(`\n-----------------------------------`);
        console.log(`Testing ID: ${caseData.id}`);
        console.log(`Expected Band: ${caseData.expected_band_range.join("-")}`);

        const payload = {
            part: caseData.part,
            question_text: caseData.question_text,
            transcript: caseData.transcript
        };

        // Client-side validation check
        const val = SpeakingInputSchema.safeParse(payload);
        if (!val.success) {
            console.error(`⚠️ Client Schema Error:`, val.error);
            continue;
        }

        try {
            const start = performance.now();
            const res = await fetch(FUNCTION_URL, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const end = performance.now();

            const json = await res.json();

            if (res.status !== 200) {
                console.error(`❌ API Error (${res.status}):`, json);
            } else {
                console.log(`✅ Success (${(end - start).toFixed(0)}ms)`);
                console.log(`   Overall Band: ${json.overall_band}`);
                console.log(`   Detailed Scores: FC=${json.criteria.fluency_coherence}, LR=${json.criteria.lexical_resource}, GRA=${json.criteria.grammatical_range}, PR=${json.criteria.pronunciation}`);

                // Basic assertion
                if (json.overall_band >= caseData.expected_band_range[0] && json.overall_band <= caseData.expected_band_range[1]) {
                    console.log("   🎯 Result within expected range.");
                } else {
                    console.warn("   ⚠️ Result OUT of expected range.");
                }
            }
        } catch (e) {
            console.error("❌ Network execution error:", e);
        }
    }
}

// Check for API Key env var (simulated check)
if (!Deno.env.get("GEMINI_API_KEY")) {
    console.warn("⚠️ WARNING: GEMINI_API_KEY is not set in the local environment.");
    console.warn("   To run this test, use: GEMINI_API_KEY=... deno run -A tests/test_runner.ts");
}

runTests();
