import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react'
import { useUI } from '@/context/UIContext'
import { useAuth } from '@/context/AuthContext'
import { CONCIERGE, sendConciergeMessage } from '@/services/chatbotService'
import { readRaw, writeRaw } from '@/services/db'
import { SmartImage } from '@/components/common/SmartImage'
import { formatPKR } from '@/utils/format'
import { cn } from '@/utils/cn'

const STORAGE = 'chat'
const welcome = () => [{ id: 'w', role: 'assistant', text: CONCIERGE.welcome, suggestions: CONCIERGE.suggestions, at: Date.now() }]

/** Renders **bold** and line breaks safely (no HTML injection). */
function RichText({ text }) {
  return text.split('\n').map((line, i) => (
    <span key={i} className="block min-h-[0.5em]">
      {line.split(/(\*\*[^*]+\*\*)/).map((part, j) => (part.startsWith('**') ? <strong key={j}>{part.slice(2, -2)}</strong> : part))}
    </span>
  ))
}

function ConciergeAvatar({ size = 'md' }) {
  return (
    <span className={cn('relative flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-forest-600 to-forest-900 text-gold-300', size === 'sm' ? 'h-7 w-7' : 'h-10 w-10')}>
      <Sparkles className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-5 w-5'} />
    </span>
  )
}

function TypingIndicator() {
  return (
    <div className="flex items-end gap-2" aria-label="Concierge is typing">
      <ConciergeAvatar size="sm" />
      <div className="flex gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 shadow-sm">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="h-2 w-2 rounded-full bg-forest-400" animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }} />
        ))}
      </div>
    </div>
  )
}

export function ChatWidget() {
  const { chatOpen, setChatOpen, chatSeed, clearChatSeed } = useUI()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState(() => readRaw(STORAGE)?.messages || welcome())
  const [memory, setMemory] = useState(() => readRaw(STORAGE)?.memory || {})
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [nudge, setNudge] = useState(false)
  const endRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    writeRaw(STORAGE, { messages: messages.slice(-60), memory })
  }, [messages, memory])
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, typing, chatOpen])
  useEffect(() => {
    if (chatOpen) setTimeout(() => inputRef.current?.focus(), 250)
  }, [chatOpen])
  useEffect(() => {
    const t = setTimeout(() => setNudge(true), 4000)
    return () => clearTimeout(t)
  }, [])

  const send = useCallback(
    async (text) => {
      const clean = text.trim()
      if (!clean || typing) return
      const userMsg = { id: `u${Date.now()}`, role: 'user', text: clean, at: Date.now() }
      const history = [...messages, userMsg]
      setMessages(history)
      setInput('')
      setTyping(true)
      try {
        const reply = await sendConciergeMessage(history, { memory, user })
        if (reply.memory) setMemory((m) => ({ ...m, ...Object.fromEntries(Object.entries(reply.memory).filter(([, v]) => v != null)) }))
        setMessages((m) => [...m, { id: `a${Date.now()}`, role: 'assistant', at: Date.now(), ...reply }])
      } catch {
        setMessages((m) => [...m, { id: `e${Date.now()}`, role: 'assistant', text: 'Sorry, I had trouble answering. Please try again or contact our team.', at: Date.now() }])
      } finally {
        setTyping(false)
      }
    },
    [messages, memory, typing, user],
  )

  // Messages sent from elsewhere on the site (e.g. "Ask the concierge" buttons)
  useEffect(() => {
    if (chatSeed && !typing) {
      clearChatSeed()
      // Consumes a one-off message queued by another component (an external event, not derived state)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      send(chatSeed.message)
    }
  }, [chatSeed, typing, send, clearChatSeed])

  const runAction = (a) => {
    if (a.to) {
      navigate(a.to)
      if (window.innerWidth < 640) setChatOpen(false)
    } else if (a.message) send(a.message)
  }

  const reset = () => {
    setMessages(welcome())
    setMemory({})
  }

  return (
    <>
      <AnimatePresence>
        {!chatOpen && (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="fixed right-4 bottom-4 z-[70] flex items-center gap-3 sm:right-6 sm:bottom-6 print:hidden">
            <AnimatePresence>
              {nudge && (
                <motion.button
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setChatOpen(true)}
                  className="hidden max-w-[220px] rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-left text-sm text-ink-700 shadow-lift sm:block"
                >
                  <span className="font-semibold text-forest-800">Need help planning?</span> Ask me about rooms, prices or Murree 🌲
                </motion.button>
              )}
            </AnimatePresence>
            <button
              onClick={() => setChatOpen(true)}
              aria-label="Open Mountain Concierge chat"
              className="group relative flex h-16 w-16 items-center justify-center rounded-full bg-forest-800 text-gold-300 shadow-lift transition hover:scale-105 hover:bg-forest-700"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-forest-600 opacity-20" />
              <MessageCircle className="h-7 w-7" />
              <span className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full border-2 border-cream bg-emerald-400" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {chatOpen && (
          <motion.section
            role="dialog"
            aria-label="Mountain Concierge chat"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            className="fixed inset-x-0 bottom-0 z-[75] flex h-[92svh] flex-col overflow-hidden rounded-t-3xl border border-sand-200 bg-sand-50 shadow-2xl sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[min(680px,calc(100vh-48px))] sm:w-[410px] sm:rounded-3xl print:hidden"
          >
            <header className="flex items-center gap-3 bg-forest-900 px-4 py-3.5 text-cream">
              <ConciergeAvatar />
              <div className="min-w-0 flex-1">
                <p className="font-serif text-lg leading-tight font-semibold">{CONCIERGE.name}</p>
                <p className="flex items-center gap-1.5 text-xs text-cream/70"><span className="h-2 w-2 rounded-full bg-emerald-400" /> Online · AI assistant (demo)</p>
              </div>
              <button onClick={reset} aria-label="Start a new conversation" title="New conversation" className="rounded-lg p-2 text-cream/70 hover:bg-white/10 hover:text-cream"><RotateCcw className="h-4 w-4" /></button>
              <button onClick={() => setChatOpen(false)} aria-label="Close chat" className="rounded-lg p-2 text-cream/70 hover:bg-white/10 hover:text-cream"><X className="h-5 w-5" /></button>
            </header>

            <div className="scrollbar-thin flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
              {messages.map((m) => (
                <div key={m.id} className={cn('flex flex-col gap-2', m.role === 'user' ? 'items-end' : 'items-start')}>
                  <div className={cn('flex max-w-[88%] items-end gap-2', m.role === 'user' && 'flex-row-reverse')}>
                    {m.role === 'assistant' && <ConciergeAvatar size="sm" />}
                    <div className={cn('rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm', m.role === 'user' ? 'rounded-br-md bg-forest-800 text-cream' : 'rounded-bl-md bg-white text-ink-700')}>
                      <RichText text={m.text} />
                    </div>
                  </div>
                  {m.rooms?.length > 0 && (
                    <div className="ml-9 grid w-[calc(100%-2.25rem)] gap-2">
                      {m.rooms.map((r) => (
                        <Link key={r.id} to={`/rooms/${r.slug}`} className="flex items-center gap-3 rounded-xl border border-sand-200 bg-white p-2 transition hover:border-forest-300">
                          <SmartImage src={r.images[0]} alt={r.name} className="h-14 w-16 shrink-0 rounded-lg" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink-800">{r.name}</span>
                            <span className="block text-xs text-ink-400">Up to {r.capacity.maxGuests} guests · {formatPKR(r.price)}/night</span>
                          </span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-300" />
                        </Link>
                      ))}
                    </div>
                  )}
                  {m.actions?.length > 0 && (
                    <div className="ml-9 flex flex-wrap gap-2">
                      {m.actions.map((a) => (
                        <button key={a.label} onClick={() => runAction(a)} className="rounded-full bg-gold-400 px-3.5 py-1.5 text-xs font-bold text-forest-950 shadow-sm transition hover:bg-gold-300">
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                  {m.suggestions?.length > 0 && m.id === messages.at(-1).id && (
                    <div className="ml-9 flex flex-wrap gap-2">
                      {m.suggestions.map((s) => (
                        <button key={s} onClick={() => send(s)} className="rounded-full border border-forest-200 bg-white px-3 py-1.5 text-xs font-medium text-forest-800 transition hover:border-forest-500 hover:bg-forest-50">
                          {s}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {typing && <TypingIndicator />}
              <div ref={endRef} />
            </div>

            <div className="border-t border-sand-200 bg-white p-3">
              <div className="scrollbar-thin mb-2 flex gap-1.5 overflow-x-auto pb-1">
                {[['Book a room', 'I want to book a room.'], ['Prices', 'What are your prices?'], ['Things to do', 'What can I explore in Murree?'], ['Contact', 'How can I contact you?']].map(([label, msg]) => (
                  <button key={label} onClick={() => send(msg)} disabled={typing} className="shrink-0 rounded-lg bg-sand-100 px-2.5 py-1 text-[11px] font-semibold text-ink-600 transition hover:bg-sand-200 disabled:opacity-50">
                    {label}
                  </button>
                ))}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  send(input)
                }}
                className="flex items-center gap-2"
              >
                <label htmlFor="chat-input" className="sr-only">Message the concierge</label>
                <input
                  ref={inputRef}
                  id="chat-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about rooms, prices, Murree…"
                  maxLength={300}
                  autoComplete="off"
                  className="h-11 flex-1 rounded-xl border border-sand-200 bg-sand-50 px-3.5 text-sm focus:border-forest-500 focus:bg-white focus:outline-none"
                />
                <button type="submit" disabled={!input.trim() || typing} aria-label="Send message" className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-800 text-cream transition hover:bg-forest-700 disabled:opacity-40">
                  <Send className="h-4 w-4" />
                </button>
              </form>
              <p className="mt-2 text-center text-[10px] text-ink-300">Simulated AI concierge · answers use this site’s demo data</p>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
