import { useEffect, useRef, useState } from 'react'
import { api } from '../api.js'

const SUGGESTIONS = ['When should I plant?', 'What yield can I expect?', 'What are my main risks?',
  'How much fertiliser should I use?', 'What does the weather look like?', 'Is my soil suitable?']

export default function Advisor({ farmId }) {
  const [messages, setMessages] = useState([])
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const endRef = useRef(null)

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }) }, [messages])

  const ask = async (q) => {
    const text = q.trim()
    if (text.length < 2 || busy) return
    setMessages((m) => [...m, { role: 'user', text }])
    setQuestion('')
    setBusy(true)
    try {
      const res = await api.ask(farmId, text)
      setMessages((m) => [...m, { role: 'advisor', text: res.answer, sources: res.sources }])
    } catch (e) {
      setMessages((m) => [...m, { role: 'advisor', text: e.message, error: true }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex flex-col">
      <div className="max-h-96 min-h-32 space-y-3 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <p className="text-sm text-stone-500">Ask about this farm. Answers are built from your farm data and the data sources below.</p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'user' ? 'flex justify-end' : ''}>
            <div className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${m.role === 'user'
              ? 'bg-leaf-600 text-white'
              : m.error ? 'bg-red-50 text-red-800' : 'bg-leaf-50 text-stone-800'}`}>
              {m.text}
              {m.sources?.length > 0 && (
                <p className="mt-1 text-xs text-stone-500">Based on: {m.sources.join(', ')}</p>
              )}
            </div>
          </div>
        ))}
        {busy && <p className="text-sm text-stone-500">Thinking…</p>}
        <div ref={endRef} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" onClick={() => ask(s)} disabled={busy}
            className="rounded-full border border-leaf-200 bg-white px-3 py-1 text-xs text-leaf-700 hover:bg-leaf-50">
            {s}
          </button>
        ))}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); ask(question) }}>
        <input className="input" value={question} onChange={(e) => setQuestion(e.target.value)}
          placeholder="Type a question…" maxLength={1000} aria-label="Question for the advisor" />
        <button className="btn-primary" disabled={busy || question.trim().length < 2}>Ask</button>
      </form>
    </div>
  )
}
