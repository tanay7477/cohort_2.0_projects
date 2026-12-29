import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import runGraph from './services/graph.ai.service.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.use(express.json())

// Allow cross-origin requests if frontend is hosted separately
app.use((req, res, next) => {
  const allowedOrigin = process.env.FRONTEND_URL || '*'
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin)
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') {
    res.sendStatus(204)
    return
  }
  next()
})

app.get(['/health', '/api/health'], (_req, res) => {
  res.status(200).json({ status: 'ok' })
})

const GRAPH_TIMEOUT_MS = 45_000

app.post(['/use-graph', '/api/use-graph'], async (req, res) => {
  const question =
    typeof req.body?.question === 'string'
      ? req.body.question.trim()
      : typeof req.body?.message === 'string'
        ? req.body.message.trim()
        : ''

  if (!question) {
    res.status(400).json({ error: 'Please provide a non-empty question.' })
    return
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    const timeoutPromise = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        const err = new Error(
          'OpenRouter judge timed out after 45 seconds. Both models answered quickly, so the OpenRouter API is likely rate-limited or unreachable right now.'
        )
        err.name = 'TimeoutError'
        reject(err)
      }, GRAPH_TIMEOUT_MS)
    })

    const result = await Promise.race([runGraph(question), timeoutPromise])
    res.status(200).json(result)
  } catch (err) {
    console.error('[use-graph error]', err)
    const isTimeout = err instanceof Error && err.name === 'TimeoutError'
    const message = err instanceof Error ? err.message : 'Failed to run comparison graph.'
    res.status(isTimeout ? 504 : 500).json({ error: message })
  } finally {
    if (timer) clearTimeout(timer)
  }
})

// Serve built React frontend in single-service production deployment (Render)
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist')
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath))
  app.get(/.*/, (_req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'))
  })
}

export default app


/**
 * import express from 'express'
import runGraph  from './services/graph.ai.service.js'

const app = express()

app.get('/health', (req,res)=>{
    res.status(200).json({status:'ok'})
})

app.post("/use-graph",async(req,res) => {
    await runGraph ("give me an internal detailing of how ai models works, ans in short but more precisely under 80 words  , dont give me genric ans?")
})

export default app
 */