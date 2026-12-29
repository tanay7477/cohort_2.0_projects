import { formatScore, getOutcome, type Round } from '../types'

interface LeftRailProps {
  rounds: Round[]
  activeRoundId: string | null
  isRunning: boolean
  onSelectRound: (roundId: string) => void
  onNewRound: () => void
}

export function LeftRail({
  rounds,
  activeRoundId,
  isRunning,
  onSelectRound,
  onNewRound,
}: LeftRailProps) {
  let groqWins = 0
  let cohereWins = 0
  let ties = 0

  for (const round of rounds) {
    if (round.status === 'complete' && round.result) {
      const outcome = getOutcome(round.result.judge_recommendation)
      if (outcome === 'groq') groqWins += 1
      else if (outcome === 'cohere') cohereWins += 1
      else ties += 1
    }
  }

  const totalCompleted = groqWins + cohereWins + ties

  return (
    <aside
      aria-label="Session log"
      className="flex h-full w-[232px] shrink-0 flex-col border-r border-rule bg-paper-recessed"
    >
      {/* Wordmark */}
      <div className="px-5 pt-5 pb-4">
        <div className="double-rule-rail pb-3">
          <h1 className="font-serif text-[22px] font-bold leading-none tracking-[-0.02em] text-ink">
            Battle Arena
          </h1>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.09em] text-ink-secondary">
            Session log
          </p>
        </div>

        {/* Live Session Tally */}
        <div className="mt-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
            Session tally
          </p>
          <div
            className="mt-1.5 flex h-[5px] w-full overflow-hidden border border-rule/70 bg-paper"
            role="img"
            aria-label={`Groq ${groqWins}, Cohere ${cohereWins}, Ties ${ties}`}
          >
            {totalCompleted > 0 && (
              <>
                {groqWins > 0 && (
                  <div
                    className="h-full bg-groq transition-all duration-300"
                    style={{ width: `${(groqWins / totalCompleted) * 100}%` }}
                  />
                )}
                {cohereWins > 0 && (
                  <div
                    className="h-full bg-cohere transition-all duration-300"
                    style={{ width: `${(cohereWins / totalCompleted) * 100}%` }}
                  />
                )}
                {ties > 0 && (
                  <div
                    className="h-full bg-tie transition-all duration-300"
                    style={{ width: `${(ties / totalCompleted) * 100}%` }}
                  />
                )}
              </>
            )}
          </div>
          <p className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.05em] text-ink-secondary tabular-nums">
            Groq {groqWins} · Cohere {cohereWins} · Tie {ties}
          </p>
        </div>

        {/* New Round button */}
        <button
          type="button"
          onClick={onNewRound}
          disabled={isRunning}
          className="mt-4 flex w-full cursor-pointer items-center justify-between border border-ink bg-transparent px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink transition-colors hover:bg-ink hover:text-paper disabled:cursor-not-allowed disabled:border-rule disabled:text-ink-secondary/60 disabled:hover:bg-transparent"
        >
          <span>+ New round</span>
          {isRunning && (
            <span className="text-[9px] tracking-[0.08em] text-ink-secondary/70">
              Locked
            </span>
          )}
        </button>
      </div>

      {/* Rounds list */}
      <nav
        aria-label="Past rounds"
        className="editorial-scroll flex-1 overflow-y-auto px-3 pb-4"
      >
        {rounds.length === 0 ? (
          <p className="px-2 pt-1 font-mono text-[11px] leading-[1.6] text-ink-secondary">
            Session log is empty. Your rounds will be recorded here.
          </p>
        ) : (
          <ul className="m-0 list-none divide-y divide-rule/80 p-0">
            {rounds.map((round) => {
              const isActive = round.id === activeRoundId
              const outcome =
                round.status === 'complete' && round.result
                  ? getOutcome(round.result.judge_recommendation)
                  : null

              const activeBarClass =
                round.status === 'error'
                  ? 'border-l-error'
                  : outcome === 'groq'
                    ? 'border-l-groq'
                    : outcome === 'cohere'
                      ? 'border-l-cohere'
                      : 'border-l-ink'

              const indicatorClass =
                outcome === 'groq'
                  ? 'bg-groq'
                  : outcome === 'cohere'
                    ? 'bg-cohere'
                    : outcome === 'tie'
                      ? 'bg-tie'
                      : round.status === 'error'
                        ? 'bg-error'
                        : 'bg-ink'

              const scoreLabel =
                round.status === 'complete' && round.result
                  ? `${formatScore(round.result.judge_recommendation.solution_1_score)} – ${formatScore(round.result.judge_recommendation.solution_2_score)}`
                  : round.status === 'loading'
                    ? 'Running'
                    : 'Failed'

              return (
                <li key={round.id}>
                  <button
                    type="button"
                    onClick={() => onSelectRound(round.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`group block w-full cursor-pointer border-l-[3px] px-2.5 py-3 text-left transition-colors ${
                      isActive
                        ? `${activeBarClass} bg-paper-lifted text-ink`
                        : 'border-l-transparent bg-transparent text-ink-secondary hover:bg-paper/60 hover:text-ink'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-medium uppercase tracking-[0.06em] tabular-nums">
                        {String(round.index).padStart(2, '0')}
                      </span>
                      <span className="flex items-center gap-1.5 font-mono text-[10px] tabular-nums">
                        {round.status === 'error' ? (
                          <span className="font-medium uppercase tracking-[0.05em] text-error">
                            Failed
                          </span>
                        ) : round.status === 'loading' ? (
                          <span className="drafting-pulse font-medium uppercase tracking-[0.05em] text-groq">
                            Running
                          </span>
                        ) : (
                          <>
                            <span
                              className={`inline-block h-[6px] w-[6px] ${indicatorClass}`}
                              aria-hidden="true"
                            />
                            <span className={isActive ? 'text-ink' : 'text-ink-secondary'}>
                              {scoreLabel}
                            </span>
                          </>
                        )}
                      </span>
                    </div>
                    <p
                      className={`mt-1.5 line-clamp-2 text-[12.5px] leading-[1.35] ${
                        isActive ? 'font-medium text-ink' : 'text-ink-secondary group-hover:text-ink'
                      }`}
                    >
                      {round.question}
                    </p>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </nav>

      {/* Footer note */}
      <div className="border-t border-rule px-5 py-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary tabular-nums">
          {rounds.length === 0
            ? 'Ready · 0 rounds'
            : `${rounds.length} ${rounds.length === 1 ? 'round' : 'rounds'} in session`}
        </p>
      </div>
    </aside>
  )
}
