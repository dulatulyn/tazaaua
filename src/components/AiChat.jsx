import { useState, useRef, useEffect, useCallback } from 'react'
import { useT } from '../LangContext'
import './AiChat.css'

const SUGGESTIONS = [
  { icon: '👶', text: 'AQI 145, балаға сыртқа шығуға бола ма?' },
  { icon: '🫁', text: 'PM2.5 деген не? Неге қауіпті?' },
  { icon: '🏙️', text: 'Алматыда ауа неге лас?' },
  { icon: '😷', text: 'Маска тағу қашан қажет?' },
]

function renderMarkdown(text) {
  if (!text) return null
  const lines = text.split('\n')
  const elements = []
  let i = 0

  while (i < lines.length) {
    const line = lines[i].trim()
    if (!line) { i++; continue }

    if (/^\d+[\.\)]\s/.test(line)) {
      const items = []
      while (i < lines.length && /^\d+[\.\)]\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+[\.\)]\s*/, ''))
        i++
      }
      elements.push(
        <ol key={elements.length} className="md-ol">
          {items.map((item, j) => <li key={j}>{inlineMd(item)}</li>)}
        </ol>
      )
      continue
    }

    if (/^[-*•]\s/.test(line)) {
      const items = []
      while (i < lines.length && /^[-*•]\s/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*•]\s*/, ''))
        i++
      }
      elements.push(
        <ul key={elements.length} className="md-ul">
          {items.map((item, j) => <li key={j}>{inlineMd(item)}</li>)}
        </ul>
      )
      continue
    }

    elements.push(<p key={elements.length} className="md-p">{inlineMd(line)}</p>)
    i++
  }

  return elements
}

function inlineMd(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={i} className="md-code">{part.slice(1, -1)}</code>
    }
    return part
  })
}

export default function AiChat({ context }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [streaming, setStreaming] = useState(false)
  const endRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streaming])

  const send = useCallback(async (text) => {
    const userMsg = text || input.trim()
    if (!userMsg || streaming) return
    setInput('')
    setStreaming(true)

    // Add user + empty AI message in one update
    let aiIndex
    setMessages((prev) => {
      aiIndex = prev.length + 1
      return [
        ...prev,
        { role: 'user', text: userMsg },
        { role: 'ai', text: '', loading: true },
      ]
    })

    const controller = new AbortController()
    abortRef.current = controller

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg, context, stream: true }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        setMessages((prev) => prev.map((m, i) =>
          i === aiIndex ? { role: 'ai', text: err.error || 'API қатесі', loading: false } : m
        ))
        setStreaming(false)
        return
      }

      const contentType = res.headers.get('content-type') || ''

      if (contentType.includes('text/event-stream')) {
        const reader = res.body.getReader()
        const decoder = new TextDecoder()
        let buffer = ''
        let fullText = ''

        // Mark as actively streaming (remove loading dots)
        setMessages((prev) => prev.map((m, i) =>
          i === aiIndex ? { ...m, loading: false } : m
        ))

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })

          const lines = buffer.split('\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const payload = line.slice(6).trim()
            if (payload === '[DONE]') break
            try {
              const chunk = JSON.parse(payload)
              const token = chunk.choices?.[0]?.delta?.content
              if (token) {
                fullText += token
                const captured = fullText
                setMessages((prev) => prev.map((m, i) =>
                  i === aiIndex ? { role: 'ai', text: captured, loading: false } : m
                ))
              }
            } catch { /* skip */ }
          }
        }
      } else {
        const data = await res.json()
        setMessages((prev) => prev.map((m, i) =>
          i === aiIndex ? { role: 'ai', text: data.reply || data.error || 'Қате', loading: false } : m
        ))
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setMessages((prev) => prev.map((m, i) =>
          i === aiIndex ? { role: 'ai', text: 'Желіге қосылу мүмкін болмады.', loading: false } : m
        ))
      }
    } finally {
      setStreaming(false)
      abortRef.current = null
    }
  }, [input, streaming, context])

  function handleKey(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  function handleStop() {
    abortRef.current?.abort()
  }

  const isEmpty = messages.length === 0

  return (
    <>
      <button className={`ai-fab ${open ? 'ai-fab--open' : ''}`} onClick={() => setOpen(!open)}>
        <div className="ai-fab-inner">
          {open ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          ) : (
            <>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 014 4v1a1 1 0 001 1h1a4 4 0 010 8h-1a1 1 0 00-1 1v1a4 4 0 01-8 0v-1a1 1 0 00-1-1H6a4 4 0 010-8h1a1 1 0 001-1V6a4 4 0 014-4z"/></svg>
              <span className="ai-fab-label">AI</span>
            </>
          )}
        </div>
      </button>

      {open && (
        <div className="ai-panel">
          <div className="ai-header">
            <div className="ai-header-glow" />
            <div className="ai-header-content">
              <div className="ai-avatar">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 014 4v1a1 1 0 001 1h1a4 4 0 010 8h-1a1 1 0 00-1 1v1a4 4 0 01-8 0v-1a1 1 0 00-1-1H6a4 4 0 010-8h1a1 1 0 001-1V6a4 4 0 014-4z"/></svg>
              </div>
              <div>
                <div className="ai-header-name">TazaAua AI</div>
                <div className="ai-header-status">
                  <span className="ai-status-dot" />
                  DeepSeek V3.1
                </div>
              </div>
            </div>
          </div>

          <div className="ai-messages">
            {isEmpty && (
              <div className="ai-welcome">
                <div className="ai-welcome-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a4 4 0 014 4v1a1 1 0 001 1h1a4 4 0 010 8h-1a1 1 0 00-1 1v1a4 4 0 01-8 0v-1a1 1 0 00-1-1H6a4 4 0 010-8h1a1 1 0 001-1V6a4 4 0 014-4z"/></svg>
                </div>
                <h3>{t('AI кеңесші')}</h3>
                <p>{t('Ауа сапасы, денсаулық ұсыныстары бойынша сұрақ қойыңыз. Картадан нүкте таңдасаңыз, AI сол аймақтың деректерін ескереді.')}</p>
                <div className="ai-suggestions">
                  {SUGGESTIONS.map((s, i) => (
                    <button key={i} className="ai-suggest" onClick={() => send(s.text)}>
                      <span className="ai-suggest-icon">{s.icon}</span>
                      <span>{t(s.text)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => {
              // Don't render empty AI messages that are still loading (show dots instead)
              if (msg.role === 'ai' && msg.loading) {
                return (
                  <div key={i} className="ai-msg ai-msg--ai">
                    <div className="ai-msg-avatar">AI</div>
                    <div className="ai-bubble ai-bubble--typing">
                      <div className="ai-dots"><span /><span /><span /></div>
                    </div>
                  </div>
                )
              }
              // Don't render AI messages with no text (streaming hasn't started yet)
              if (msg.role === 'ai' && !msg.text) return null

              return (
                <div key={i} className={`ai-msg ai-msg--${msg.role}`}>
                  {msg.role === 'ai' && <div className="ai-msg-avatar">AI</div>}
                  <div className="ai-bubble">
                    {msg.role === 'ai' ? renderMarkdown(msg.text) : msg.text}
                  </div>
                </div>
              )
            })}

            <div ref={endRef} />
          </div>

          <div className="ai-input-wrap">
            {context && (
              <div className="ai-context-badge">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg>
                {t('Картадан деректер қосылған')}
              </div>
            )}
            <div className="ai-input-row">
              <input
                className="ai-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder={t('Сұрақ жазыңыз...')}
                disabled={streaming}
              />
              {streaming ? (
                <button className="ai-stop" onClick={handleStop}>
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="3" width="10" height="10" rx="2"/></svg>
                </button>
              ) : (
                <button className="ai-send" onClick={() => send()} disabled={!input.trim()}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4 20-7z"/></svg>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
