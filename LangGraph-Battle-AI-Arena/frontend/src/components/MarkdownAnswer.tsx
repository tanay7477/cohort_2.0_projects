import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface CodeBlockProps {
  language: string
  code: string
}

function CodeBlock({ language, code }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const trimmed = code.replace(/\n$/, '')
  const lines = trimmed.split('\n')
  const showLineNumbers = lines.length >= 2

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trimmed)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard API may be unavailable in restricted contexts
    }
  }

  return (
    <div className="my-3 border border-rule bg-paper-recessed">
      <div className="flex items-center justify-between border-b border-rule px-3 py-1.5">
        <span className="font-mono text-[10px] font-medium uppercase tracking-[0.07em] text-ink-secondary">
          {language || 'CODE'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="cursor-pointer border border-rule bg-paper-lifted px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
        >
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="editorial-scroll overflow-x-auto py-2.5">
        <pre className="m-0 font-mono text-[12.5px] leading-[1.6] text-ink">
          <table className="m-0 w-max min-w-full border-collapse">
            <tbody>
              {lines.map((line, i) => (
                <tr key={i} className="border-0">
                  {showLineNumbers && (
                    <td className="select-none border-0 py-0 pl-3 pr-3 text-right align-top font-mono text-[11px] text-ink-secondary/70 tabular-nums">
                      {String(i + 1).padStart(2, '0')}
                    </td>
                  )}
                  <td className={`whitespace-pre border-0 py-0 pr-4 align-top ${showLineNumbers ? '' : 'pl-3'}`}>
                    {line || ' '}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </pre>
      </div>
    </div>
  )
}

interface MarkdownAnswerProps {
  content: string
}

export function MarkdownAnswer({ content }: MarkdownAnswerProps) {
  return (
    <div className="answer-prose min-w-0">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children }) {
            return <>{children}</>
          },
          code({ className, children, ...props }) {
            const match = /language-([\w-]+)/.exec(className || '')
            const rawText = String(children ?? '')
            const isBlock = Boolean(match) || rawText.includes('\n')

            if (isBlock) {
              return <CodeBlock language={match?.[1]?.toUpperCase() || 'TEXT'} code={rawText} />
            }

            return (
              <code className={className} {...props}>
                {children}
              </code>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
