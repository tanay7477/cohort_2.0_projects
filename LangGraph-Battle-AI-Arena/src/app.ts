import express from 'express'
import runGraph  from './services/graph.ai.service.js'

const app = express()

app.get('/health', (req,res)=>{
    res.status(200).json({status:'ok'})
})

app.post("/use-graph",async(req,res) => {
    await runGraph ("give me an internal detailing of how ai models works, ans in short but more precisely under 80 words  , dont give me genric ans?")
})

export default app