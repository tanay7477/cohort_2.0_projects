# Deployment Guide (Render)

Battle Arena deploys as **two services** from a single GitHub repository using the root [`render.yaml`](../render.yaml) Blueprint:

1. **`battle-arena-backend`** — Node Web Service (`rootDir: backend`)
2. **`battle-arena-frontend`** — Static Site (`rootDir: frontend`, publishes `dist/`)

---

## Prerequisites

- Repository pushed to GitHub (including `render.yaml`, `backend/server.ts`, `backend/src/app.ts`, `backend/package.json`, and `frontend/src/App.tsx`).
- Valid API keys for:
  - `GROQ_API_KEY`
  - `COHERE_API_KEY`
  - `OPENROUTER_API_KEY`

---

## Option A: Deploy with Render Blueprint (Recommended)

1. Push the latest changes to GitHub:
   ```bash
   git add .
   git commit -m "Add Render config and documentation"
   git push
   ```
2. Open [Render Dashboard](https://dashboard.render.com/) → **New +** → **Blueprint**.
3. Connect your GitHub repository. Render automatically detects `render.yaml`.
4. Fill in the prompted environment variables:
   - **`battle-arena-backend`:**
     - `GROQ_API_KEY`
     - `COHERE_API_KEY`
     - `OPENROUTER_API_KEY`
     - `FRONTEND_URL` *(leave blank initially or set after frontend URL is assigned)*
   - **`battle-arena-frontend`:**
     - `VITE_API_URL` *(set after backend finishes deploying)*
5. Click **Apply** and wait for the backend build to complete.

---

## Wire the Two Services Together

Once both services have live URLs (for example, `https://battle-arena-backend.onrender.com` and `https://battle-arena-frontend.onrender.com`):

1. **Frontend (`battle-arena-frontend`) → Environment:**
   - Set `VITE_API_URL` = `https://battle-arena-backend.onrender.com` *(no trailing slash)*.
   - Click **Manual Deploy → Clear build cache & deploy** (Vite bakes `VITE_*` variables at build time).
2. **Backend (`battle-arena-backend`) → Environment:**
   - Set `FRONTEND_URL` = `https://battle-arena-frontend.onrender.com` *(restricts CORS to your frontend origin)*.
   - Render automatically restarts the service.

---

## Environment Variable Reference

| Service | Variable | Required | Example |
| :--- | :--- | :---: | :--- |
| Backend | `GROQ_API_KEY` | Yes | `gsk_...` |
| Backend | `COHERE_API_KEY` | Yes | `...` |
| Backend | `OPENROUTER_API_KEY` | Yes | `sk-or-v1-...` |
| Backend | `PORT` | Auto | Injected by Render (`10000`) |
| Backend | `FRONTEND_URL` | Recommended | `https://battle-arena-frontend.onrender.com` |
| Frontend | `VITE_API_URL` | Yes | `https://battle-arena-backend.onrender.com` |

---

## Post-Deploy Checklist

- [ ] `GET <backend-url>/health` returns `{"status":"ok"}`.
- [ ] Frontend loads without console errors or `favicon.ico` 404s.
- [ ] Submitting a question returns answers from both Groq and Cohere plus an OpenRouter verdict.
- [ ] Note: Render Free tier web services spin down after inactivity; the first request after idle may take ~30–50 seconds to wake up.
