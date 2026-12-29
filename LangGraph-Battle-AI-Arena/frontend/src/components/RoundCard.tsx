import {
  countWords,
  formatScore,
  getOutcome,
  MODEL_META,
  type Round,
} from '../types'
import { MarkdownAnswer } from './MarkdownAnswer'
import { ScoreMeter } from './ScoreMeter'

interface RoundCardProps {
  round: Round
  previousRound?: Round
  onRetry: (round: Round) => void
  onEditQuestion: (question: string) => void
  onJumpToRound: (roundId: string) => void
}

function SkeletonLines() {
  return (
    <div className="space-y-2.5 pt-1" aria-hidden="true">
      <div className="drafting-pulse h-[11px] w-[96%] bg-rule-soft" />
      <div className="drafting-pulse h-[11px] w-[88%] bg-rule-soft" />
      <div className="drafting-pulse h-[11px] w-[72%] bg-rule-soft" />
      <div className="my-4 border border-rule bg-paper-recessed/70 p-3.5">
        <div className="drafting-pulse h-[9px] w-[42%] bg-rule-soft" />
        <div className="drafting-pulse mt-2.5 h-[9px] w-[78%] bg-rule-soft" />
        <div className="drafting-pulse mt-2.5 h-[9px] w-[61%] bg-rule-soft" />
      </div>
      <div className="drafting-pulse h-[11px] w-[92%] bg-rule-soft" />
      <div className="drafting-pulse h-[11px] w-[64%] bg-rule-soft" />
    </div>
  )
}

export function RoundCard({
  round,
  previousRound,
  onRetry,
  onEditQuestion,
  onJumpToRound,
}: RoundCardProps) {
  const roundLabel = `ROUND ${String(round.index).padStart(2, '0')}`

  if (round.status === 'loading') {
    return (
      <article
        id={`round-${round.id}`}
        className="round-enter mx-auto w-full max-w-[1040px] px-4 pt-5 pb-8 sm:px-6 lg:px-8 lg:pt-6 lg:pb-10 2xl:max-w-[1280px]"
        aria-busy="true"
      >
        <div className="double-rule-top flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary sm:text-[10.5px]">
          <span>{roundLabel} · Match in progress</span>
          <span className="shrink-0">Waiting on backend</span>
        </div>

        <h2 className="mt-4 font-serif text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:mt-5 sm:text-[28px] lg:text-[32px]">
          {round.question}
        </h2>

        {/* 3-step stage indicator — no fake percentages */}
        <div className="mt-5 grid grid-cols-1 border border-rule bg-paper-lifted sm:grid-cols-3">
          <div className="flex items-center gap-2.5 border-b border-rule px-3.5 py-2.5 sm:border-r sm:border-b-0">
            <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center bg-groq font-mono text-[10px] font-medium text-paper">
              01
            </span>
            <span className="font-mono text-[11px] text-ink">
              Groq drafting
            </span>
            <span className="drafting-pulse ml-auto inline-block h-[6px] w-[6px] bg-groq" />
          </div>
          <div className="flex items-center gap-2.5 border-b border-rule px-3.5 py-2.5 sm:border-r sm:border-b-0">
            <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center bg-cohere font-mono text-[10px] font-medium text-paper">
              02
            </span>
            <span className="font-mono text-[11px] text-ink">
              Cohere drafting
            </span>
            <span className="drafting-pulse ml-auto inline-block h-[6px] w-[6px] bg-cohere" />
          </div>
          <div className="flex items-center gap-2.5 px-3.5 py-2.5">
            <span className="inline-flex h-[18px] w-[18px] shrink-0 items-center justify-center border border-rule font-mono text-[10px] font-medium text-ink-secondary">
              03
            </span>
            <span className="font-mono text-[11px] text-ink-secondary">
              Judge reviewing
            </span>
          </div>
        </div>

        {/* Side-by-side loading columns */}
        <div className="mt-5 grid grid-cols-1 border border-rule bg-paper-lifted md:grid-cols-2">
          <section className="min-w-0 border-t-[4px] border-t-groq border-b border-b-rule p-4 sm:p-5 md:border-r md:border-r-rule md:border-b-0">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-[22px] font-semibold leading-none text-groq">
                    {MODEL_META.groq.name}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 border border-groq/60 px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-groq">
                    <span className="drafting-pulse inline-block h-[5px] w-[5px] bg-groq" />
                    Drafting answer
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-ink-secondary">
                  {MODEL_META.groq.id}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="font-serif text-[38px] leading-none text-ink-secondary/45 tabular-nums">
                  —
                </span>
                <span className="ml-1 font-mono text-[11px] text-ink-secondary/70">
                  /10
                </span>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
              <ScoreMeter score={null} accent="groq" animated={false} />
              <span className="shrink-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                Waiting for response
              </span>
            </div>

            <div className="mt-4">
              <SkeletonLines />
            </div>
          </section>

          <section className="min-w-0 border-t-[4px] border-t-cohere p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-[22px] font-semibold leading-none text-cohere">
                    {MODEL_META.cohere.name}
                  </h3>
                  <span className="inline-flex items-center gap-1.5 border border-cohere/60 px-2 py-0.5 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-cohere">
                    <span className="drafting-pulse inline-block h-[5px] w-[5px] bg-cohere" />
                    Drafting answer
                  </span>
                </div>
                <p className="mt-1.5 font-mono text-[11px] text-ink-secondary">
                  {MODEL_META.cohere.id}
                </p>
              </div>
              <div className="shrink-0 text-right">
                <span className="font-serif text-[38px] leading-none text-ink-secondary/45 tabular-nums">
                  —
                </span>
                <span className="ml-1 font-mono text-[11px] text-ink-secondary/70">
                  /10
                </span>
              </div>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
              <ScoreMeter score={null} accent="cohere" animated={false} />
              <span className="shrink-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.06em] text-ink-secondary">
                Waiting for response
              </span>
            </div>

            <div className="mt-4">
              <SkeletonLines />
            </div>
          </section>
        </div>

        {/* Verdict pending band */}
        <div className="mt-5 border border-rule border-t-[2px] border-t-dashed border-t-ink-secondary/50 bg-paper-recessed px-5 py-4">
          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary">
            Verdict
          </p>
          <p className="mt-1 font-serif text-[24px] font-semibold leading-tight text-ink">
            Judge is <em className="font-medium italic">reviewing</em>
          </p>
          <p className="mt-1.5 max-w-[68ch] text-[13.5px] leading-[1.5] text-ink-secondary">
            Both models answer independently. Once the backend returns, OpenRouter scores
            both answers and explains the difference here.
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-rule pt-3 font-mono text-[10px] uppercase tracking-[0.07em] text-ink-secondary sm:grid-cols-2 sm:gap-6">
            <span>Groq reasoning · Pending</span>
            <span className="sm:border-l sm:border-rule sm:pl-6">Cohere reasoning · Pending</span>
          </div>
        </div>
      </article>
    )
  }

  if (round.status === 'error') {
    return (
      <article
        id={`round-${round.id}`}
        className="round-enter mx-auto w-full max-w-[1040px] px-4 pt-5 pb-8 sm:px-6 lg:px-8 lg:pt-6 lg:pb-10 2xl:max-w-[1280px]"
      >
        <div className="double-rule-top flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] sm:text-[10.5px]">
          <span className="text-error">{roundLabel} · Request failed</span>
          <span className="shrink-0 text-ink-secondary">
            {round.error?.code || 'Error'}
          </span>
        </div>

        <h2 className="mt-4 font-serif text-[24px] font-semibold leading-[1.15] tracking-[-0.02em] text-ink sm:mt-5 sm:text-[28px] lg:text-[32px]">
          {round.question}
        </h2>

        <div
          role="alert"
          className="mt-6 border border-rule border-l-[5px] border-l-error bg-error-bg px-6 py-5"
        >
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.08em] text-error">
            Error · {round.error?.title || 'Request failed'}
          </p>
          <h3 className="mt-1.5 font-serif text-[24px] font-semibold leading-tight text-ink">
            Could not complete this round.
          </h3>
          <p className="mt-2 max-w-[66ch] text-[14.5px] leading-[1.55] text-ink-secondary">
            {round.error?.detail ||
              'The backend did not return a valid response. Check that it is running and try again. Your question is preserved in the box below.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onRetry(round)}
              className="cursor-pointer border border-ink bg-ink px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-paper transition-colors hover:bg-transparent hover:text-ink"
            >
              Retry round
            </button>
            <button
              type="button"
              onClick={() => onEditQuestion(round.question)}
              className="cursor-pointer border border-ink bg-transparent px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.07em] text-ink transition-colors hover:bg-paper-lifted"
            >
              Edit question
            </button>
          </div>
        </div>

        {previousRound && previousRound.status === 'complete' && previousRound.result && (
          <div className="mt-6 flex items-center justify-between gap-4 border-t border-rule pt-3 font-mono text-[11px] text-ink-secondary">
            <span className="truncate">
              ROUND {String(previousRound.index).padStart(2, '0')} PRESERVED ·{' '}
              <span className="font-sans text-[12.5px] text-ink">
                {previousRound.question}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onJumpToRound(previousRound.id)}
              className="shrink-0 cursor-pointer uppercase tracking-[0.06em] text-ink underline-offset-4 hover:underline"
            >
              Jump to Round {String(previousRound.index).padStart(2, '0')} ↑
            </button>
          </div>
        )}
      </article>
    )
  }

  // Complete state
  if (!round.result) return null
  const { solution_1, solution_2, judge_recommendation: judge } = round.result
  const outcome = getOutcome(judge)
  const isTie = outcome === 'tie'
  const groqIsWinner = outcome === 'groq'
  const cohereIsWinner = outcome === 'cohere'

  const gap = Math.abs(judge.solution_1_score - judge.solution_2_score)
  const gapFormatted = formatScore(Number(gap.toFixed(1)))
  const scoreTotal = judge.solution_1_score + judge.solution_2_score
  const groqShare =
    scoreTotal > 0 ? (judge.solution_1_score / scoreTotal) * 100 : 50
  const cohereShare = 100 - groqShare

  const groqWords = countWords(solution_1)
  const cohereWords = countWords(solution_2)

  return (
    <article
      id={`round-${round.id}`}
      className="round-enter mx-auto w-full max-w-[1040px] px-4 pt-5 pb-8 sm:px-6 lg:px-8 lg:pt-6 lg:pb-10 2xl:max-w-[1280px]"
    >
      {/* Double-rule editorial masthead */}
      <div className="double-rule-top flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary sm:text-[10.5px]">
        <span>{roundLabel} · Groq vs. Cohere</span>
        <span className="shrink-0">Judged by OpenRouter</span>
      </div>

      {/* Question headline */}
      <h2 className="mt-4 font-serif text-[24px] font-semibold leading-[1.14] tracking-[-0.02em] text-ink sm:text-[28px] lg:text-[32px]">
        {round.question}
      </h2>

      {/* Two equal comparison columns */}
      <div className="mt-5 grid grid-cols-1 items-stretch border border-rule md:grid-cols-2">
        {/* LEFT COLUMN — GROQ (solution_1) */}
        <section
          aria-label="Groq answer"
          className={`flex min-w-0 flex-col border-b border-b-rule p-4 transition-colors sm:p-5 md:border-r md:border-r-rule md:border-b-0 ${
            isTie
              ? 'border-t-[4px] border-t-groq bg-paper-lifted'
              : groqIsWinner
                ? 'border-t-[5px] border-t-groq bg-paper-lifted'
                : 'border-t-[2px] border-t-groq/75 bg-paper-muted'
          }`}
        >
          {/* Header + Hero score */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-[22px] font-semibold leading-none text-groq">
                  {MODEL_META.groq.name}
                </h3>
                {groqIsWinner && (
                  <span className="bg-groq px-2 py-[3px] font-mono text-[9.5px] font-medium uppercase tracking-[0.08em] text-paper">
                    Recommended
                  </span>
                )}
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-ink-secondary">
                {MODEL_META.groq.id}
              </p>
            </div>
            <div className="shrink-0 text-right leading-none">
              <span className="font-serif text-[34px] font-semibold leading-none tracking-[-0.03em] text-groq tabular-nums sm:text-[42px] lg:text-[46px]">
                {formatScore(judge.solution_1_score)}
              </span>
              <span className="ml-0.5 font-mono text-[11px] text-ink-secondary">
                /10
              </span>
            </div>
          </div>

          {/* 10-segment meter + word count */}
          <div className="mt-3 flex items-center justify-between gap-3 border-b border-rule pb-3">
            <ScoreMeter score={judge.solution_1_score} accent="groq" />
            <span className="shrink-0 font-mono text-[11px] text-ink-secondary tabular-nums">
              {groqWords} {groqWords === 1 ? 'word' : 'words'}
            </span>
          </div>

          {/* Answer prose */}
          <div className="mt-4 min-w-0 flex-1">
            <MarkdownAnswer content={solution_1} />
          </div>
        </section>

        {/* RIGHT COLUMN — COHERE (solution_2) */}
        <section
          aria-label="Cohere answer"
          className={`flex min-w-0 flex-col p-4 transition-colors sm:p-5 ${
            isTie
              ? 'border-t-[4px] border-t-cohere bg-paper-lifted'
              : cohereIsWinner
                ? 'border-t-[5px] border-t-cohere bg-paper-lifted'
                : 'border-t-[2px] border-t-cohere/75 bg-paper-muted'
          }`}
        >
          {/* Header + Hero score */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-serif text-[22px] font-semibold leading-none text-cohere">
                  {MODEL_META.cohere.name}
                </h3>
                {cohereIsWinner && (
                  <span className="bg-cohere px-2 py-[3px] font-mono text-[9.5px] font-medium uppercase tracking-[0.08em] text-paper">
                    Recommended
                  </span>
                )}
              </div>
              <p className="mt-1.5 font-mono text-[11px] text-ink-secondary">
                {MODEL_META.cohere.id}
              </p>
            </div>
            <div className="shrink-0 text-right leading-none">
              <span className="font-serif text-[34px] font-semibold leading-none tracking-[-0.03em] text-cohere tabular-nums sm:text-[42px] lg:text-[46px]">
                {formatScore(judge.solution_2_score)}
              </span>
              <span className="ml-0.5 font-mono text-[11px] text-ink-secondary">
                /10
              </span>
            </div>
          </div>

          {/* 10-segment meter + word count */}
          <div className="mt-3 flex items-center justify-between gap-3 border-b border-rule pb-3">
            <ScoreMeter score={judge.solution_2_score} accent="cohere" />
            <span className="shrink-0 font-mono text-[11px] text-ink-secondary tabular-nums">
              {cohereWords} {cohereWords === 1 ? 'word' : 'words'}
            </span>
          </div>

          {/* Answer prose */}
          <div className="mt-4 min-w-0 flex-1">
            <MarkdownAnswer content={solution_2} />
          </div>
        </section>
      </div>

      {/* High-contrast full-width Verdict band */}
      <section
        aria-label="Judge verdict"
        className="mt-5 border border-rule border-t-[3px] border-t-ink bg-paper-recessed"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-rule px-5 py-3.5">
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.09em] text-ink-secondary">
              Verdict
            </span>
            {isTie ? (
              <h3 className="font-serif text-[23px] font-semibold leading-none tracking-[-0.015em] text-ink">
                Too close to call{' '}
                <em className="font-normal italic text-ink-secondary">
                  — equal scores
                </em>
              </h3>
            ) : (
              <h3 className="font-serif text-[23px] font-semibold leading-none tracking-[-0.015em] text-ink">
                {groqIsWinner ? 'Groq' : 'Cohere'} wins{' '}
                <em
                  className={`font-medium italic ${
                    groqIsWinner ? 'text-groq' : 'text-cohere'
                  }`}
                >
                  by {gapFormatted}
                </em>
              </h3>
            )}
          </div>

          {/* Head-to-head split bar */}
          <div className="flex items-center gap-3">
            <div
              className="flex h-[6px] w-[124px] overflow-hidden bg-rule-soft"
              aria-hidden="true"
            >
              <div
                className="h-full bg-groq transition-all duration-300"
                style={{ width: `${groqShare}%` }}
              />
              <div
                className="h-full bg-cohere transition-all duration-300"
                style={{ width: `${cohereShare}%` }}
              />
            </div>
            <span className="font-mono text-[11px] font-medium text-ink tabular-nums">
              {formatScore(judge.solution_1_score)} : {formatScore(judge.solution_2_score)}
              {isTie ? ' · GAP 0.0' : ''}
            </span>
          </div>
        </div>

        {/* Reasonings aligned directly under their columns */}
        <div className="grid grid-cols-1 md:grid-cols-2">
          <div className="min-w-0 border-b border-b-rule px-4 py-3.5 sm:px-5 sm:py-4 md:border-r md:border-r-rule md:border-b-0">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-groq">
              Groq reasoning
            </p>
            <p className="mt-1.5 text-[13.5px] leading-[1.58] text-ink">
              {judge.solution_1_reasoning}
            </p>
          </div>
          <div className="min-w-0 px-4 py-3.5 sm:px-5 sm:py-4">
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-cohere">
              Cohere reasoning
            </p>
            <p className="mt-1.5 text-[13.5px] leading-[1.58] text-ink">
              {judge.solution_2_reasoning}
            </p>
          </div>
        </div>
      </section>
    </article>
  )
}
