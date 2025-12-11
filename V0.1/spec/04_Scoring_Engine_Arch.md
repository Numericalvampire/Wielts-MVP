# SECTION 4 — IELTS SCORING ENGINE ARCHITECTURE

## A. Pipeline (Multi-Pass)
We use a **Chained Prompting** strategy with **Gemini Models** to ensure accuracy and reduce hallucination.

1.  **Input Normalization:**
    - Text: Trim whitespace, fix encoding.
    - Audio: Transcribe via Whisper/Gemini Audio $\rightarrow$ Text (with timestamps/confidence if possible).
2.  **Safety & Relevance Check (Pass 1):**
    - Prompt: "Is this submission relevant to the IELTS prompt provided? Is it safe content?"
    - Result: Pass/Fail.
3.  **Rubric-Based Scoring (Pass 2 - Logic):**
    - Prompt: Injects the specific Rubric JSON + User Submission. Asks for a detailed analysis per criterion.
    - Model: Gemini 1.5 Pro (Recommended for reasoning).
4.  **Feedback Generation (Pass 3 - Creative):**
    - Prompt: "Based on the analysis, generate 3 actionable tips and a 'Band 9 Rewrite' of the weakest paragraph."
5.  **Aggregation & formatting:**
    - Combine Pass 2 scores and Pass 3 feedback into the final JSON structure.

## B. Rubric Encoding (JSON)
*Note: Stored in `rubrics.json` for backend to load dynamically.*

### Structure Preview (IELTS Writing Task 2)
```json
{
  "task_type": "writing_task_2",
  "criteria": [
    {
      "id": "tr",
      "name": "Task Response",
      "weight": 0.25,
      "levels": {
        "9": "Fully addresses all parts of the task...",
        "8": "Sufficiently addresses all parts...",
        "6": "Addresses all parts but some parts may be more fully covered than others..."
      }
    },
    {
      "id": "cc",
      "name": "Coherence & Cohesion",
      "weight": 0.25,
      "levels": { ... }
    },
    {
      "id": "lr",
      "name": "Lexical Resource",
      "weight": 0.25,
      "levels": { ... }
    },
    {
      "id": "gra",
      "name": "Grammatical Range & Accuracy",
      "weight": 0.25,
      "levels": { ... }
    }
  ]
}
```
*(Full content for Speaking and Writing Task 1 mirrors this structure).*

## C. Speaking Scoring Approach
**Constraint:** Google AI Studio Free Tier limits.

**Approach:**
1.  **Preferred (Multimodal):** Upload Audio file directly to Gemini 1.5 Pro (if supported in current API client/region).
    - *Pros:* Captures intonation, pauses, pronunciation natively.
    - *Cons:* Heavy data usage, potential latency.
2.  **Fallback (Hybrid):**
    - Client records audio $\rightarrow$ Browser STT / Whisper API (if key available) $\rightarrow$ Text.
    - **Fluency Heuristics (Code-side):** Calculate WPM (Words Per Minute), Pause count (from silence detection), and Filler word count ("um", "uh").
    - **LLM Scoring:** Send Transcript + Fluency Metrics to Gemini.
    - *Result:* LLM scores Content/Coherence/Vocab/Grammar. Code heuristics score Fluency/Pronunciation (proxy).

## D. Output Shape (JSON)
The Scoring Service returns this exact payload:

```json
{
  "submission_id": "sub_12345",
  "timestamp": "2023-10-27T10:00:00Z",
  "module": "writing",
  "overall_band": 6.5,
  "criteria_scores": {
    "task_response": 6.0,
    "coherence_cohesion": 7.0,
    "lexical_resource": 6.5,
    "grammar": 6.5
  },
  "feedback": {
    "strengths": [
      "Good use of linking words like 'However' and 'Furthermore'."
    ],
    "weaknesses": [
      "Task response is partial; you didn't address the 'opinion' part of the prompt."
    ],
    "inline_corrections": [
      {
        "original": "people is going",
        "correction": "people are going",
        "explanation": "Subject-verb agreement error.",
        "start_index": 45,
        "end_index": 60
      }
    ],
    "general_advice": "Focus on directly answering the question in your introduction."
  }
}
```
