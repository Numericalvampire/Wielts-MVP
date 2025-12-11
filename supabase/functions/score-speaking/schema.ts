import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

// --- INPUT SCHEMA ---
export const SpeakingInputSchema = z.object({
  id: z.string().uuid().optional(),
  part: z.enum(["part1", "part2", "part3"]),
  transcript: z.string().min(10, "Transcript too short"),
  question_text: z.string().min(5),
  // Optional: Calculated client-side or via separate process
  audio_metrics: z.object({
    duration_sec: z.number().optional(),
    pause_count: z.number().optional(),
    wpm: z.number().optional() // Words Per Minute
  }).optional()
});

export type SpeakingInput = z.infer<typeof SpeakingInputSchema>;

// --- OUTPUT SCHEMA (Strict Scoring) ---
export const CriteriaScoreSchema = z.number().min(1.0).max(9.0).step(0.5);

export const FeedbackItemSchema = z.object({
  type: z.enum(["strength", "weakness"]),
  text: z.string(),
  example: z.string().optional() // Quote from transcript
});

export const ImprovementSchema = z.object({
  original: z.string(),
  improved: z.string(),
  explanation: z.string()
});

export const SpeakingOutputSchema = z.object({
  overall_band: CriteriaScoreSchema,
  criteria: z.object({
    fluency_coherence: CriteriaScoreSchema,
    lexical_resource: CriteriaScoreSchema,
    grammatical_range: CriteriaScoreSchema,
    pronunciation: CriteriaScoreSchema
  }),
  feedback: z.array(FeedbackItemSchema),
  improvements: z.array(ImprovementSchema),
  examiner_comment: z.string()
});

export type SpeakingOutput = z.infer<typeof SpeakingOutputSchema>;
