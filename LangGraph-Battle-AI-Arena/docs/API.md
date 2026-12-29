# API Contract

Base URLs:
- **Local dev (direct):** `http://localhost:3000`
- **Local dev (via Vite proxy):** `http://localhost:5173/api`
- **Production:** `VITE_API_URL` configured on the frontend host

---

## `GET /health`

Simple liveness check used by Render's health monitor.

### Response `200 OK`

```json
{
  "status": "ok"
}
```

---

## `POST /use-graph`

Runs both contender models (`Groq` and `Cohere`) in parallel and evaluates them with the `OpenRouter` judge.

### Request Headers

```http
Content-Type: application/json
```

### Request Body

```json
{
  "question": "Explain the difference between TCP and UDP for live video streaming."
}
```

- `question` (`string`, required): Non-empty prompt. The server also accepts `message` as a fallback field for manual testing.

### Success Response `200 OK`

Returns the LangGraph final state object directly:

```json
{
  "messages": [ ... ],
  "solution_1": "Markdown string from Groq...",
  "solution_2": "Markdown string from Cohere...",
  "judge_recommendation": {
    "solution_1_score": 9,
    "solution_2_score": 6,
    "solution_1_reasoning": "Clear technical comparison with accurate TCP/UDP trade-offs.",
    "solution_2_reasoning": "Covers basics but omits head-of-line blocking and real-time protocols.",
    "winner": "solution_1"
  }
}
```

#### Field Semantics

- `solution_1`: Always Groq (`openai/gpt-oss-20b`).
- `solution_2`: Always Cohere (`command-r7b-12-2024`).
- `judge_recommendation.solution_1_score`: Number `0–10`.
- `judge_recommendation.solution_2_score`: Number `0–10`.
- `judge_recommendation.winner`: `"solution_1" | "solution_2"`.
  - **Tie note:** The backend computes `solution_1_score >= solution_2_score ? "solution_1" : "solution_2"`. The frontend intentionally checks `solution_1_score === solution_2_score` to display **"Too close to call"** regardless of `winner`.

### Error Responses

| Status | Meaning | Body Example |
| :--- | :--- | :--- |
| `400 Bad Request` | Missing or whitespace-only question | `{ "error": "Please provide a non-empty question." }` |
| `500 Internal Server Error` | Provider error (e.g., `429 MODEL_RATE_LIMIT`, parse error, invalid key) | `{ "error": "429 Provider returned error" }` |
| `504 Gateway Timeout` | `runGraph` exceeded the 45-second server timeout | `{ "error": "OpenRouter judge timed out after 45 seconds..." }` |

---

## Timeout Budget

| Layer | Timeout | Behavior |
| :--- | :--- | :--- |
| OpenRouter client (`models.service.ts`) | `45,000 ms` | `maxRetries: 0` to fail fast without burning free quota |
| Express route (`app.ts`) | `45,000 ms` | `Promise.race` returns HTTP `504` |
| Frontend fetch (`App.tsx`) | `50,000 ms` | `AbortController` aborts slightly after backend timeout |

---

## Quick Test with `curl`

```bash
curl -X POST http://localhost:3000/use-graph \
  -H "Content-Type: application/json" \
  -d '{"question":"What is 2+2?"}'
```
