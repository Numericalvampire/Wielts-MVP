import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

// --- INPUT SCHEMA ---
export const PracticeInputSchema = z.object({
    id: z.string().uuid().optional(),
    current_band: z.number().min(1).max(9),
    target_band: z.number().min(1).max(9).default(7.0),

    // E.g. ["grammar_past_tense", "lexical_technology", "coherence_linking_words"]
    weakness_tags: z.array(z.string()).min(1, "At least one weakness required"),

    module_focus: z.enum(["writing", "speaking", "mixed"]).default("mixed")
});

export type PracticeInput = z.infer<typeof PracticeInputSchema>;

// --- OUTPUT SCHEMA ---

// 1. Micro-Drill (Quick 5-min exercise)
export const MicroDrillSchema = z.object({
    id: z.string(),
    type: z.enum(["fix_sentence", "vocabulary_match", "brainstorm_ideas", "rewrite_paragraph"]),
    instruction: z.string(), // "Rewrite this sentence using passive voice"
    context: z.string(),     // The content to work on
    hint: z.string().optional(),
    expected_answer_summary: z.string() // For client-side self-checking or simple validation
});

// 2. Full Task (A simulation prompt)
export const FullTaskSchema = z.object({
    id: z.string(),
    type: z.enum(["writing_task1", "writing_task2", "speaking_part2"]),
    prompt_text: z.string(), // The exam question
    topic_category: z.string(), // "Environment", "Travel"
    difficulty: z.enum(["easy", "medium", "hard"])
});

export const PracticePackageSchema = z.object({
    package_id: z.string().uuid().optional(),
    personalized_intro: z.string(), // "Based on your struggle with 'past tense'..."
    drills: z.array(MicroDrillSchema).length(3),
    challenge_task: FullTaskSchema
});

export type PracticePackage = z.infer<typeof PracticePackageSchema>;
