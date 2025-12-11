import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

// --- INPUT SCHEMA ---
export const WritingInputSchema = z.object({
    id: z.string().uuid().optional(),
    task_type: z.enum(["task1_academic", "task1_general", "task2"]),
    prompt_text: z.string().min(10, "Prompt is too short"),
    // Examples: "The chart shows...", "Write an essay about..."

    response_text: z.string().min(20, "Response is too short"),

    // Optional context for Task 1 (URL of the image or raw data description)
    data_context: z.string().optional(),
    image_url: z.string().url().optional()
});

export type WritingInput = z.infer<typeof WritingInputSchema>;

// --- OUTPUT SCHEMA ---
export const BandScoreSchema = z.number().min(0).max(9.0).step(0.5);

export const FeedbackItemSchema = z.object({
    type: z.enum(["strength", "weakness"]),
    text: z.string(), // "Good use of cohesive devices"
    example: z.string().optional() // "However, Moreover"
});

export const ImprovementSchema = z.object({
    original: z.string(),
    improved: z.string(),
    explanation: z.string()
});

export const WritingOutputSchema = z.object({
    overall_band: BandScoreSchema,
    criteria: z.object({
        // TR = Task Response (Task 2), TA = Task Achievement (Task 1)
        // We use a union or just generic naming. Official JSON prefers specific keys.
        // Let's use 'task_achievement_response' to cover both, or handle dynamically.
        // Better: Normalized keys.
        task_achievement_response: BandScoreSchema, // TR or TA
        coherence_cohesion: BandScoreSchema,       // CC
        lexical_resource: BandScoreSchema,         // LR
        grammatical_range: BandScoreSchema         // GRA
    }),
    feedback: z.array(FeedbackItemSchema),
    improvements: z.array(ImprovementSchema),
    examiner_comment: z.string()
});

export type WritingOutput = z.infer<typeof WritingOutputSchema>;
