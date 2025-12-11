import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- REPLICATED SCHEMA & PROMPT ---
const SYSTEM_PROMPT = `
You are a certified IELTS Speaking Examiner with 20 years of experience.
Your task is to grade a student's response to an IELTS Speaking prompt.

### SCORING RUBRIC (Summarized)

1. **Fluency & Coherence (FC)**
   - 9: Speaks fluently with rare repetition/self-correction.
   - 7: Speaks at length without noticeable effort.
   - 6: Willing to speak at length but may lose coherence sometimes.
   - 5: Slow speech, frequent repetition.

2. **Lexical Resource (LR)**
   - 9: Full flexibility and precision.
   - 7: Sufficient range for flexibility.
   - 6: Adequate but with some errors.
   - 5: Limited range, frequent errors.

3. **Grammatical Range & Accuracy (GRA)**
   - 9: Full range of structures naturally.
   - 7: Frequent error-free sentences.
   - 6: Mix of simple and complex forms.
   - 5: Basic sentence forms only.

4. **Pronunciation (PR)**
   - *Note: Since this is text-based input, grade PR based on 'phonetic' spelling hints if present, otherwise default to the average of FC/LR/GRA or mark as 'Estimated'.*

### OUTPUT FORMAT
You MUST return valid JSON matching this structure exactly:
{
  "overall_band": number (1.0-9.0, 0.5 step),
  "criteria": {
    "fluency_coherence": number,
    "lexical_resource": number,
    "grammatical_range": number,
    "pronunciation": number
  },
  "feedback": [
    { "type": "strength", "text": "...", "example": "..." },
    { "type": "weakness", "text": "...", "example": "..." }
  ],
  "improvements": [
    { "original": "...", "improved": "...", "explanation": "..." }
  ],
  "examiner_comment": "Summary of performance..."
}

### RULESET
1. Be strict. Do not inflate scores.
2. If the input is too short (<10 words), return Band 1.0.
3. Ignore spelling mistakes if they seem to be transcription errors, focus on the *spoken* grammar.
4. "improvements" must provide a Band 9 version of the student's awkward phrases.
`;

const getUserPrompt = (question, transcript) => {
    return `
  **Question:** "${question}"
  **Student Answer (Transcript):** "${transcript}"
  
  Grade this now. JSON only.
  `;
};

// --- RUNNER ---

const TEST_DATA_PATH = path.join(__dirname, "fixtures/speaking_samples.json");

async function runNodeVerification() {
    console.log("🚀 Starting verification (Gemini 3 Pro Preview)...");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.error("❌ GEMINI_API_KEY missing.");
        process.exit(1);
    }
    const cleanKey = apiKey.trim();
    console.log(`Key loaded: ${cleanKey.substring(0, 5)}...`);

    // Using the new SDK signature
    const genai = new GoogleGenAI({ apiKey: cleanKey });

    const modelName = "gemini-3-pro-preview";

    const testData = JSON.parse(fs.readFileSync(TEST_DATA_PATH, "utf8"));

    for (const caseData of testData) {
        console.log(`\n-----------------------------------`);
        console.log(`Testing ID: ${caseData.id}`);

        try {
            console.log(`⏳ Calling ${modelName}...`);
            const start = performance.now();

            const response = await genai.models.generateContent({
                model: modelName,
                contents: [
                    { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                    { role: "user", parts: [{ text: getUserPrompt(caseData.question_text, caseData.transcript) }] }
                ],
                config: {
                    temperature: 1.0, // Gemini 3 recommends default 1.0
                    // thinkingConfig: { thinkingLevel: "high" } // Optional: Enable for more reasoning
                }
            });

            const end = performance.now();

            const text = response.text;
            let json;
            try {
                json = JSON.parse(text);
            } catch {
                json = JSON.parse(text.replace(/```json/g, "").replace(/```/g, "").trim());
            }

            console.log(`✅ Success (${(end - start).toFixed(0)}ms)`);
            console.log(`   Expected: [${caseData.expected_band_range.join("-")}] | Actual Output: ${json.overall_band}`);

            if (json.overall_band >= caseData.expected_band_range[0] && json.overall_band <= caseData.expected_band_range[1]) {
                console.log("   🎯 PASSED");
            } else {
                console.warn("   ⚠️ VARIANCE DETECTED");
            }

        } catch (e) {
            console.error("❌ Error:", e.message);
            if (e.response) {
                // console.error("API Response:", await e.response.text());
            }
        }
    }
}

runNodeVerification();
