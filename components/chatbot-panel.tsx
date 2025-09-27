"use client"

import { useEffect, useMemo, useRef, useState } from "react"

type Role = "user" | "assistant" | "system"
type Message = { role: Role; content: string; id: string }

type DetailLevel = "standard" | "detailed" | "expert"
type ContextMode = "evidence" | "motivational" | "quick-tips"

export default function ChatbotPanel({ darkMode }: { darkMode: boolean }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m0",
      role: "assistant",
      content:
        "Hi, I’m your Synapse wellness assistant. How can I help today? You can ask about stress, sleep, mood, habits, or nutrition.",
    },
  ])
  const [input, setInput] = useState("")
  const [isSending, setIsSending] = useState(false)
  const [detailLevel, setDetailLevel] = useState<DetailLevel>("detailed")
  const [contextMode, setContextMode] = useState<ContextMode>("evidence")

  const scrollRef = useRef<HTMLDivElement | null>(null)

  const quickSuggestions = useMemo(
    () => [
      "Create a 7‑day plan to improve sleep",
      "How do I manage stress during work deadlines?",
      "Give me a 10‑minute breathing routine",
      "Healthy snack ideas to reduce afternoon crashes",
      "Help me build a morning routine for focus",
    ],
    [],
  )

  useEffect(() => {
    // Auto scroll to bottom whenever messages change
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  async function sendMessage(text?: string) {
    const content = (text ?? input).trim()
    if (!content || isSending) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content,
    }
    setMessages((prev) => [...prev, userMsg])
    setInput("")
    setIsSending(true)

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(({ role, content }) => ({
            role,
            content,
          })),
          detailLevel,
          contextMode,
        }),
      })

      if (!res.ok) {
        const errText = await res.text()
        throw new Error(errText || "Request failed")
      }

      const data = (await res.json()) as { reply: string }
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.reply || "I wasn’t able to generate a response.",
      }
      setMessages((prev) => [...prev, assistantMsg])
    } catch (error: any) {
      const assistantMsg: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          "I had trouble replying just now. Please try again in a moment. If this persists, we can switch to a shorter prompt or a different topic.",
      }
      setMessages((prev) => [...prev, assistantMsg])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className={`flex h-full flex-col rounded-2xl ${darkMode ? "bg-[#1e1e1e]" : "bg-white"} shadow-md`}>
      {/* Header with controls */}
      <div
        className={`flex items-center justify-between px-4 py-3 border-b ${
          darkMode ? "border-gray-800" : "border-gray-200"
        }`}
      >
        <div>
          <h3 className="text-lg font-semibold">Synapse Chatbot</h3>
          <p className={`${darkMode ? "text-gray-400" : "text-gray-500"} text-sm`}>
            Ask about stress, sleep, mood, routines, nutrition, or workouts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm">
            <span className={`${darkMode ? "text-gray-300" : "text-gray-700"} mr-2`}>Detail</span>
            <select
              value={detailLevel}
              onChange={(e) => setDetailLevel(e.target.value as DetailLevel)}
              className={`rounded-md border px-2 py-1 text-sm ${
                darkMode ? "bg-[#121212] border-gray-800 text-gray-200" : "bg-white border-gray-200 text-gray-800"
              }`}
            >
              <option value="standard">Standard</option>
              <option value="detailed">Detailed</option>
              <option value="expert">Expert</option>
            </select>
          </label>
          <label className="text-sm">
            <span className={`${darkMode ? "text-gray-300" : "text-gray-700"} mr-2`}>Tone</span>
            <select
              value={contextMode}
              onChange={(e) => setContextMode(e.target.value as ContextMode)}
              className={`rounded-md border px-2 py-1 text-sm ${
                darkMode ? "bg-[#121212] border-gray-800 text-gray-200" : "bg-white border-gray-200 text-gray-800"
              }`}
            >
              <option value="evidence">Evidence‑based</option>
              <option value="motivational">Motivational</option>
              <option value="quick-tips">Quick tips</option>
            </select>
          </label>
        </div>
      </div>

      {/* Suggested prompts */}
      <div className={`flex flex-wrap gap-2 px-4 py-3 border-b ${darkMode ? "border-gray-800" : "border-gray-200"}`}>
        {quickSuggestions.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            className={`rounded-full px-3 py-1 text-sm transition ${
              darkMode ? "bg-gray-800 text-gray-200 hover:bg-gray-700" : "bg-gray-100 text-gray-800 hover:bg-gray-200"
            }`}
          >
            {q}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className="mb-4">
            <div
              className={`text-xs mb-1 ${
                m.role === "assistant"
                  ? darkMode
                    ? "text-blue-300"
                    : "text-blue-700"
                  : darkMode
                    ? "text-gray-400"
                    : "text-gray-500"
              }`}
            >
              {m.role === "assistant" ? "Synapse" : "You"}
            </div>
            <div
              className={`whitespace-pre-wrap rounded-lg px-3 py-2 leading-6 ${
                m.role === "assistant"
                  ? darkMode
                    ? "bg-[#111827] text-gray-100"
                    : "bg-blue-50 text-gray-900"
                  : darkMode
                    ? "bg-gray-800 text-gray-100"
                    : "bg-gray-100 text-gray-900"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {isSending && (
          <div className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-600"}`}>Synapse is typing…</div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void sendMessage()
        }}
        className={`flex items-end gap-2 px-4 py-3 border-t ${darkMode ? "border-gray-800" : "border-gray-200"}`}
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your wellness question..."
          className={`min-h-[44px] max-h-40 flex-1 resize-y rounded-lg px-3 py-2 outline-none ${
            darkMode
              ? "bg-[#121212] text-gray-100 placeholder:text-gray-500 border border-gray-800"
              : "bg-white text-gray-900 placeholder:text-gray-500 border border-gray-200"
          }`}
        />
        <button
          type="submit"
          disabled={isSending || input.trim().length === 0}
          className={`rounded-lg px-4 py-2 font-semibold transition ${
            isSending || input.trim().length === 0
              ? darkMode
                ? "bg-gray-800 text-gray-500"
                : "bg-gray-200 text-gray-500"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {isSending ? "Sending…" : "Send"}
        </button>
      </form>
    </div>
  )
}
