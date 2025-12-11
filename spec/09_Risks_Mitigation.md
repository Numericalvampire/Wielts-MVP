# SECTION 9 — TECHNICAL RISKS & MITIGATIONS

## 1. AI Hallucination & Scoring Validity
- **Risk:** LLM gives a Band 8.0 essay a score of 5.5 due to misunderstanding a nuance, or invents grammar rules.
- **Likelihood:** Medium.
- **Mitigation:**
  - **Rubric Injection:** Always include the full rubric textual description in the prompt context.
  - **Reasoning First:** Force specific Chain-of-Thought (e.g., "First, quote the sentence with the error. Second, explain the rule. Third, assign the score.").
  - **User Flagging:** "Challenge this Score" button sends the essay to a human review queue (post-MVP feature/manual check).

## 2. Google AI Studio Free Tier Limits
- **Risk:** Hitting Rate Limits (RPM/TPM), causing service outages.
- **Likelihood:** High (if successful).
- **Mitigation:**
  - **Queue System:** Implement a waiting room or background processing if API returns 429.
  - **Key Rotation:** (Grey area) Support multiple API keys if strictly necessary for testing.
  - **Caching:** Cache the result of identical submissions (hash the input text).
  - **Upgrade Path:** Have a plan to switch to Vertex AI (Paid) if unit economics allow (e.g., Subscription model).

## 3. Audio Transcription Errors (Accents)
- **Risk:** STT fails to understand thick accents, leading to low "Pronunciation" scores incorrectly.
- **Likelihood:** High.
- **Mitigation:**
  - **User Confirmation:** Display the transcript to the user and ask "Is this what you said?" before scoring Logic. Note: This breaks the "Exam feel" but ensures fairness.
  - **Multimodal Gemini:** Direct audio processing is often more robust than pure STT pipelines.

## 4. Privacy & Data Security
- **Risk:** User essays/audio leaking containing PII.
- **Mitigation:**
  - **PII Scrubbing:** Regex pass to remove emails/phone numbers before sending to AI.
  - **Data Retention Policy:** Auto-delete audio from Storage after 30 days unless user opts-in for long-term storage.
