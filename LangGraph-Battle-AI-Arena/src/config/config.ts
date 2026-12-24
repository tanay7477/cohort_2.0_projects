import {config } from 'dotenv';
config();

/**
 * GEMINI_API_KEY:
 * CHATGPT_API_KEY
 * COHERE_API_KEY
 */

type CONFIG = {
  readonly GEMINI_API_KEY: string;
  readonly CHATGPT_API_KEY: string;
  readonly COHERE_API_KEY: string;
};

// Load environment variables from .env file and assign them to the CONFIG object
 const app_config: CONFIG = { 
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  CHATGPT_API_KEY: process.env.CHATGPT_API_KEY || '',
  COHERE_API_KEY: process.env.COHERE_API_KEY || '',
};

export default app_config