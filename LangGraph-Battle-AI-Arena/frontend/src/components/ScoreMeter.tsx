interface ScoreMeterProps {
  score: number | null
  accent: 'groq' | 'cohere'
  animated?: boolean
}

export function ScoreMeter({ score, accent, animated = true }: ScoreMeterProps) {
  const fillClass = accent === 'groq' ? 'bg-groq' : 'bg-cohere'
  const borderClass = accent === 'groq' ? 'border-groq/55' : 'border-cohere/55'
  const clamped = score === null ? 0 : Math.max(0, Math.min(10, score))

  return (
    <div
      className="flex items-center gap-[3px]"
      role="img"
      aria-label={score === null ? 'Score pending' : `Score ${score} out of 10`}
    >
      {Array.from({ length: 10 }, (_, idx) => {
        const segmentFill = Math.max(0, Math.min(1, clamped - idx))
        const isEmpty = score === null || segmentFill === 0

        return (
          <div
            key={idx}
            className={`relative h-[10px] w-[10px] border ${
              isEmpty ? 'border-rule bg-transparent' : `${borderClass} bg-transparent`
            } ${animated && !isEmpty ? 'segment-reveal' : ''}`}
            style={
              animated && !isEmpty
                ? { animationDelay: `${idx * 28}ms` }
                : undefined
            }
          >
            {score !== null && segmentFill > 0 && (
              <div
                className={`h-full ${fillClass}`}
                style={{ width: `${Math.round(segmentFill * 100)}%` }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
