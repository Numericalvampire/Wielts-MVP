# SECTION 5 — BACKEND ARCHITECTURE

## 1. Architecture Style
**Serverless / Micro-services Hybrid**
- **Core API:** Supabase (Postgres + Auto-generated APIs) for CRUD operations.
- **Business Logic:** Supabase Edge Functions (Deno/TypeScript) to orchestrate scoring and extensive logic.
- **AI Workers:** Edge Functions calling Google AI Studio APIs directly.
- **Storage:** Supabase Storage for Audio files (Speaking) and static assets/images (Writing Task 1 charts).

## 2. Database Schema (PostgreSQL)

```sql
-- Users (managed by Supabase Auth, extended here)
create table profiles (
  id uuid references auth.users not null primary key,
  target_band numeric(2,1),
  exam_type text check (exam_type in ('academic', 'general')),
  created_at timestamp with time zone default now()
);

-- Practice Items (The Library)
create table practice_items (
  id uuid primary key default uuid_generate_v4(),
  module text check (module in ('writing_t1', 'writing_t2', 'speaking')),
  prompt_text text not null,
  image_url text, -- For Task 1 charts
  difficulty text check (difficulty in ('easy', 'medium', 'hard')),
  category text, -- e.g., 'Health', 'Education'
  metadata jsonb -- Extra tags, speaking parts, etc.
);

-- Submissions
create table submissions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) not null,
  practice_item_id uuid references practice_items(id),
  input_text text, -- User's essay or transcript
  audio_url text, -- Path in Storage
  status text default 'pending', -- pending, processing, completed, error
  submitted_at timestamp with time zone default now()
);

-- Scores & Feedback
create table feedback_reports (
  id uuid primary key default uuid_generate_v4(),
  submission_id uuid references submissions(id) unique not null,
  overall_band numeric(2,1),
  criteria_scores jsonb, -- { "tr": 6.5, "cc": 7.0 ... }
  feedback_content jsonb, -- Detailed structured feedback
  processing_time_ms integer
);
```

## 3. Endpoints (Edge Functions)

| Method | Endpoint | Payload | Description |
| :--- | :--- | :--- | :--- |
| **POST** | `/functions/v1/submit-writing` | `{ "prompt_id": "...", "text": "..." }` | Saves submission, triggers async scoring worker. Returns `submission_id`. |
| **POST** | `/functions/v1/submit-speaking` | `FormData` (Audio file + prompt_id) | Uploads audio, triggers STT + Scoring worker. |
| **GET** | `/functions/v1/get-result/:id` | - | Polls for status. Returns feedback JSON when `status='completed'`. |
| **GET** | `/functions/v1/recommend-practice`| - | Analyzes user history, returns list of `practice_items`. |

## 4. Architecture Diagrams

### Service Diagram
```mermaid
graph TD
    Client[Web Client (PWA)]
    subgraph "Supabase Backend"
        Auth[Auth Service]
        DB[(Postgres DB)]
        Storage[File Storage]
        Edge[Edge Functions]
    end
    subgraph "External AI"
        Gemini[Google AI Studio (Gemini)]
        STT[Whisper / Gemini Audio]
    end

    Client -->|Auth| Auth
    Client -->|Read Data| DB
    Client -->|Submit Audio| Storage
    Client -->|Submit/Score| Edge
    
    Edge -->|Read/Write| DB
    Edge -->|Transcribe & Score| Gemini
```

### Sequence Diagram: Writing Submission
```mermaid
sequenceDiagram
    participant U as User
    participant C as Client App
    participant E as Edge Function
    participant D as Database
    participant G as Gemini AI

    U->>C: Writes Essay & Clicks Submit
    C->>E: POST /submit-writing (text, prompt_id)
    E->>D: INSERT into 'submissions' (status='processing')
    E->>G: Prompt: "Score this essay..."
    G-->>E: Returns JSON Score + Feedback
    E->>D: INSERT into 'feedback_reports'
    E->>D: UPDATE 'submissions' (status='completed')
    E-->>C: Returns 200 OK (with Submission ID)
    C->>D: Realtime Subscription updates UI
    C->>U: Shows Score Report
```
