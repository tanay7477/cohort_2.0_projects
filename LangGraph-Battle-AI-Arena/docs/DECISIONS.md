# Architecture Decision Records (ADRs)

Short records of the technical choices made while building Battle Arena and why.

---

## ADR-001: Editorial Scorecard Instead of Chatbot UI

- **Status:** Accepted
- **Context:** Side-by-side LLM evaluation tools often default to chat bubbles, gradients, and floating cards, which make comparing dense technical answers and reasoning harder.
- **Decision:** Use a print-inspired editorial scorecard layout on warm paper (`#F6F3EC`), strict 1px hairline rules, `Fraunces` for headlines/scores, `IBM Plex Sans` for prose, and `IBM Plex Mono` for metadata and code. Reserve deep cobalt (`#1D4E89`) exclusively for Groq and burnt vermilion (`#B83B1D`) exclusively for Cohere.
- **Consequences:** Immediate visual hierarchy between winner, runner-up, and tie states; strong readability for long markdown and code answers at `1280px` and `1440px`.

---

## ADR-002: Parallel Contender Execution in `solutionNode`

- **Status:** Accepted
- **Context:** Calling Groq and Cohere sequentially would double waiting time unnecessarily because their outputs are independent.
- **Decision:** Invoke both models concurrently using `Promise.all` inside `solutionNode`.
- **Consequences:** Latency of the drafting stage equals `max(groq, cohere)` instead of `groq + cohere`.

---

## ADR-003: Direct `withStructuredOutput` Over `createAgent` + `toolStrategy`

- **Status:** Accepted
- **Context:** Initially `judgeNode` wrapped `openROuterModel` in `createAgent` with `toolStrategy`. When free-tier models struggled with tool calling, the agent looped until hitting the 45s timeout.
- **Decision:** Replace `createAgent` with a direct `openROuterModel.withStructuredOutput(judgeSchema, { method: "jsonSchema" })` call while keeping the exact same Zod schema and response shape.
- **Consequences:** Single network round trip to the judge model, dramatically lower latency, and fewer failure modes on free-tier providers.

---

## ADR-004: Disable Hidden Reasoning Tokens & Retries on Free Judge Model

- **Status:** Accepted
- **Context:** Free-tier judge models either hit transient `429`/`503` limits (causing LangChain's default retries to hang for 2–5 minutes) or spent their token budget in hidden `<think>` tokens before emitting JSON.
- **Decision:** Configure `openROuterModel` with `nvidia/nemotron-3.5-super-vl:free`, `reasoning: { enabled: false }`, `maxTokens: 2500`, `maxRetries: 0`, and `timeout: 45000`.
- **Consequences:** Measured end-to-end latency dropped from 45s+ timeouts to **~5.6s** (short prompts) and **~18.4s** (long technical prompts). Errors surface immediately instead of hanging silently.

---

## ADR-005: Client-Side Tie Detection

- **Status:** Accepted
- **Context:** The backend always returns `winner: "solution_1" | "solution_2"` using `>=`, so equal scores technically report `"solution_1"`.
- **Decision:** Preserve the backend contract unchanged and determine visual ties on the frontend via `solution_1_score === solution_2_score`.
- **Consequences:** Equal scores cleanly display **"Too close to call — equal scores"** with equal column emphasis and no `RECOMMENDED` stamp, without breaking any existing API consumers.
