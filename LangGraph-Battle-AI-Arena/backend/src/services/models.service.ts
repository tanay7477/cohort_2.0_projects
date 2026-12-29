import { ChatCohere } from "@langchain/cohere";
import { ChatGroq } from "@langchain/groq";
import { ChatOpenAI } from "@langchain/openai";

import  app_config  from "../config/config.js";

export const openROuterModel = new ChatOpenAI({
  apiKey: app_config.OPENROUTER_API_KEY,
  model: "nvidia/nemotron-3.5-super-vl:free",
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
  temperature: 0,
  maxTokens: 2500,
  maxRetries: 0,
  timeout: 45000,
  modelKwargs: {
    reasoning: { enabled: false },
  },
});

export const groqModel = new ChatGroq({
  model: "openai/gpt-oss-20b",
  apiKey: process.env.GROQ_API_KEY!,
});

export const cohereModel = new ChatCohere({
  model: "command-r7b-12-2024",
  apiKey: app_config.COHERE_API_KEY,
});

/**
 * export const openROuterModel = new ChatOpenAI({
  apiKey: app_config.OPENROUTER_API_KEY,
  model: "z-ai/glm-5.3:free",
  configuration: { baseURL: "https://openrouter.ai/api/v1" },
  temperature: 0,
  maxRetries: 0,
  timeout: 45000,
});
 */