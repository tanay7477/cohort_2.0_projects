# Troubleshooting & Lessons Learned

Real issues encountered while building and running Battle Arena, their root causes, and how they were resolved.

---

## 1. Requests Hang for 2–5 Minutes and Return `500`

- **Symptom:** Backend logs showed both Groq and Cohere finishing quickly (`invoking judge with state`), then nothing for 2–5 minutes before failing with HTTP `500`.
- **Root Cause:** Free-tier judge models hit rate limits (`429`) or high-demand spikes (`503`). With default LangChain retry settings and no route timeout, failed calls retried silently with backoff.
- **Fix:**
  - Set `maxRetries: 0` and `timeout: 45000` on the judge client in `backend/src/services/models.service.ts`.
  - Added a `45s` `Promise.race` timeout in `backend/src/app.ts` returning HTTP `504`.
  - Added a `50s` `AbortController` timeout in `frontend/src/App.tsx` so the UI never stays stuck on `RUNNING`.

---

## 2. `429 Provider returned error (MODEL_RATE_LIMIT)` on OpenRouter

- **Symptom:** OpenRouter returned immediately with `429 Provider returned error`.
- **Root Cause:** The pinned free model (`z-ai/glm-5.3:free`) was rate-limited on OpenRouter's shared free pool.
- **Fix:** Checked `https://openrouter.ai/api/v1/models` for free models that explicitly list `structured_outputs` in `supported_parameters`, and switched to `nvidia/nemotron-3.5-super-vl:free`.

---

## 3. `Could not parse response content as the length limit was reached`

- **Symptom:** Judge returned an incomplete JSON response after ~24s.
- **Root Cause:** `nvidia/nemotron-3.5-super-vl:free` is a reasoning model that spent the `600`-token output budget on hidden thinking before emitting the JSON verdict.
- **Fix:** Disabled hidden reasoning via `modelKwargs: { reasoning: { enabled: false } }` and increased `maxTokens` to `2500`. Latency dropped to **~5.6s** (short prompts) and **~18.4s** (long technical prompts).

---

## 4. `openrouter/free` Timed Out on Longer Prompts

- **Symptom:** Simple prompts (`"What is 2+2?"`) succeeded in `<10s`, while longer prompts timed out at `45s`.
- **Root Cause:** `openrouter/free` dynamically routes to a different free model per request; when combined with `createAgent` + `toolStrategy`, slow or non-tool-calling models looped past the timeout.
- **Fix:** Pinned a `structured_outputs`-capable model (`nvidia/nemotron-3.5-super-vl:free`) and replaced `createAgent` + `toolStrategy` with direct `withStructuredOutput(judgeSchema, { method: "jsonSchema" })`.

---

## 5. `GET /favicon.ico 404` in Browser Console

- **Symptom:** Browser logged a `404 (Not Found)` for `/favicon.ico`.
- **Fix:** Added an inline SVG monogram favicon (`BA`) directly inside `frontend/index.html`.

---

## 6. Production Frontend Calls Wrong URL on Render

- **Symptom:** Relative `/api/use-graph` works locally via Vite proxy, but fails on a deployed static site.
- **Fix:** Read `import.meta.env.VITE_API_URL` in `frontend/src/App.tsx` (falling back to `/api` locally). Remember to re-run the frontend build after setting `VITE_API_URL` on Render because Vite embeds env vars at build time.
