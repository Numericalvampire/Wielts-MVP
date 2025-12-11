import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- COPIED PROMPT & SCHEMA LOGIC --- (Simplified for script)
const SYSTEM_PROMPT = `
You are a senior IELTS Writing Examiner. 
Your task is to grade a student's submission (Task 1 or Task 2) with extreme precision.

### RUBRIC OVERVIEW

**1. Task Achievement (Task 1) / Task Response (Task 2)**
- **Task 1 (TA):** Did they summarize the main features? Did they make comparisons?
- **Task 2 (TR):** Did they address ALL parts of the prompt? Is the position clear?
- **Grades:** 
  - 9: Fully satisfying.
  - 7: Clear position/overview.
  - 6: Address requirements but inconsistent.
  - 5: Partial address, no clear overview.

**2. Coherence & Cohesion (CC)**
- Paragraphing and linking words.
- 9: Seamless. 7: Logical. 5: Inadequate.

**3. Lexical Resource (LR)**
- 9: Sophisticated. 7: Flexible. 5: Limited.

**4. Grammatical Range & Accuracy (GRA)**
- 9: Error-free. 7: Frequent error-free. 5: Frequent errors.

### OUTPUT JSON FORMAT
{
  "overall_band": number (0-9, 0.5 step),
  "criteria": {
    "task_achievement_response": number,
    "coherence_cohesion": number,
    "lexical_resource": number,
    "grammatical_range": number
  },
  "feedback": [
    { "type": "strength", "text": "...", "example": "..." }
  ],
  "improvements": [
    { "original": "...", "improved": "...", "explanation": "..." }
  ],
  "examiner_comment": "..."
}

### CRITICAL RULES
1. **Word Count Check:** 
   - Task 1 < 150 words -> Max Band 5.0 for TA.
   - Task 2 < 250 words -> Max Band 5.0 for TR.
   - If extremely short (<50 words), return Band 1.0.
2. Be Strict.
`;

const getUserPrompt = (taskType, prompt, response, dataContext) => {
    let specificInstructions = "";
    if (taskType.startsWith("task1")) {
        specificInstructions = `**Context/Data:** ${dataContext || "See chart."}\n**Note:** Focus on DATA ACCURACY.`;
    } else {
        specificInstructions = `**Note:** Focus on ARGUMENTATION.`;
    }
    return `**Task Type:** ${taskType.toUpperCase()}\n**Prompt:** "${prompt}"\n${specificInstructions}\n\n**Student Submission:**\n"${response}"\n\nGrade this now. JSON only.`;
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// --- RUNNER ---
const TEST_DATA_PATH = path.join(__dirname, "fixtures/writing_samples.json");

async function runWritingVerification() {
    console.log("🚀 Starting WRITING Verification (Gemini 2.5 Flash)...");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) { console.error("❌ Key missing"); process.exit(1); }
    const cleanKey = apiKey.trim();

    const genai = new GoogleGenAI({ apiKey: cleanKey });

    // TESTING GEMINI 2.5 FLASH
    const modelName = "gemini-2.5-flash";

    const testData = JSON.parse(fs.readFileSync(TEST_DATA_PATH, "utf8"));

    for (const caseData of testData) {
        console.log(`\n-----------------------------------`);
        console.log(`Testing ID: ${caseData.id} (${caseData.task_type})`);

        try {
            console.log(`⏳ Calling ${modelName}...`);
            const start = performance.now();

            const response = await genai.models.generateContent({
                model: modelName,
                contents: [
                    { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                    { role: "user", parts: [{ text: getUserPrompt(caseData.task_type, caseData.prompt_text, caseData.response_text, caseData.data_context) }] }
                ],
                config: { temperature: 1.0 }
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
                console.warn(`   ⚠️ VARIANCE DETECTED (Expected ${caseData.expected_band_range.join("-")}, Got ${json.overall_band})`);
            }
            if (json.examiner_comment) {
                console.log(`   Comment: ${json.examiner_comment.substring(0, 60)}...`);
            }

        } catch (e) {
            console.error("❌ Error:", e.message);
            if (e.message.includes("UNAVAILABLE") || e.message.includes("404")) {
                console.log("   --> Model might not exist or service overload.");
            }
        }
        await sleep(2000);
    }
}

runWritingVerification();
