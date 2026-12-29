export interface JudgeRecommendation {
  solution_1_score: number
  solution_2_score: number
  solution_1_reasoning: string
  solution_2_reasoning: string
  winner: 'solution_1' | 'solution_2'
}

export interface BattleResponse {
  solution_1: string
  solution_2: string
  judge_recommendation: JudgeRecommendation
}

export type RoundStatus = 'loading' | 'complete' | 'error'

export type RoundOutcome = 'groq' | 'cohere' | 'tie'

export interface Round {
  id: string
  index: number
  question: string
  status: RoundStatus
  result?: BattleResponse
  error?: {
    title: string
    detail: string
    code?: string
  }
}

export const MODEL_META = {
  groq: {
    name: 'Groq',
    id: 'openai/gpt-oss-20b',
    role: '01 · CONTENDER',
  },
  cohere: {
    name: 'Cohere',
    id: 'command-r7b-12-2024',
    role: '02 · CONTENDER',
  },
  gemini: {
    name: 'OpenRouter',
    id: 'nvidia/nemotron-3.5-super-vl:free',
    role: '03 · JUDGE',
  },
} as const

export const EXAMPLE_QUESTIONS = [
  'How does a B-tree index handle concurrent writes in PostgreSQL?',
  'Explain the difference between TCP and UDP for live video streaming.',
  'Write a Python debounce decorator using asyncio with cancellation support.',
] as const

export function getOutcome(judge: JudgeRecommendation): RoundOutcome {
  if (judge.solution_1_score === judge.solution_2_score) {
    return 'tie'
  }
  return judge.solution_1_score > judge.solution_2_score ? 'groq' : 'cohere'
}

export function formatScore(score: number): string {
  return Number.isInteger(score) ? `${score}.0` : score.toFixed(1).replace(/\.0$/, '.0')
}

export function countWords(text: string): number {
  const cleaned = text.trim()
  if (!cleaned) return 0
  return cleaned.split(/\s+/).length
}
