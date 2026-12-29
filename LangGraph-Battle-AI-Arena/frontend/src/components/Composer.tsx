import { useEffect, useRef, type KeyboardEvent } from 'react'

interface ComposerProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  isRunning: boolean
  hasRounds: boolean
  draftPreserved?: boolean
  focusSignal?: number
}

export function Composer({
  value,
  onChange,
  onSubmit,
  isRunning,
  hasRounds,
  draftPreserved = false,
  focusSignal = 0,
}: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  useEffect(() => {
    if (focusSignal > 0 && textareaRef.current) {
      textareaRef.current.focus()
      const end = textareaRef.current.value.length
      textareaRef.current.setSelectionRange(end, end)
    }
  }, [focusSignal])

  useEffect(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    const nextHeight = Math.min(el.scrollHeight, 140)
    el.style.height = `${Math.max(nextHeight, 44)}px`
  }, [value])

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!isRunning && value.trim()) {
        onSubmit()
      }
    }
  }

  return (
    <footer className="shrink-0 border-t border-ink bg-paper px-4 pt-3 pb-2.5 sm:px-6 lg:px-8 lg:pt-3.5 lg:pb-3">
      <div className="mx-auto w-full max-w-[1040px] 2xl:max-w-[1280px]">
        <div className="flex items-stretch gap-2 sm:gap-3">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            disabled={isRunning}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Question to compare"
            placeholder={
              isRunning
                ? 'Waiting for current round to finish...'
                : hasRounds
                  ? 'Ask a follow-up or a new question...'
                  : 'Type a question or problem to start Round 01...'
            }
            className="min-h-[44px] flex-1 resize-none border border-rule bg-paper-lifted px-3 py-2.5 text-[14.5px] leading-[1.45] text-ink placeholder:text-ink-secondary/75 focus:border-ink focus:outline-none disabled:cursor-not-allowed disabled:bg-paper-recessed disabled:text-ink-secondary sm:px-3.5"
          />
          <button
            type="button"
            onClick={onSubmit}
            disabled={isRunning || !value.trim()}
            className="shrink-0 cursor-pointer border border-ink bg-ink px-4 font-mono text-[11px] font-medium uppercase tracking-[0.09em] text-paper transition-colors hover:bg-transparent hover:text-ink disabled:cursor-not-allowed disabled:border-rule disabled:bg-paper-recessed disabled:text-ink-secondary sm:px-6"
          >
            {isRunning ? 'Running' : 'Compare'}
          </button>
        </div>

        <div className="mt-2 flex items-center justify-between gap-4 font-mono text-[10px] tracking-[0.05em] text-ink-secondary">
          <span>Enter sends · Shift+Enter adds a line</span>
          {draftPreserved && !isRunning && (
            <span className="uppercase tracking-[0.07em] text-error">
              Draft preserved
            </span>
          )}
        </div>
      </div>
    </footer>
  )
}
