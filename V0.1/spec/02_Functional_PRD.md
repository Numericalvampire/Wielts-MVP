# SECTION 2 — FULL PRD (ENGINEERING READY)

## 1. Functional Requirements

### 1.1 Authentication & Profile
- **FR-01:** User shall sign up/login via Email/Password or Google OAuth (Supabase Auth).
- **FR-02:** User shall select their target exam module (Academic vs General Training) and target band score during onboarding.

### 1.2 Dashboard
- **FR-03:** Dashboard shall display "Current Estimated Band" for Writing and Speaking based on the last 3 submissions.
- **FR-04:** Dashboard shall show a "Daily Goal" or "Recommended Practice" card.
- **FR-05:** Dashboard shall visualize a progression chart (Score vs Time).

### 1.3 Writing Practice Module
- **FR-06:** User can select a specific prompt category (Task 1 or Task 2) or get a random suggestion.
- **FR-07:** Writing Editor shall support basic text input with a word counter and timer.
- **FR-08:** System shall score the submission using the AI Scoring Engine.
- **FR-09:** Output shall include: Overall Band (0-9), Breakdown by 4 criteria, Annotated text (corrections), and "Make it Better" rewrite examples.

### 1.4 Speaking Practice Module
- **FR-10:** User can start a practice session for Part 1, Part 2, or Part 3.
- **FR-11:** **Audio Mode:** App records microphone input, transcribes (STT), and sends to scoring engine.
- **FR-12:** **Text Mode (Fallback):** User can type responses (or paste transcripts) for scoring if audio fails or is preferred.
- **FR-13:** System shall generate follow-up questions for Part 3 to simulate a dialogue (using Multi-turn Chat).

### 1.5 History & Analytics
- **FR-14:** User can view a list of all past submissions.
- **FR-15:** User can expand a past submission to see the full feedback report again.

## 2. Non-Functional Requirements (NFRs)
- **NFR-01 (Performance):** Scoring feedback must be generated within **30 seconds** of submission.
- **NFR-02 (Cost Efficiency):** Architecture must aggressively cache identical prompts/responses and use **Google AI Studio Free Tier** key rotation or efficient context management to stay within limits.
- **NFR-03 (Reliability):** 99.9% uptime for the web platform.
- **NFR-04 (Accuracy):** AI scores should correlate with a "Gold Standard" (human examiner) with a variance of $\le 0.5$ band score 80% of the time.
- **NFR-05 (Mobile-First):** UI must be fully responsive and usable on devices as small as 320px width.

## 3. User Stories

| ID | Role | Story | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| **US-1** | Student | I want to take a diagnostic test so I know my current level. | - User sees "Start Diagnostic" on first login.<br>- Completes 1 Writing Task + 1 short Speaking.<br>- Receives baseline scores. |
| **US-2** | Student | I want to submit an essay and get a score. | - Editor validates min word count (150/250).<br>- "Analyze" button triggers scoring.<br>- Result shows Band Score + 3 specific improvements. |
| **US-3** | Student | I want to practice Speaking Part 2 (Cue Card). | - App displays Cue Card topic.<br>- 1 min prep timer runs.<br>- 2 min recording timer runs automatically.<br>- Audio is saved and processed. |
| **US-4** | Student | I want to see why I got a low score in "Coherence". | - Clicking "Coherence" expands rubric explanation.<br>- Highlights specific sentences that lacked linking words. |
| **US-5** | Student | I want to review my progress over the last month. | - Dashboard chart shows trend line.<br>- Tooltip shows score details for specific dates. |

## 4. Edge Cases
- **EC-01:** Input is too short (< 50 words) $\rightarrow$ Reject submission with warning "Too short to score accurately."
- **EC-02:** User talks about an unrelated topic $\rightarrow$ AI scoring (Task Response) should penalize heavily (Band 4-5) but still provide feedback.
- **EC-03:** AI API Limit Reached $\rightarrow$ Queue the submission or fail gracefully with "High traffic, retrying..." message.
- **EC-04:** Audio is silent/unintelligible $\rightarrow$ STT returns empty/garbage; System prompts user to re-record.

## 5. Task Priority (MoSCoW)
- **MUST:** Auth, Writing Scoring (Task 2), Speaking (Part 2), Dashboard (Light), AI Feedback.
- **SHOULD:** Writing Task 1, Speaking Part 1/3, History View, Diagnostic.
- **COULD:** Dark mode, Social share, "Challenge a Friend".
- **WON'T:** Native App, Offline mode, PDF export.
