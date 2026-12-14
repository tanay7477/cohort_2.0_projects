import React, { useEffect, useRef, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import { useSelector } from 'react-redux'
import { useChat } from '../hooks/useChat'
import remarkGfm from 'remark-gfm'
import './dashboard.css'

const SUGGESTIONS = [
  'Explain how vector databases index data',
  'Compare REST and GraphQL for a mobile app',
  'What changed in the latest React release?',
]

const Mark = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
    <circle cx='11' cy='11' r='6.5' />
    <path d='m20 20-4.2-4.2' />
  </svg>
)

const markdownComponents = {
  a: ({ children, href }) => (
    <a href={href} target='_blank' rel='noreferrer noopener'>{children}</a>
  ),
}

const Dashboard = () => {
  const chat = useChat()
  const [ chatInput, setChatInput ] = useState('')
  const [ navOpen, setNavOpen ] = useState(false)
  const [ copiedId, setCopiedId ] = useState(null)

  const chats = useSelector((state) => state.chat.chats)
  const currentChatId = useSelector((state) => state.chat.currentChatId)

  const inputRef = useRef(null)
  const endRef = useRef(null)

  const chatList = Object.values(chats)
  const messages = chats[ currentChatId ]?.messages ?? []
  const lastMessage = messages[ messages.length - 1 ]
  const currentTitle = chats[ currentChatId ]?.title

  useEffect(() => {
    chat.initializeSocketConnection()
    chat.handleGetChats()
  }, [])

  // Keep the newest reply in view, including while it streams in.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [ messages.length, lastMessage?.content ])

  // Grow the composer with its content, up to its max height.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [ chatInput ])

  const handleSubmitMessage = (event) => {
    event.preventDefault()

    const trimmedMessage = chatInput.trim()
    if (!trimmedMessage) {
      return
    }

    chat.handleSendMessage({ message: trimmedMessage, chatId: currentChatId })
    setChatInput('')
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  const openChat = (chatId) => {
    chat.handleOpenChat(chatId, chats)
    setNavOpen(false)
  }

  const useSuggestion = (text) => {
    setChatInput(text)
    inputRef.current?.focus()
  }

  const copyMessage = async (message) => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopiedId(message.id)
      setTimeout(() => setCopiedId((id) => (id === message.id ? null : id)), 1800)
    } catch {
      /* clipboard unavailable: nothing to confirm */
    }
  }

  return (
    <main className='pz-app' data-nav={navOpen ? 'open' : 'closed'}>
      <div className='pz-scrim' onClick={() => setNavOpen(false)} />

      <aside className='pz-sidebar' aria-label='Chat history'>
        <div className='pz-brand'>
          <span className='pz-brand__mark'><Mark /></span>
          <h1 className='pz-brand__name'>Perplexity</h1>
        </div>

        <ul className='pz-history'>
          {chatList.length === 0 && (
            <li className='pz-history__empty'>Your conversations will appear here.</li>
          )}
          {chatList.map((item) => (
            <li key={item.id}>
              <button
                type='button'
                className='pz-history__item'
                aria-current={item.id === currentChatId}
                title={item.title}
                onClick={() => openChat(item.id)}
              >
                {item.title}
              </button>
            </li>
          ))}
        </ul>
      </aside>

      <section className='pz-main'>
        <header className='pz-topbar'>
          <button type='button' className='pz-iconbtn' aria-label='Open chat history' onClick={() => setNavOpen(true)}>
            <svg width='18' height='18' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' aria-hidden='true'>
              <path d='M4 7h16M4 12h16M4 17h10' />
            </svg>
          </button>
          <span className='pz-topbar__title'>{currentTitle || 'Perplexity'}</span>
        </header>

        <div className='pz-scroll'>
          {messages.length === 0 ? (
            <div className='pz-empty'>
              <h2 className='pz-empty__title'>What do you want to know?</h2>
              <p className='pz-empty__lead'>
                Ask a question and get a researched answer you can follow up on.
              </p>
              <ul className='pz-suggest'>
                {SUGGESTIONS.map((text) => (
                  <li key={text}>
                    <button type='button' className='pz-suggest__btn' onClick={() => useSuggestion(text)}>
                      {text}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className='pz-thread'>
              {messages.map((message) =>
                message.role === 'user' ? (
                  <div key={message.id} className='pz-msg pz-msg--user'>
                    <p className='pz-msg__bubble'>{message.content}</p>
                  </div>
                ) : (
                  <div key={message.id} className='pz-msg'>
                    <span className='pz-msg__avatar'><Mark size={15} /></span>
                    <div className='pz-msg__body'>
                      <div className='pz-prose'>
                        <ReactMarkdown remarkPlugins={[ remarkGfm ]} components={markdownComponents}>
                          {message.content}
                        </ReactMarkdown>
                      </div>
                      <div className='pz-msg__tools'>
                        <button
                          type='button'
                          className='pz-tool'
                          data-done={copiedId === message.id}
                          onClick={() => copyMessage(message)}
                        >
                          <svg width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                            {copiedId === message.id ? (
                              <path d='m5 12 5 5L20 7' />
                            ) : (
                              <>
                                <rect x='9' y='9' width='11' height='11' rx='2.5' />
                                <path d='M5 15V6.5A2.5 2.5 0 0 1 7.5 4H15' />
                              </>
                            )}
                          </svg>
                          {copiedId === message.id ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  </div>
                )
              )}
              <div ref={endRef} />
            </div>
          )}
        </div>

        <div className='pz-dock'>
          <form className='pz-composer' onSubmit={handleSubmitMessage}>
            <textarea
              ref={inputRef}
              rows={1}
              value={chatInput}
              onChange={(event) => setChatInput(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='Ask anything…'
              aria-label='Message'
              className='pz-composer__input'
            />
            <button type='submit' className='pz-send' disabled={!chatInput.trim()} aria-label='Send message'>
              <svg width='20' height='20' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.4' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
                <path d='M12 19V5M5 12l7-7 7 7' />
              </svg>
            </button>
          </form>
          <p className='pz-hint'>
            <kbd>Enter</kbd> to send, <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line
          </p>
        </div>
      </section>
    </main>
  )
}

export default Dashboard