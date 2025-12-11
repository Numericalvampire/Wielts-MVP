# SECTION 8 — EVALUATION FRAMEWORK

## 1. Reliability & Accuracy Testing
We must ensure the AI scoring aligns with human examiners.

### A. The "Gold Standard" Dataset
- **Collect:** 50 Essays (Task 1 & 2) and 20 Speaking Recordings with *known* official band scores (sourced from Cambridge IELTS books answer keys or vetted public samples).
- **Annotate:** Have 1 certified IELTS tutor re-score 10 of them to verify "Ground Truth".
- **Metric:** **Mean Absolute Error (MAE)** between AI Score and Ground Truth. Target: MAE < 0.5.

### B. Stability / Determinism Test
- **Input:** 1 Essay submitted 10 times to the scoring engine.
- **Pass Criteria:** Score variance must be 0 (scores should be identical).
- **Implementation:** Use `temperature=0` in Gemini generation config.

### C. Latency Benchmarks
- **Test:** Load test with 5 concurrent requests.
- **Goal:** P95 response time < 30 seconds for Writing, < 45 seconds for Speaking (including audio upload).

## 2. Feedback Helpfulness Evaluation
- **User Rubric:** After reading feedback, users vote: "Helpful" or "Not Helpful".
- **Target:** > 80% "Helpful" rating.
- **Qualitative Check:** Every week, review 5 random feeedback outputs for "Hallucinated Corrections" (e.g., claiming a correct sentence is wrong).

## 3. Audio Transcription Evaluation
- **Metric:** **Word Error Rate (WER)** using LibriSpeech or custom IELTS audio samples.
- **Pass Criteria:** WER < 10% for non-native accents (Crucial for IELTS candidates).
