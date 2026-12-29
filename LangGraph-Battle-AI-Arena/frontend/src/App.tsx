import { useCallback, useEffect, useRef, useState } from 'react'
import { Composer } from './components/Composer'
import { EmptyState } from './components/EmptyState'
import { LeftRail } from './components/LeftRail'
import { RoundCard } from './components/RoundCard'
import type { BattleResponse, Round } from './types'

function isValidBattleResponse(data: unknown): data is BattleResponse {
  if (!data || typeof data !== 'object') return false
  const record = data as Record<string, unknown>
  const judge = record.judge_recommendation as Record<string, unknown> | undefined
  return (
    typeof record.solution_1 === 'string' &&
    typeof record.solution_2 === 'string' &&
    Boolean(judge) &&
    typeof judge?.solution_1_score === 'number' &&
    typeof judge?.solution_2_score === 'number' &&
    typeof judge?.solution_1_reasoning === 'string' &&
    typeof judge?.solution_2_reasoning === 'string' &&
    (judge?.winner === 'solution_1' || judge?.winner === 'solution_2')
  )
}

const API_BASE = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

export function App() {
  const [rounds, setRounds] = useState<Round[]>([])
  const [activeRoundId, setActiveRoundId] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [draftPreserved, setDraftPreserved] = useState(false)
  const [focusSignal, setFocusSignal] = useState(0)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const threadRef = useRef<HTMLDivElement | null>(null)

  const isRunning = rounds.some((r) => r.status === 'loading')

  const scrollToRound = useCallback((roundId: string) => {
    window.requestAnimationFrame(() => {
      const target = document.getElementById(`round-${roundId}`)
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    })
  }, [])

  const runComparison = useCallback(
    async (question: string, existingRoundId?: string) => {
      const trimmed = question.trim()
      if (!trimmed) return

      const roundId = existingRoundId ?? `r-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`

      if (existingRoundId) {
        setRounds((prev) =>
          prev.map((r) =>
            r.id === existingRoundId
              ? { ...r, status: 'loading', error: undefined, result: undefined }
              : r
          )
        )
      } else {
        setRounds((prev) => [
          ...prev,
          {
            id: roundId,
            index: prev.length + 1,
            question: trimmed,
            status: 'loading',
          },
        ])
      }

      setActiveRoundId(roundId)
      setInput('')
      setDraftPreserved(false)
      scrollToRound(roundId)

      const controller = new AbortController()
      const requestTimer = window.setTimeout(() => controller.abort(), 50_000)

      try {
        const response = await fetch(`${API_BASE}/use-graph`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: trimmed }),
          signal: controller.signal,
        })

        let payload: unknown = null
        try {
          payload = await response.json()
        } catch {
          payload = null
        }

        if (!response.ok) {
          const errorMessage =
            payload &&
            typeof payload === 'object' &&
            'error' in payload &&
            typeof (payload as { error?: unknown }).error === 'string'
              ? (payload as { error: string }).error
              : `The server returned HTTP ${response.status}. Check that the backend is running and configured properly.`

          setRounds((prev) =>
            prev.map((r) =>
              r.id === roundId
                ? {
                    ...r,
                    status: 'error',
                    error: {
                      title: 'Backend error',
                      detail: `${errorMessage} Your question is preserved in the box below.`,
                      code: `HTTP ${response.status}`,
                    },
                  }
                : r
            )
          )
          setInput(trimmed)
          setDraftPreserved(true)
          return
        }

        if (!isValidBattleResponse(payload)) {
          setRounds((prev) =>
            prev.map((r) =>
              r.id === roundId
                ? {
                    ...r,
                    status: 'error',
                    error: {
                      title: 'Unexpected response format',
                      detail:
                        'The backend replied, but the response did not match the expected Battle Arena JSON shape. Your question is preserved in the box below.',
                      code: 'INVALID PAYLOAD',
                    },
                  }
                : r
            )
          )
          setInput(trimmed)
          setDraftPreserved(true)
          return
        }

        setRounds((prev) =>
          prev.map((r) =>
            r.id === roundId
              ? {
                  ...r,
                  status: 'complete',
                  result: payload,
                  error: undefined,
                }
              : r
          )
        )
        setDraftPreserved(false)
      } catch (err) {
        const isAbort = err instanceof DOMException && err.name === 'AbortError'
        setRounds((prev) =>
          prev.map((r) =>
            r.id === roundId
              ? {
                  ...r,
                  status: 'error',
                  error: isAbort
                    ? {
                        title: 'Request timed out',
                        detail:
                          'The backend did not finish within 50 seconds. The OpenRouter judge step is likely rate-limited or unreachable right now. Your question is preserved in the box below.',
                        code: 'TIMEOUT',
                      }
                    : {
                        title: 'Backend unreachable',
                        detail:
                          'Could not reach the backend server at localhost:3000. Make sure the backend is running and try again. Your question is preserved in the box below.',
                        code: 'CONNECTION ERROR',
                      },
                }
              : r
          )
        )
        setInput(trimmed)
        setDraftPreserved(true)
      } finally {
        window.clearTimeout(requestTimer)
      }
    },
    [scrollToRound]
  )

  const handleSubmit = () => {
    if (isRunning || !input.trim()) return
    void runComparison(input)
  }

  const handleRetry = (round: Round) => {
    if (isRunning) return
    void runComparison(round.question, round.id)
  }

  const handleEditQuestion = (question: string) => {
    setInput(question)
    setDraftPreserved(true)
    setFocusSignal((s) => s + 1)
  }

  const handleSelectRound = (roundId: string) => {
    setActiveRoundId(roundId)
    setMobileMenuOpen(false)
    scrollToRound(roundId)
  }

  const handleNewRound = () => {
    if (isRunning) return
    setMobileMenuOpen(false)
    setFocusSignal((s) => s + 1)
    if (threadRef.current && rounds.length > 0) {
      threadRef.current.scrollTo({
        top: threadRef.current.scrollHeight,
        behavior: 'smooth',
      })
    }
  }

  useEffect(() => {
    if (rounds.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.id.replace(/^round-/, '')
            if (id) setActiveRoundId(id)
          }
        }
      },
      {
        root: threadRef.current,
        threshold: 0.35,
      }
    )

    for (const round of rounds) {
      const el = document.getElementById(`round-${round.id}`)
      if (el) observer.observe(el)
    }

    return () => observer.disconnect()
  }, [rounds])

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-paper text-ink">
      {/* Desktop Left Rail */}
      <div className="hidden h-full lg:block">
        <LeftRail
          rounds={rounds}
          activeRoundId={activeRoundId}
          isRunning={isRunning}
          onSelectRound={handleSelectRound}
          onNewRound={handleNewRound}
        />
      </div>

      {/* Mobile / Tablet Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Session log"
        >
          <div className="h-full shadow-none">
            <LeftRail
              rounds={rounds}
              activeRoundId={activeRoundId}
              isRunning={isRunning}
              onSelectRound={handleSelectRound}
              onNewRound={handleNewRound}
            />
          </div>
          <button
            type="button"
            aria-label="Close session log"
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-ink/40"
          />
        </div>
      )}

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Mobile / Tablet Top Bar */}
        <header className="flex shrink-0 items-center justify-between border-b border-rule bg-paper-recessed px-4 py-2.5 lg:hidden">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="cursor-pointer border border-ink bg-paper-lifted px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-ink"
            >
              Log ({rounds.length})
            </button>
            <span className="font-serif text-[18px] font-bold tracking-[-0.02em] text-ink">
              Battle Arena
            </span>
          </div>
          <button
            type="button"
            onClick={handleNewRound}
            disabled={isRunning}
            className="cursor-pointer border border-ink bg-transparent px-2.5 py-1 font-mono text-[10.5px] font-medium uppercase tracking-[0.06em] text-ink disabled:border-rule disabled:text-ink-secondary/60"
          >
            + New
          </button>
        </header>

        <div
          ref={threadRef}
          className="editorial-scroll flex-1 overflow-y-auto overflow-x-hidden"
        >
          {rounds.length === 0 ? (
            <EmptyState onPickExample={(q) => void runComparison(q)} />
          ) : (
            <div className="divide-y divide-rule pb-8">
              {rounds.map((round, idx) => (
                <RoundCard
                  key={round.id}
                  round={round}
                  previousRound={idx > 0 ? rounds[idx - 1] : undefined}
                  onRetry={handleRetry}
                  onEditQuestion={handleEditQuestion}
                  onJumpToRound={handleSelectRound}
                />
              ))}
            </div>
          )}
        </div>

        <Composer
          value={input}
          onChange={(val) => {
            setInput(val)
            if (draftPreserved && !val.trim()) {
              setDraftPreserved(false)
            }
          }}
          onSubmit={handleSubmit}
          isRunning={isRunning}
          hasRounds={rounds.length > 0}
          draftPreserved={draftPreserved}
          focusSignal={focusSignal}
        />
      </main>
    </div>
  )
}

export default App
