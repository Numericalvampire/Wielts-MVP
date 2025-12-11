import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- COPIED PROMPT & SCHEMA LOGIC (Simplified) ---
const SYSTEM_PROMPT = `
You are an expert IELTS Coach and Content Creator.
Your goal is to generate a personalized practice package for a student based on their specific weaknesses.

### YOUR GENERATION GUIDELINES
1. **Originality**: Do NOT copy prompts from Cambridge books. Invent new, realistic topics.
2. **Relevance**: If the weakness is "Grammar: Past Tense", generate drills about history or memories. If "Lexical: Technology", generate drills about AI or smartphones.
3. **Level Adaptation**:
   - Band < 6.0: Use simple, clearly structured drills.
   - Band > 7.0: Use nuanced, abstract topics.

### OUTPUT STRUCTURE
Return a JSON object exactly matching:
{
  "personalized_intro": "Encouraging 1-sentence intro mentioning their focus area.",
  "drills": [
    { 
      "id": "drill_1", "type": "fix_sentence", 
      "instruction": "Fix the grammar error.", 
      "context": "Yesterday I go to the shop.", 
      "expected_answer_summary": "Yesterday I WENT to the shop."
    },
    ... (Total 3 drills)
  ],
  "challenge_task": {
    "id": "task_1", "type": "writing_task2", 
    "prompt_text": "Full IELTS essay prompt...", 
    "topic_category": "...", 
    "difficulty": "medium"
  }
}

### DRILL TYPES PERMITTED
- "fix_sentence": Give a flawed sentence relevant to the weakness.
- "vocabulary_match": Give a word and ask for a synonym.
- "brainstorm_ideas": Give a topic (e.g. "Pollution") and ask for 2 causes/solutions.
- "rewrite_paragraph": Give a Band 5 paragraph and ask to upgrade it.
`;

const getUserPrompt = (band, tags, module) => {
    return `
  **Student Profile:**
  - Current Band: ${band}
  - Module Focus: ${module.toUpperCase()}
  - Weaknesses: ${tags.join(", ")}
  
  Generate a practice package now. JSON only.
  `;
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function runPracticeVerification() {
    console.log("🚀 Starting PRACTICE GENERATION Verification (Gemini 3 Pro Preview)...");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) { console.error("❌ Key missing"); process.exit(1); }
    const cleanKey = apiKey.trim();

    const genai = new GoogleGenAI({ apiKey: cleanKey });
    const modelName = "gemini-3-pro-preview"; // Use 3 for creativity

    const testCases = [
        {
            id: "case_1_grammar_weakness",
            current_band: 5.5,
            weakness_tags: ["grammar_past_tense", "grammar_articles"],
            module_focus: "writing"
        },
        {
            id: "case_2_lexical_advanced",
            current_band: 7.5,
            weakness_tags: ["lexical_idioms", "coherence_complex_linking"],
            module_focus: "speaking"
        }
    ];

    for (const caseData of testCases) {
        console.log(`\n-----------------------------------`);
        console.log(`Generating for: ${caseData.id} (Band ${caseData.current_band})`);

        try {
            console.log(`⏳ Calling ${modelName}...`);
            const start = performance.now();

            const response = await genai.models.generateContent({
                model: modelName,
                contents: [
                    { role: "user", parts: [{ text: SYSTEM_PROMPT }] },
                    { role: "user", parts: [{ text: getUserPrompt(caseData.current_band, caseData.weakness_tags, caseData.module_focus) }] }
                ],
                config: { temperature: 0.8 } // Higher temp for creativity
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
            console.log(`   Intro: ${json.personalized_intro}`);
            console.log(`   Drills Generated: ${json.drills.length}`);
            console.log(`   Sample Drill: [${json.drills[0].type}] ${json.drills[0].instruction} -> ${json.drills[0].context}`);
            console.log(`   Challenge Task: [${json.challenge_task.type}] ${json.challenge_task.prompt_text.substring(0, 50)}...`);

            // Basic Validation
            if (json.drills.length === 3 && json.challenge_task.prompt_text) {
                console.log("   🎯 STRUCTURE VALID");
            } else {
                console.warn("   ⚠️ STRUCTURE INVALID");
            }

        } catch (e) {
            console.error("❌ Error:", e.message);
        }
        await sleep(2000);
    }
}

runPracticeVerification();
