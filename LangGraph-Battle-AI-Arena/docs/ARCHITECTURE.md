# Architecture

## System Overview

Battle Arena separates orchestration, inference, judging, and presentation cleanly:

1. **Frontend (`frontend/`)** — React 19 + TypeScript SPA styled with Tailwind CSS v4. Manages session history purely in client memory (no database required for single-session comparisons).
2. **API Layer (`backend/src/app.ts`)** — Express 5 server exposing `GET /health` and `POST /use-graph`, with CORS support, input validation, structured error responses, and a `45s` `Promise.race` timeout guard.
3. **Orchestration (`backend/src/services/graph.ai.service.ts`)** — A compiled LangGraph `StateGraph` with two sequential nodes:
   - `solution`: invokes Groq and Cohere concurrently (`Promise.all`).
   - `judge`: sends both answers to OpenRouter using `withStructuredOutput(judgeSchema, { method: "jsonSchema" })`.
4. **Model Clients (`backend/src/services/models.service.ts`)** — Configures each provider client separately so swapping a contender or judge does not touch the graph logic.

---

## LangGraph State Flow

```mermaid
stateDiagram-v2
    [*] --> solution: HumanMessage(question)
    solution --> judge: solution_1 (Groq), solution_2 (Cohere)
    judge --> [*]: judge_recommendation (scores, reasoning, winner)
```

### State Schema

| Field | Type | Reducer | Purpose |
| :--- | :--- | :--- | :--- |
| `messages` | `MessagesValue` | LangGraph built-in | Stores the submitted `HumanMessage` |
| `solution_1` | `string` | Replace (`next`) | Groq response markdown |
| `solution_2` | `string` | Replace (`next`) | Cohere response markdown |
| `judge_recommendation` | `JudgeRecommendation` | Replace (`next`) | Scores, reasoning, and `winner` enum |

---

## Frontend Round State Machine

Every question submitted in a session creates a `Round` object that transitions through three states:

```mermaid
stateDiagram-v2
    [*] --> loading: Submit question / click example
    loading --> complete: HTTP 200 + valid payload
    loading --> error: HTTP 4xx/5xx, invalid JSON, network error, or 50s abort
    error --> loading: Retry round
```

### Visual Outcomes for `complete` Rounds

| Condition | Column Styling | Verdict Headline |
| :--- | :--- | :--- |
| `solution_1_score > solution_2_score` | Groq lifted (`#FCF9F2`), `5px` cobalt top rule, `RECOMMENDED` stamp; Cohere recessed (`#F1EDE4`), `2px` vermilion rule | `Groq wins by <gap>` |
| `solution_2_score > solution_1_score` | Cohere lifted (`#FCF9F2`), `5px` vermilion top rule, `RECOMMENDED` stamp; Groq recessed (`#F1EDE4`), `2px` cobalt rule | `Cohere wins by <gap>` |
| `solution_1_score === solution_2_score` | Both columns lifted (`#FCF9F2`), equal `4px` top rules, **no** stamp | `Too close to call — equal scores` |

---

## Design System Tokens

Defined in `frontend/src/index.css` under `@theme`:

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--color-paper` | `#F6F3EC` | Primary page canvas and composer |
| `--color-paper-lifted` | `#FCF9F2` | Winner column / active rail item / inputs |
| `--color-paper-recessed` | `#EFEBE2` | Left rail, verdict band, code blocks |
| `--color-ink` | `#171614` | Headlines, body text, primary buttons, heavy rules |
| `--color-ink-secondary` | `#57524A` | Metadata, labels, subtitles |
| `--color-rule` | `#CFC8B8` | Structural 1px hairline borders |
| `--color-groq` | `#1D4E89` | Groq accent (deep cobalt) |
| `--color-cohere` | `#B83B1D` | Cohere accent (burnt vermilion) |
| `--color-error` | `#A62B1F` | Error border, eyebrow, draft preserved badge |

### Typography

- **Display / Scores:** `Fraunces` (optical size, tabular figures for score numerals)
- **Body Prose:** `IBM Plex Sans`
- **Metadata / Code:** `IBM Plex Mono`

### Layout Rules

- Two-pane desktop layout: fixed `232px` left rail + fluid scrollable main column + fixed bottom composer.
- Max inner reading width: `1040px` (`mx-auto`) with equal 2-column comparison grid (`grid-cols-2`).
- Code blocks enforce `overflow-x: auto` inside their own container so long lines never break or overflow at `1280px`.
- Maximum corner radius: `2px` (primarily `0px` sharp editorial edges). No drop shadows, gradients, or glassmorphism.
