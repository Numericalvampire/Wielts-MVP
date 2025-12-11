# SECTION 6 — PERSONALIZED PRACTICE ENGINE

## 1. Weakness Detection Logic
The engine identifies the "bottleneck skill" that is dragging down the Overall Band Score.

**Algorithm:**
1.  Fetch last 5 submissions.
2.  Calculate moving average for each criterion (TR, CC, LR, GRA for Writing; FC, LR, GRA, PR for Speaking).
3.  Identify the criterion with the **lowest** average.
4.  If tie, prioritize: `TR > GRA > LR > CC`.

**Mapping Table:**
| Weakness | Recommended Activity |
| :--- | :--- |
| **Task Response (TR)** | "Idea Generation Drills": 5-minute brainstorming sessions for Task 2 topics. |
| **Coherence (CC)** | "Transition Tool": Fill-in-the-gap exercises with linking words (However, Moreover). |
| **Lexical (LR)** | "Synonym Swap": Rewrite a Band 5 sentence using Band 7+ vocabulary. |
| **Grammar (GRA)** | "Error Correction": Find and fix mistakes in generated Band 5 text. |
| **Fluency (FC)** | "Shadowing": Listen to Band 9 audio snippet and record yourself repeating it. |

## 2. Difficulty Progression Strategy
We use an **Adaptive Content Ladder**:
- **Level 1 (Foundational):** Common topics (Education, Family). Simple prompts. Focus on structure.
- **Level 2 (Intermediate):** Abstract topics (Globalization, Crime). Complex charts (Task 1).
- **Level 3 (Advanced):** Niche topics (Space Exploration, Law). Multi-part prompts.

**Logic:**
- User must score $\ge$ 6.5 consistently (2x) on Level 1 to unlock Level 2.
- If score drops below 6.0 on Level 2, suggestion reverts to Level 1 refreshers.

## 3. Practice Item Schema (JSON)
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "properties": {
    "id": { "type": "string" },
    "type": { "enum": ["writing_t1", "writing_t2", "speaking_p1", "speaking_p2", "speaking_p3"] },
    "prompt": { "type": "string" },
    "image_url": { "type": "string" },
    "topic_tags": { "type": "array", "items": { "type": "string" } },
    "min_band_difficulty": { "type": "number", "minimum": 1, "maximum": 9 },
    "sample_answer_band_9": { "type": "string" }
  }
}
```
