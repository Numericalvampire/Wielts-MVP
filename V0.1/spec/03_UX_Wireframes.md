# SECTION 3 — UX/UI WIREFRAMES (DESCRIPTIVE)

**Design Philosophy:** Mobile-first, distraction-free, academic yet modern (clean typography, whitespace, trusted blue/teal accents).

## 1. Onboarding → Diagnostic Flow
**Screen: Welcome & Goal Setting**
- **Layout:** Centered hero text "Your Target Band Score?", Scroll wheel selector (Band 6.0 - 8.0+), "Next" floating button.
- **Micro-copy:** "IELTS Academic" / "General Training" toggle at top.
- **Rationale:** Immediate personalization reduces churn.
- **Flow:** Sign Up (Social Auth) $\rightarrow$ Goal Setting $\rightarrow$ "Take 5-min Diagnostic Test" CTA.

**Screen: Diagnostic Test (Mini)**
- **Layout:**
  - Progress bar (step 1 of 2).
  - Writing Prompt (Short): "Write 5 sentences about [Topic]." -> Text Area.
  - Speaking Prompt (Part 1): "Tell me about your hometown." -> Record Button.
- **States:** Recording (pulsing red wave), Processing (skeleton loader).

## 2. Writing Submission Editor
**Screen: The Workspace**
- **Layout:**
  - **Header:** Timer (countdown), "Submit" button (disabled until min word count).
  - **Body:** Prompt text (collapsible accordion at top). Large text input area (auto-expanding).
  - **Footer:** Word Count (e.g., "124/250 words"), Formatting toolbar (Bold, Italic - minimal).
- **Edge Cases:** Internet drop warning toast.
- **Access:** High contrast text (black on white/off-white).

## 3. Speaking Recorder / Transcript Mode
**Screen: The Exam Room (Simulated)**
- **Layout:**
  - **Visuals:** Abstract avatar or waveform visualization of the "Examiner".
  - **Controls:** Large central "Mic" button.
  - **Transcript Mode:** Toggle switch "Prefer Typing?". If active, Mic is replaced by chat input field.
  - **Prompts:** Text appears as chat bubbles from the Examiner.
- **Interaction:**
  - User taps Mic $\rightarrow$ "Listening..." state.
  - User taps Stop $\rightarrow$ "Processing..." $\rightarrow$ Next question appears.

## 4. AI Results Page (The "Report Card")
**Screen: Score Reveal**
- **Layout:**
  - **Hero:** Large Circle Graph showing Overall Band (e.g., "6.5"). Confetti animation if > target.
  - **Breakdown Cards:** 4 Grid (FC, LR, GRA, PR) with individual mini-scores.
  - **Tabs:** "Score", "Feedback", "Rewrite".
- **Tab: Feedback:** List of bullet points. "Good: xxxx", "Improve: yyyy".
- **Tab: Rewrite:** Split view (Original vs Improved version) with changes highlighted in green.
- **Sticky Footer:** "Practice This Weakness" CTA.

## 5. Personalized Practice Suggestions
**Screen: "Up Next" (Home Feed)**
- **Layout:** Vertical card list.
- **Card 1 (Priority):** "Fix your past tense" (Grammar drill).
- **Card 2:** "Vocabulary for 'Environment'" (Lexical drill).
- **Card 3:** "Full Writing Task 2" (Simulation).
- **Logic:** Derived from lowest scoring criterion in previous submission.

## 6. Dashboard (Progress)
**Screen: Analytics**
- **Layout:**
  - **Line Chart:** Band Score over time (Last 10 attempts).
  - **Stats Row:** "Words Written", "Minutes Spoken", "Streak Days".
  - **History List:** Scrollable list of past attempts with date and score badge.

## 7. Profile/Settings
**Screen: Account**
- **Layout:** Typical list view.
- **Key Items:** "Target Band" (Editable), "Exam Date" (Countdown setup), "Subscription" (Free Credits usage), "Sign Out".
