import { EXAMPLE_QUESTIONS, MODEL_META } from '../types'

interface EmptyStateProps {
  onPickExample: (question: string) => void
}

export function EmptyState({ onPickExample }: EmptyStateProps) {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-[1040px] flex-col justify-between px-4 pt-5 pb-6 sm:px-6 lg:px-8 lg:pt-6 lg:pb-8 2xl:max-w-[1280px]">
      <div>
        {/* Double-rule editorial masthead */}
        <div className="double-rule-top flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-secondary sm:text-[10.5px]">
          <span>Issue 01 · Ready for comparison</span>
          <span className="shrink-0">Groq vs. Cohere · Judged by OpenRouter</span>
        </div>

        {/* Broadsheet headline */}
        <div className="mt-6 max-w-[780px] sm:mt-9">
          <h2 className="font-serif text-[34px] font-semibold leading-[1.08] tracking-[-0.025em] text-ink sm:text-[44px] lg:text-[52px]">
            Two models answer.{' '}
            <em className="font-medium italic text-ink">One</em> verdict stands.
          </h2>
          <p className="mt-3 max-w-[60ch] text-[14.5px] leading-[1.58] text-ink-secondary sm:mt-4 sm:text-[15.5px]">
            Ask any technical or writing question. Groq and Cohere answer independently;
            OpenRouter scores both, explains why, and recommends one.
          </p>
        </div>

        {/* Hairline-ruled example prompts with hover ink inversion */}
        <div className="mt-7 sm:mt-10">
          <p className="mb-3 font-mono text-[10.5px] font-medium uppercase tracking-[0.09em] text-ink-secondary">
            Start with an example
          </p>
          <div className="border-t border-ink">
            {EXAMPLE_QUESTIONS.map((question, idx) => (
              <button
                key={question}
                type="button"
                onClick={() => onPickExample(question)}
                className="group flex w-full cursor-pointer items-center justify-between gap-4 border-b border-rule bg-transparent px-3 py-3.5 text-left transition-colors duration-150 hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper sm:gap-6 sm:px-4 sm:py-4"
              >
                <span className="flex min-w-0 items-baseline gap-3 sm:gap-5">
                  <span className="shrink-0 font-mono text-[11px] font-medium tracking-[0.06em] text-ink-secondary tabular-nums transition-colors group-hover:text-paper/70 group-focus-visible:text-paper/70">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="font-serif text-[16.5px] font-medium leading-[1.3] tracking-[-0.01em] text-ink transition-colors group-hover:text-paper group-focus-visible:text-paper sm:text-[19px] lg:text-[21px]">
                    {question}
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.08em] text-ink-secondary transition-colors group-hover:text-paper group-focus-visible:text-paper">
                  Ask →
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom architectural contender & judge strip */}
      <div className="mt-8 grid grid-cols-1 gap-5 pt-4 sm:mt-10 sm:grid-cols-3 sm:gap-6">
        <div className="border-t-[3px] border-groq pt-2.5">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-groq">
            {MODEL_META.groq.role}
          </p>
          <p className="mt-1 font-serif text-[20px] font-semibold leading-tight text-ink">
            {MODEL_META.groq.name}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
            {MODEL_META.groq.id}
          </p>
        </div>

        <div className="border-t-[3px] border-cohere pt-2.5">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-cohere">
            {MODEL_META.cohere.role}
          </p>
          <p className="mt-1 font-serif text-[20px] font-semibold leading-tight text-ink">
            {MODEL_META.cohere.name}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
            {MODEL_META.cohere.id}
          </p>
        </div>

        <div className="border-t-[3px] border-ink pt-2.5">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-ink">
            {MODEL_META.gemini.role}
          </p>
          <p className="mt-1 font-serif text-[20px] font-semibold leading-tight text-ink">
            {MODEL_META.gemini.name}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-ink-secondary">
            {MODEL_META.gemini.id}
          </p>
        </div>
      </div>
    </div>
  )
}
