# Battle Arena

A side-by-side LLM evaluation desktop app built with **LangGraph**, **Express**, **React**, and **TypeScript**. You submit a question once; **Groq** and **Cohere** answer independently in parallel; an **OpenRouter** judge scores both answers (0–10), explains the reasoning for each, and recommends a winner — rendered as an editorial scorecard.

Langraph_AI_Battle_Arena: https://cohort-2-0-projects-langraph-ai-battle.onrender.com/

---

## Architecture

```mermaid
flowchart LR
    U[User Question] --> FE["React + TypeScript Frontend<br/>(Vite + Tailwind v4)"]
    FE -->|POST /use-graph| API["Express API<br/>(45s safety timeout)"]
    API --> G["LangGraph StateGraph"]
    G --> S["solutionNode<br/>(Promise.all)"]
    S --> M1["Groq<br/>openai/gpt-oss-20b"]
    S --> M2["Cohere<br/>command-r7b-12-2024"]
    M1 --> J["judgeNode<br/>withStructuredOutput(jsonSchema)"]
    M2 --> J
    J --> M3["OpenRouter Judge<br/>nvidia/nemotron-3.5-super-vl:free"]
    J --> API
    API --> FE
```

---

## Models Used

| Role | Provider | Model ID | Notes |
| :--- | :--- | :--- | :--- |
| `solution_1` | Groq | `openai/gpt-oss-20b` | Runs in parallel with Cohere |
| `solution_2` | Cohere | `command-r7b-12-2024` | Runs in parallel with Groq |
| Judge | OpenRouter | `nvidia/nemotron-3.5-super-vl:free` | Separate judge, `reasoning: { enabled: false }`, `maxRetries: 0` |

---

## Features

- **Parallel answer generation:** Groq and Cohere run concurrently via `Promise.all` in LangGraph.
- **Structured judging:** Direct `withStructuredOutput(judgeSchema, { method: "jsonSchema" })` returns numeric scores (`0–10`), per-answer reasoning, and winner selection.
- **Editorial scorecard UI:** Warm archival paper (`#F6F3EC`), `Fraunces` display numerals and headlines, `IBM Plex Sans` prose, `IBM Plex Mono` metadata, cobalt (`#1D4E89`) for Groq, burnt vermilion (`#B83B1D`) for Cohere, strict hairline grid (`0–2px` radius).
- **Complete UI states:** Broadsheet empty cover with real example prompts, loading view with 3-step stage bar (*no fake percentages*), winner scorecard with `RECOMMENDED` stamp, tie detection (*"Too close to call"* on equal scores), and recoverable error state preserving the user's draft.
- **Crafted technical rendering:** Markdown via `react-markdown` + `remark-gfm` with language-labeled code blocks, line numbers, horizontal scroll inside each column, and one-click `Copy`.
- **Keyboard-first composer:** `Enter` sends, `Shift+Enter` adds a new line, visible focus rings throughout.

---

## Local Development

### 1. Backend (`localhost:3000`)

Create `backend/.env`:

```env
GROQ_API_KEY=your_groq_key
COHERE_API_KEY=your_cohere_key
OPENROUTER_API_KEY=your_openrouter_key
```

Install and start:

```bash
cd backend
npm install
npm run dev
```

Verify health:

```bash
curl http://localhost:3000/health
```

### 2. Frontend (`localhost:5173`)

```bash
cd frontend
npm install
npm run dev
```

In local development, Vite proxies `/api/*` → `http://localhost:3000/*`.

### Type-check & production build (frontend)

```bash
cd frontend
npx tsc --noEmit && npm run build
```

---

## Repository Structure

```text
LangGraph-Battle-AI-Arena/
├── backend/
│   ├── server.ts                      # HTTP entry point (uses process.env.PORT || 3000)
│   ├── package.json
│   └── src/
│       ├── app.ts                     # Express routes, CORS, 45s request timeout
│       ├── config/config.ts           # dotenv loader & typed config object
│       └── services/
│           ├── models.service.ts      # Groq, Cohere, and OpenRouter model clients
│           └── graph.ai.service.ts    # LangGraph StateGraph (solution → judge)
├── frontend/
│   ├── index.html                     # Google Fonts & inline SVG favicon
│   ├── vite.config.ts                 # Vite + Tailwind v4 + /api dev proxy
│   ├── tsconfig.json
│   └── src/
│       ├── App.tsx                    # Session state, API fetch, 50s AbortController
│       ├── types.ts                   # Shared API types, model metadata, helpers
│       ├── index.css                  # Design tokens, animations, markdown prose styles
│       └── components/
│           ├── LeftRail.tsx           # Session log, live tally bar, round switcher
│           ├── EmptyState.tsx         # Broadsheet cover & 3 example questions
│           ├── RoundCard.tsx          # Loading, Error, Winner, and Tie views
│           ├── MarkdownAnswer.tsx     # Markdown + code blocks with Copy & line numbers
│           ├── ScoreMeter.tsx         # 10-segment fractional score meter
│           └── Composer.tsx           # Fixed bottom input (Enter / Shift+Enter)
├── docs/
│   ├── ARCHITECTURE.md                # System flow, state machine, design system
│   ├── API.md                         # HTTP contract, error codes, timeout budget
│   ├── DECISIONS.md                   # Architecture Decision Records (ADRs)
│   ├── DEPLOYMENT.md                  # Render Blueprint deployment runbook
│   └── TROUBLESHOOTING.md             # Real debugging lessons & fixes
└── render.yaml                        # Render Blueprint (backend + static frontend)
```

---

## Documentation

- [Architecture & Design System](docs/ARCHITECTURE.md)
- [API Contract](docs/API.md)
- [Architecture Decision Records (ADRs)](docs/DECISIONS.md)
- [Deployment Guide (Render)](docs/DEPLOYMENT.md)
- [Troubleshooting & Lessons Learned](docs/TROUBLESHOOTING.md)
