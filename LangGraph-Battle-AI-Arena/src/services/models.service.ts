import { ChatGoogle } from "@langchain/google";
import { ChatCohere } from "@langchain/cohere";
import { ChatGroq } from "@langchain/groq";

import  app_config  from "../config/config.js";

export const geminiModel = new ChatGoogle({
  apiKey: app_config.GEMINI_API_KEY,
  model: "gemini-3.8-flash",
});

export const groqModel = new ChatGroq({
  model: "openai/gpt-oss-20b",
  apiKey: process.env.GROQ_API_KEY!,
});

export const cohereModel = new ChatCohere({
  model: "command-r7b-12-2024",
  apiKey: app_config.COHERE_API_KEY,
});

