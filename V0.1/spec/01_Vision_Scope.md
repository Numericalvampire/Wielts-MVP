# SECTION 1 — PRODUCT VISION & MVP SCOPE

## 1. Product Vision
**"Democratizing elite IELTS coaching through AI."**
To provide every IELTS aspirant, regardless of geography or budget, with instant, examiner-grade feedback on Speaking and Writing—the two most expensive and subjective modules to practice—empowering them to achieve their target band score through personalized, data-driven progression.

## 2. Problem Statement
- **High Cost of Feedback:** Human tutoring for IELTS Writing and Speaking is prohibitively expensive ($30-$50/hour).
- **Subjectivity & Inconsistency:** Students often get vague or conflicting feedback from non-certified tutors.
- **Lack of Immediate Loop:** Traditional submit-and-wait models delay learning. Students need instant feedback to iterate quickly.
- **Speaking Anxiety:** Many students fear judgment; an AI partner provides a safe, low-stakes environment to build confidence.

## 3. User Segments
1.  **The Urgent Achiever:** Needs a specific band score (e.g., 7.0 for visa/uni) within 1-2 months. Highly motivated, willing to practice daily.
2.  **The Budget-Conscious Self-Learner:** Cannot afford private tutors; relies on free resources but gets stuck on Speaking/Writing due to lack of feedback.
3.  **The Repeater:** Has taken IELTS before and failed to reach the target score in Writing or Speaking. Needs diagnostic help to find specific weaknesses.

## 4. Value Proposition
- **Instant Examiner-Level Scoring:** AI-driven scoring aligned with official IELTS rubrics (Writing Task 1/2, Speaking Parts 1-3).
- **Actionable Correction:** Not just a score, but specific rewrites, grammar fixes, and vocabulary upgrades.
- **Safe Speaking Practice:** A non-judgmental AI interlocutor available 24/7.
- **Free-Tier Friendly:** Built to leverage high-quality free AI tiers (Google AI Studio) for accessible pricing.

## 5. Explicit Scope

### IN SCOPE (The MVP)
- **IELTS Writing:**
  - Task 1 (Academic Charts/Graphs) & Task 2 (Essays) scoring.
  - Granular feedback on Task Achievement, Coherence, Lexical Resource, Grammatical Range.
- **IELTS Speaking:**
  - Audio recording and/or Transcript submission.
  - Simulation of Part 1, Part 2 (Cue Card), and Part 3.
  - Feedback on Fluency, pronunciation (via STT confidence/heuristics), lexical resource, grammar.
- **Core Features:**
  - Diagnostic Onboarding Test.
  - User Dashboard (Progress tracking).
  - Personalized Practice Engine (Weakness-based recommendations).
  - History of submissions and scores.

### OUT OF SCOPE (For MVP)
- **IELTS Reading & Listening:** These are multiple-choice and easy to self-score. We focus only on the subjective "pain" points.
- **O-Level / TOEFL / PTE:** Strictly IELTS Academic & General Training only.
- **Live Human Tutors:** No marketplace or booking system.
- **Full Mock Exams:** No 3-hour timed full test simulation (focus is on modular practice).
- **Mobile Native App:** MVP is a responsive Web Application (PWA ready).

## 6. Assumptions & Constraints
1.  **AI Model:** We assume **Gemini 2.0 Flash / 1.5 Pro** (via Google AI Studio Free Tier) is capable of multi-turn reasoning and consistent rubric adherence.
2.  **Audio Processing:** We assume browser-based MediaRecorder API is sufficient for capturing audio, and we will use an STT service (e.g., OpenAI Whisper via API or Google's USM if available/free) or simply text-based Speaking MVP if audio costs are high (fallback: "Transcript Mode"). *Decision: Prioritize Audio with Gemini multimodal capabilities if supported, else Whisper.*
3.  **Accuracy:** Users accept that AI scoring is an *estimate* (+/- 0.5 band) and not an official certificate.
4.  **Internet:** Users must have a stable internet connection (no offline mode).
