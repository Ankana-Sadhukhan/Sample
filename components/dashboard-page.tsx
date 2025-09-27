"use client"

import React, { useState, useEffect } from "react"
// NOTE: I've added Award, TrendingUp, Clock for the new features
import { Home, MessageCircle, BookOpen, Heart, Gamepad2, Headphones, AlertTriangle, Phone, X, Award, TrendingUp, Clock } from "lucide-react" 
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts"
// NOTE: Assuming these components are available in your project setup (like shadcn/ui)
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
// NOTE: These are relative imports for components I cannot provide, you must have them defined:
import RewardsSectionEnhanced from "./rewards-section-enhanced"
import RelaxationSection from "./relaxation-section"

// =======================================================
// MOCK DATA AND USER CONTEXT
// =======================================================

const USER_NAME = "User" // User context for personalization

const data = [
  { day: "Mon", stress: 40 },
  { day: "Tue", stress: 55 },
  { day: "Wed", stress: 30 },
  { day: "Thu", stress: 70 },
  { day: "Fri", stress: 60 },
  { day: "Sat", stress: 45 },
  { day: "Sun", stress: 50 },
]

const sleepData = [
  { day: "Mon", hours: 7.2 },
  { day: "Tue", hours: 6.5 },
  { day: "Wed", hours: 8.0 },
  { day: "Thu", hours: 7.8 },
  { day: "Fri", hours: 6.9 },
  { day: "Sat", hours: 8.4 },
  { day: "Sun", hours: 7.6 },
]

type JournalEntry = {
  id: string
  date: string
  mood: number
  text: string
  tags: string[]
}

type ChatMessage = { role: "user" | "assistant"; content: string }

// =======================================================
// SHARED COMPONENTS (CardShell, SOS Button, SOS Popup)
// =======================================================

function CardShell({
  children,
  darkMode,
  title,
  subtitle,
  icon // Added icon prop
}: {
  children: React.ReactNode
  darkMode: boolean
  title: string
  subtitle?: string
  icon?: React.ReactNode 
}) {
  return (
    <section
      className={`p-4 rounded-xl shadow-md ${darkMode ? "bg-[#1e1e1e] border border-[#2a2a2a]" : "bg-white"}`}
      aria-label={title}
    >
      <header className="mb-3 flex items-center gap-2"> {/* Adjusted header for icon */}
        {icon}
        <h3 className="text-lg font-semibold text-pretty">{title}</h3>
        {subtitle ? <p className="text-sm opacity-70 ml-auto">{subtitle}</p> : null}
      </header>
      {children}
    </section>
  )
}

const contacts = [
  { name: "Parent / Guardian", type: "Family", number: "tel:+15551230000" },
  { name: "Close Friend", type: "Friend", number: "tel:+15551230001" },
  { name: "Psychologist / Crisis Line", type: "Professional", number: "tel:+15559990000" },
]

function SOSPopup({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-xl bg-white dark:bg-[#1e1e1e] p-6 shadow-2xl border border-red-500">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-2xl font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
            <AlertTriangle className="size-6" /> Emergency Support
          </h3>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close">
            <X className="size-5" />
          </Button>
        </div>
        <p className="mb-6 text-sm text-gray-700 dark:text-gray-300">
          If you are in immediate danger, call your local emergency services. Otherwise, reach out to a trusted contact.
        </p>

        <ul className="space-y-3">
          {contacts.map((contact, index) => (
            <li
              key={index}
              className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-[#171717] transition hover:shadow-md"
            >
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{contact.name}</p> 
                <p className="text-xs opacity-70 text-gray-600 dark:text-gray-400">{contact.type}</p>
              </div>
              <a href={contact.number} className="focus:outline-none" onClick={onClose}>
                <Button className="bg-red-600 hover:bg-red-700 dark:bg-red-700 dark:hover:bg-red-800 transition">
                  <Phone className="size-4 mr-2" /> Call Now
                </Button>
              </a>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-xs text-center opacity-50">
          Note: This feature uses standard phone links. Actual calling depends on your device.
        </p>
      </div>
    </div>
  )
}

function SOSButton({ darkMode }: { darkMode: boolean }) {
  const [isOpen, setIsOpen] = useState(false)

  const pulseClass = "animate-pulse duration-1000" 
  
  const buttonClasses = `
    fixed bottom-6 right-6 z-40 
    size-14 rounded-full shadow-2xl 
    flex items-center justify-center 
    text-white font-bold text-lg 
    bg-red-600 hover:bg-red-700 active:bg-red-800 transition-all
    ${darkMode ? "ring-4 ring-red-900" : "ring-4 ring-red-300"}
    focus:outline-none focus:ring-8 focus:ring-red-400 focus:ring-opacity-50
  `

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className={`${buttonClasses} ${!isOpen ? pulseClass : ''}`}
        aria-label="Emergency SOS Button"
      >
        <AlertTriangle className="size-7" />
      </button>

      {isOpen && <SOSPopup onClose={() => setIsOpen(false)} />}
    </>
  )
}

// =======================================================
// INNOVATIVE COMPONENTS
// =======================================================

function StreaksCard({ darkMode }: { darkMode: boolean }) {
  const currentStreak = 5 // Mock data
  const longestStreak = 12 // Mock data
  const nextMilestone = 7 // Mock data

  return (
    <CardShell darkMode={darkMode} title="Streak Tracker" subtitle="Habit Consistency" icon={<Award className="size-5 text-yellow-500" />}>
      <div className="flex justify-between items-end">
        <div className="space-y-1">
          <p className="text-4xl font-extrabold text-blue-500">{currentStreak}</p>
          <p className="text-sm opacity-80">Day Streak! 🔥</p>
        </div>
        <div className="text-right space-y-1">
          <p className="text-xs opacity-70">Longest: {longestStreak} days</p>
          <p className="text-sm font-medium">Next Milestone: **{nextMilestone} days**</p>
        </div>
      </div>
      <Progress value={(currentStreak / nextMilestone) * 100} className="mt-3 h-2" aria-label="Progress to next milestone"/>
    </CardShell>
  )
}

function MoodPredictionCard({ darkMode }: { darkMode: boolean }) {
  // Mock logic: If stress was high yesterday, mood prediction is cautious
  const prediction = data[data.length - 1].stress > 65 ? "Requires Attention" : "Positive Outlook"
  const color = prediction === "Positive Outlook" ? "text-green-500" : "text-orange-500"
  const recommendation = prediction === "Positive Outlook" 
    ? "Maintain routine. Try a 15-min walk today." 
    : "Prioritize sleep and a 4-4-6 breathing session."

  return (
    <CardShell darkMode={darkMode} title="Mood Prediction (AI)" subtitle="Based on recent metrics" icon={<TrendingUp className="size-5 text-purple-400"/>}>
      <div className="space-y-3">
        <p className={`text-2xl font-bold ${color}`}>{prediction}</p>
        <p className="text-sm opacity-90">{recommendation}</p>
        <p className="text-xs opacity-50">Model confidence: 88%</p>
      </div>
    </CardShell>
  )
}

function FocusTimerCard({ darkMode }: { darkMode: boolean }) {
  const [minutes, setMinutes] = useState(25)
  const [seconds, setSeconds] = useState(0)
  const [isActive, setIsActive] = useState(false)
  const [mode, setMode] = useState<'focus' | 'break'>('focus')

  // Simple Pomodoro timer logic
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    if (isActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds(seconds => seconds - 1)
        } else if (minutes > 0) {
          setMinutes(minutes => minutes - 1)
          setSeconds(59)
        } else {
          // Timer finished
          clearInterval(interval!)
          setIsActive(false)
          if (mode === 'focus') {
            alert("Focus time complete! Take a break.")
            setMode('break')
            setMinutes(5)
            setSeconds(0)
          } else {
            alert("Break complete! Ready for next focus session.")
            setMode('focus')
            setMinutes(25)
            setSeconds(0)
          }
        }
      }, 1000)
    }
    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, minutes, seconds, mode])

  const toggle = () => setIsActive(!isActive)
  const reset = () => {
    setIsActive(false)
    setMode('focus')
    setMinutes(25)
    setSeconds(0)
  }

  const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  const modeColor = mode === 'focus' ? 'text-red-500' : 'text-green-500'

  return (
    <CardShell darkMode={darkMode} title="Focus Timer" subtitle="Boost productivity with Pomodoro" icon={<Clock className="size-5 text-blue-500"/>}>
      <div className="flex flex-col items-center space-y-4">
        <p className={`text-5xl font-extrabold ${modeColor}`}>{timeString}</p>
        <div className="flex gap-2 text-sm font-medium">
          <span className={`px-3 py-1 rounded-full ${mode === 'focus' ? 'bg-red-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Focus Mode ({mode === 'focus' ? '25' : '0'}m)</span>
          <span className={`px-3 py-1 rounded-full ${mode === 'break' ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}>Break ({mode === 'break' ? '5' : '0'}m)</span>
        </div>
        <div className="flex gap-4">
          <Button onClick={toggle} className="w-24">
            {isActive ? 'Pause' : 'Start'}
          </Button>
          <Button variant="secondary" onClick={reset} disabled={isActive}>
            Reset
          </Button>
        </div>
      </div>
    </CardShell>
  )
}

// =======================================================
// CHATBOT SECTION
// (Included from your provided code)
// =======================================================

function ChatbotPanel({ darkMode }: { darkMode: boolean }) {
  const [messages, setMessages] = React.useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, I’m Synapse. I can help with stress management, sleep, habits, and self-care. How can I support you today?",
    },
  ])
  const [input, setInput] = React.useState("")
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [detailLevel, setDetailLevel] = React.useState<"standard" | "detailed" | "expert">("detailed")
  const [contextMode, setContextMode] = React.useState<"evidence" | "motivational" | "quick-tips">("evidence")

  // Mock function for chatbot response
  async function sendPrompt(text: string) {
    if (!text.trim()) return
    setError(null)
    setLoading(true)
    const next = [...messages, { role: "user", content: text }]
    setMessages(next)
    setInput("")
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1500)); 

    const reply = `I'm still under development! Your prompt was: "${text}". I see you are looking for advice with a **${detailLevel}** level of detail and a **${contextMode}** tone. I recommend taking a moment to breathe.`
    
    setMessages((prev) => [...prev, { role: "assistant", content: reply }])
    setLoading(false)
  }

  const suggestions = [
    "Give me a 5‑minute breathing routine",
    "Help me wind down for better sleep",
    "Suggest 3 habits to reduce stress",
    "Create a gentle morning routine",
  ]

  return (
    <CardShell darkMode={darkMode} title="Chatbot" subtitle="Your wellness assistant" icon={<MessageCircle className="size-5 text-blue-400" />}>
      <div className="flex flex-col gap-4">
        <div
          role="log"
          aria-live="polite"
          className={`h-[360px] overflow-auto rounded-md p-3 ${darkMode ? "bg-[#171717] border border-[#2a2a2a]" : "bg-gray-50"}`}
        >
          <ul className="space-y-3">
            {messages.map((m, idx) => (
              <li key={idx} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-lg px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-blue-600 text-white"
                      : darkMode
                        ? "bg-[#111111] border border-[#2a2a2a]"
                        : "bg-white"
                  }`}
                >
                  {m.content}
                </div>
              </li>
            ))}
            {loading ? <li className="text-xs opacity-70">{"Assistant is typing..."}</li> : null}
          </ul>
        </div>

        {error ? <div className={`text-sm ${darkMode ? "text-red-400" : "text-red-600"}`}>{error}</div> : null}

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-sm flex items-center gap-2">
            <span className={darkMode ? "text-gray-300" : "text-gray-700"}>Detail</span>
            <select
              value={detailLevel}
              onChange={(e) => setDetailLevel(e.target.value as "standard" | "detailed" | "expert")}
              className={`rounded-md border px-2 py-1 text-sm ${
                darkMode ? "bg-[#121212] border-gray-800 text-gray-200" : "bg-white border-gray-200 text-gray-800"
              }`}
              aria-label="Detail level"
            >
              <option value="standard">Standard</option>
              <option value="detailed">Detailed</option>
              <option value="expert">Expert</option>
            </select>
          </label>

          <label className="text-sm flex items-center gap-2">
            <span className={darkMode ? "text-gray-300" : "text-gray-700"}>Tone</span>
            <select
              value={contextMode}
              onChange={(e) => setContextMode(e.target.value as "evidence" | "motivational" | "quick-tips")}
              className={`rounded-md border px-2 py-1 text-sm ${
                darkMode ? "bg-[#121212] border-gray-800 text-gray-200" : "bg-white border-gray-200 text-gray-800"
              }`}
              aria-label="Tone"
            >
              <option value="evidence">Evidence‑based</option>
              <option value="motivational">Motivational</option>
              <option value="quick-tips">Quick tips</option>
            </select>
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              className={`text-xs rounded-full px-3 py-1 border transition ${
                darkMode ? "border-[#2a2a2a] hover:bg-[#1d1d1d]" : "border-gray-300 hover:bg-gray-100"
              }`}
              onClick={() => sendPrompt(s)}
              aria-label={`Suggestion: ${s}`}
            >
              {s}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            sendPrompt(input)
          }}
          className="flex items-center gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about stress, sleep, habits..."
            aria-label="Message Synapse"
            disabled={loading}
          />
          <Button type="submit" disabled={loading || !input.trim()}>
            {loading ? "Sending..." : "Send"}
          </Button>
        </form>

        <p className="text-xs opacity-60">{"Advice is informational and not a substitute for professional care."}</p>
      </div>
    </CardShell>
  )
}

// =======================================================
// WELLNESS STATS AND CHARTS
// (Included from your provided code)
// =======================================================

function QuickStats({
  darkMode,
  mood = 7.8,
  energy = 72,
  steps = 8540,
  sleepLastNight = 7.4,
}: {
  darkMode: boolean
  mood?: number
  energy?: number
  steps?: number
  sleepLastNight?: number
}) {
  const tile = (label: string, value: string) => (
    <div className={`rounded-lg p-3 ${darkMode ? "bg-[#171717] border border-[#2a2a2a]" : "bg-gray-50"}`}>
      <p className="text-xs opacity-70">{label}</p>
      <p className="text-xl font-bold">{value}</p>
    </div>
  )

  return (
    <CardShell darkMode={darkMode} title="Quick Stats" subtitle="Today at a glance" icon={<Heart className="size-5 text-red-500" />}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {tile("Mood", `${mood.toFixed(1)}/10`)}
        {tile("Energy", `${energy}%`)}
        {tile("Steps", steps.toLocaleString())}
        {tile("Sleep (last night)", `${sleepLastNight}h`)}
      </div>
    </CardShell>
  )
}

function HydrationCard({
  darkMode,
  hydration,
  setHydration,
  target = 8,
}: {
  darkMode: boolean
  hydration: number
  setHydration: (n: number) => void
  target?: number
}) {
  const pct = Math.min(100, Math.round((hydration / target) * 100))
  return (
    <CardShell darkMode={darkMode} title="Hydration" subtitle={`Target ${target} cups`}>
      <div className="flex items-center justify-between gap-4">
        <div className="min-w-24">
          <p className="text-3xl font-bold text-blue-500">{hydration}</p>
          <p className="text-xs opacity-70">cups</p>
        </div>
        <div className="flex-1 space-y-2">
          <Progress value={pct} aria-label="Hydration progress" />
          <p className="text-xs opacity-70">{pct}% of daily target</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            onClick={() => setHydration(Math.max(0, hydration - 1))}
            aria-label="Remove one cup"
          >
            −
          </Button>
          <Button onClick={() => setHydration(Math.min(target * 2, hydration + 1))} aria-label="Add one cup">
            +
          </Button>
        </div>
      </div>
    </CardShell>
  )
}

function HabitsCard({
  darkMode,
  habits,
  setHabits,
}: {
  darkMode: boolean
  habits: Record<string, boolean>
  setHabits: (next: Record<string, boolean>) => void
}) {
  const items = [
    { key: "meditate", label: "Meditate 5 min" },
    { key: "walk", label: "Walk 20 min" },
    { key: "journal", label: "Journal entry" },
  ]
  const completed = items.reduce((acc, it) => acc + (habits[it.key] ? 1 : 0), 0)
  const pct = Math.round((completed / items.length) * 100)

  return (
    <CardShell darkMode={darkMode} title="Daily Habits" subtitle={`${completed}/${items.length} complete`}>
      <div className="space-y-3">
        {items.map((it) => (
          <label key={it.key} className="flex items-center gap-3">
            <Checkbox
              checked={!!habits[it.key]}
              onCheckedChange={(val) => setHabits({ ...habits, [it.key]: Boolean(val) })}
              aria-label={it.label}
            />
            <span>{it.label}</span>
          </label>
        ))}
        <div className="pt-2 space-y-1">
          <Progress value={pct} aria-label="Habits progress" />
          <p className="text-xs opacity-70">{pct}% completed</p>
        </div>
      </div>
    </CardShell>
  )
}

function SleepChart({ darkMode }: { darkMode: boolean }) {
  return (
    <CardShell darkMode={darkMode} title="Sleep (last 7 days)" subtitle="Goal 7.5h">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sleepData}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#333" : "#ccc"} />
            <XAxis dataKey="day" stroke={darkMode ? "#ddd" : "#333"} />
            <YAxis stroke={darkMode ? "#ddd" : "#333"} domain={[5, 9]} />
            <Tooltip />
            <ReferenceLine y={7.5} stroke="#60a5fa" strokeDasharray="4 4" />
            <Line
              type="monotone"
              dataKey="hours"
              stroke="#22c55e"
              strokeWidth={3}
              dot={{ r: 4, fill: "#22c55e" }}
              name="Hours"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </CardShell>
  )
}

function StressChart({ darkMode, data }: { darkMode: boolean; data: { day: string; stress: number }[] }) {
  return (
    <CardShell darkMode={darkMode} title="Stress Trend" subtitle="Lower is better">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#333" : "#ccc"} />
            <XAxis dataKey="day" stroke={darkMode ? "#ddd" : "#333"} />
            <YAxis stroke={darkMode ? "#ddd" : "#333"} />
            <Tooltip />
            <Line
              type="monotone"
              dataKey="stress"
              stroke="#6366f1"
              strokeWidth={3}
              dot={{ r: 4, fill: "#6366f1" }}
              name="Stress"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </CardShell>
  )
}

function BreathingCard({ darkMode }: { darkMode: boolean }) {
  const [running, setRunning] = useState(false)
  const [phaseIndex, setPhaseIndex] = useState(0)
  const phases = [
    { label: "Inhale", seconds: 4 },
    { label: "Hold", seconds: 4 },
    { label: "Exhale", seconds: 6 },
  ]

  React.useEffect(() => {
    if (!running) return
    let cancelled = false
    let timeout: ReturnType<typeof setTimeout> | null = null

    const tick = (idx: number) => {
      if (cancelled) return
      const duration = phases[idx].seconds * 1000
      timeout = setTimeout(() => {
        setPhaseIndex((prev) => (prev + 1) % phases.length)
        tick((idx + 1) % phases.length)
      }, duration)
    }

    tick(phaseIndex)
    return () => {
      cancelled = true
      if (timeout) clearTimeout(timeout)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  const phase = phases[phaseIndex].label
  return (
    <CardShell darkMode={darkMode} title="Breathing Exercise" subtitle="4-4-6 cycle">
      <div className="flex items-center gap-6">
        <div
          aria-hidden="true"
          className={`size-24 rounded-full transition-all duration-[3500ms] ${
            darkMode ? "bg-blue-900" : "bg-blue-100"
          } ${running && phase === "Inhale" ? "scale-110" : ""} ${running && phase === "Exhale" ? "scale-90" : ""}`}
        />
        <div className="space-y-2">
          <p className="text-2xl font-bold" aria-live="polite">
            {running ? phase : "Paused"}
          </p>
          <p className="text-sm opacity-70">
            {running
              ? phase === "Inhale"
                ? "Breathe in slowly"
                : phase === "Hold"
                  ? "Hold gently"
                  : "Exhale fully"
              : "Press Start to begin a calming cycle"}
          </p>
          <div className="flex gap-2 pt-1">
            <Button onClick={() => setRunning(true)} disabled={running} aria-label="Start breathing">
              Start
            </Button>
            <Button variant="secondary" onClick={() => setRunning(false)} aria-label="Pause breathing">
              Pause
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setRunning(false)
                setPhaseIndex(0)
              }}
              aria-label="Reset breathing"
            >
              Reset
            </Button>
          </div>
        </div>
      </div>
    </CardShell>
  )
}

// =======================================================
// MOOD JOURNAL SECTION
// (Included from your provided code)
// =======================================================

function MoodJournalSection({
  darkMode,
  entries,
  onAdd,
  onDelete,
}: {
  darkMode: boolean
  entries: JournalEntry[]
  onAdd: (e: JournalEntry) => void
  onDelete: (id: string) => void
}) {
  const [moodDraft, setMoodDraft] = React.useState(7)
  const [textDraft, setTextDraft] = React.useState("")
  const [tagsDraft, setTagsDraft] = React.useState<Record<string, boolean>>({
    Grateful: false,
    Work: false,
    Family: false,
    Exercise: false,
    Anxious: false,
    Calm: false,
  })

  const [minMood, setMinMood] = React.useState(1)
  const [tagFilter, setTagFilter] = React.useState<string>("All")

  const selectedTags = Object.entries(tagsDraft)
    .filter(([, v]) => v)
    .map(([k]) => k)

  const saveDisabled = !(moodDraft >= 1 && moodDraft <= 10) || textDraft.trim().length === 0

  const filtered = entries.filter((e) => {
    const moodOk = e.mood >= minMood
    const tagOk = tagFilter === "All" ? true : e.tags.includes(tagFilter)
    return moodOk && tagOk
  })

  const chartData = entries
    .slice()
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .map((e) => ({
      day: new Date(e.date).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      mood: e.mood,
    }))

  const avgMood = entries.length > 0 ? (entries.reduce((acc, e) => acc + e.mood, 0) / entries.length).toFixed(1) : "—"

  return (
    <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5">
        <CardShell darkMode={darkMode} title="New Entry" subtitle="Record how you feel" icon={<BookOpen className="size-5 text-yellow-500" />}>
          <div className="space-y-4">
            <div>
              <label className="text-sm opacity-80">Mood (1-10)</label>
              <div className="mt-2 flex items-center gap-3">
                <Input
                  type="number"
                  min={1}
                  max={10}
                  value={moodDraft}
                  onChange={(e) => setMoodDraft(Number(e.target.value))}
                  aria-label="Mood rating from 1 to 10"
                  className="max-w-24"
                />
                <span className="text-sm opacity-70">1 = low, 10 = great</span>
              </div>
            </div>

            <div>
              <label className="text-sm opacity-80">Journal</label>
              <Textarea
                value={textDraft}
                onChange={(e) => setTextDraft(e.target.value)}
                rows={6}
                placeholder="What's on your mind?"
                aria-label="Journal entry text"
                className="mt-2"
              />
              <p className="mt-1 text-xs opacity-70">{textDraft.trim().length} characters</p>
            </div>

            <div>
              <p className="text-sm opacity-80 mb-2">Tags</p>
              <div className="grid grid-cols-2 gap-2">
                {Object.keys(tagsDraft).map((tag) => (
                  <label key={tag} className="flex items-center gap-2">
                    <Checkbox
                      checked={tagsDraft[tag]}
                      onCheckedChange={(v) => setTagsDraft((p) => ({ ...p, [tag]: Boolean(v) }))}
                      aria-label={`Tag ${tag}`}
                    />
                    <span className="text-sm">{tag}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-70">Average mood: {avgMood}</p>
              </div>
              <Button
                disabled={saveDisabled}
                onClick={() => {
                  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`
                  onAdd({
                    id,
                    date: new Date().toISOString(),
                    mood: Math.max(1, Math.min(10, moodDraft)),
                    text: textDraft.trim(),
                    tags: selectedTags,
                  })
                  setMoodDraft(7)
                  setTextDraft("")
                  setTagsDraft({
                    Grateful: false,
                    Work: false,
                    Family: false,
                    Exercise: false,
                    Anxious: false,
                    Calm: false,
                  })
                }}
                aria-label="Save journal entry"
              >
                Save Entry
              </Button>
            </div>
          </div>
        </CardShell>
      </div>

      <div className="lg:col-span-7">
        <CardShell darkMode={darkMode} title="Mood Trend" subtitle="Recent entries">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? "#333" : "#ccc"} />
                <XAxis dataKey="day" stroke={darkMode ? "#ddd" : "#333"} />
                <YAxis stroke={darkMode ? "#ddd" : "#333"} domain={[1, 10]} />
                <Tooltip />
                <Line type="monotone" dataKey="mood" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4, fill: "#f59e0b" }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardShell>
      </div>

      <div className="lg:col-span-12">
        <CardShell darkMode={darkMode} title="Entries" subtitle="Filter and review">
          <div className="flex flex-col md:flex-row md:items-end gap-3 mb-4">
            <div>
              <label className="text-sm opacity-80">Min mood</label>
              <Input
                type="number"
                min={1}
                max={10}
                value={minMood}
                onChange={(e) => setMinMood(Number(e.target.value))}
                aria-label="Minimum mood filter"
                className="mt-1 max-w-24"
              />
            </div>
            <div>
              <label className="text-sm opacity-80">Tag</label>
              <select
                aria-label="Filter by tag"
                className={`mt-1 block rounded-md border px-3 py-2 ${
                  darkMode ? "bg-[#171717] border-[#2a2a2a]" : "bg-white"
                }`}
                value={tagFilter}
                onChange={(e) => setTagFilter(e.target.value)}
              >
                {["All", "Grateful", "Work", "Family", "Exercise", "Anxious", "Calm"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="text-sm opacity-70">No entries yet. Add your first one above!</p>
          ) : (
            <ul className="space-y-3">
              {filtered
                .slice()
                .reverse()
                .map((e) => (
                  <li
                    key={e.id}
                    className={`p-3 rounded-lg flex items-start justify-between gap-4 ${
                      darkMode ? "bg-[#171717] border border-[#2a2a2a]" : "bg-gray-50"
                    }`}
                  >
                    <div>
                      <p className="text-sm opacity-70">
                        {new Date(e.date).toLocaleString(undefined, {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      <p className="mt-1 font-medium">Mood: {e.mood}/10</p>
                      <p className="mt-1 text-sm whitespace-pre-wrap">{e.text}</p>
                      {e.tags.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {e.tags.map((t) => (
                            <span
                              key={t}
                              className={`text-xs px-2 py-1 rounded ${
                                darkMode ? "bg-blue-900/40 border border-blue-800" : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                    <Button variant="secondary" onClick={() => onDelete(e.id)} aria-label="Delete entry">
                      Delete
                    </Button>
                  </li>
                ))}
            </ul>
          )}
        </CardShell>
      </div>
    </div>
  )
}

// =======================================================
// MAIN DASHBOARD COMPONENT
// =======================================================

export default function DashboardPage() {
  const [darkMode, setDarkMode] = useState(true)
  const [active, setActive] = useState("Dashboard") // Changed default to Dashboard
  const [hydration, setHydration] = useState(5)
  const [habits, setHabits] = useState<Record<string, boolean>>({
    meditate: false,
    walk: false,
    journal: false,
  })
  const [entries, setEntries] = useState<JournalEntry[]>([])

  const navItems = [
    { name: "Dashboard", icon: <Home size={18} /> },
    { name: "Wellness", icon: <Heart size={18} /> },
    { name: "Mood Journal", icon: <BookOpen size={18} /> },
    { name: "Chatbot", icon: <MessageCircle size={18} /> },
    { name: "Rewards", icon: <Gamepad2 size={18} /> },
    { name: "Relaxation", icon: <Headphones size={18} /> },
  ]

  return (
    // Outer container with dark/light mode background styling
    <div
      className={`flex min-h-screen ${
        darkMode ? "bg-[#0f0f0f] text-white" : "bg-gray-50 text-gray-900"
      }`}
      style={{ 
        backgroundImage: darkMode ? 'radial-gradient(circle, #1a1a1a 1px, transparent 1px)' : 'radial-gradient(circle, #e5e5e5 1px, transparent 1px)', 
        backgroundSize: '20px 20px' 
      }}
    >
      {/* Sidebar */}
      <div
        className={`w-64 flex flex-col justify-between p-4 ${
          darkMode ? "bg-[#1e1e1e]" : "bg-white border-r"
        } transition`}
      >
        <div>
          <h1 className="text-2xl font-bold text-blue-500 mb-10 text-center">Synapse</h1>
          <nav>
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li
                  key={item.name}
                  className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition ${
                    active === item.name
                      ? "bg-blue-600 text-white"
                      : darkMode
                        ? "hover:bg-gray-800"
                        : "hover:bg-gray-100"
                  }`}
                  onClick={() => setActive(item.name)}
                >
                  {item.icon}
                  <span>{item.name}</span>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="mt-6 px-4 py-2 rounded-lg bg-blue-600 text-white font-semibold shadow-md hover:bg-blue-700 transition"
        >
          {darkMode ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      
      {/* Main Content Area */}
      <div className="flex-1 p-8">
        
        {/* ENHANCEMENT 1: Personalized Welcome Message */}
        <h2 className="text-3xl font-extrabold mb-2">Hey, Welcome **{USER_NAME}!** 👋</h2>
        <p className="text-xl font-bold mb-6 opacity-80">{active} Overview</p>

        {active === "Dashboard" ? (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-12">
              <QuickStats darkMode={darkMode} />
            </div>

            {/* ENHANCEMENT 2: Streaks and Gamification */}
            <div className="lg:col-span-4">
              <StreaksCard darkMode={darkMode} />
            </div>

            {/* ENHANCEMENT 3: Personalized Prediction/AI Insights */}
            <div className="lg:col-span-4">
              <MoodPredictionCard darkMode={darkMode} />
            </div>

            {/* ENHANCEMENT 4: Focus Timer (Integrated Utility) */}
            <div className="lg:col-span-4">
              <FocusTimerCard darkMode={darkMode} />
            </div>

            <div className="lg:col-span-6">
              <SleepChart darkMode={darkMode} />
            </div>

            <div className="lg:col-span-6">
              <StressChart darkMode={darkMode} data={data} />
            </div>
          </div>
        ) : active === "Wellness" ? (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6">
              <HydrationCard darkMode={darkMode} hydration={hydration} setHydration={setHydration} />
            </div>
            <div className="lg:col-span-6">
              <HabitsCard darkMode={darkMode} habits={habits} setHabits={setHabits} />
            </div>
            <div className="lg:col-span-12">
              <BreathingCard darkMode={darkMode} />
            </div>
          </div>
        ) : active === "Mood Journal" ? (
          <MoodJournalSection
            darkMode={darkMode}
            entries={entries}
            onAdd={(e) => setEntries((prev) => [...prev, e])}
            onDelete={(id) => setEntries((prev) => prev.filter((x) => x.id !== id))}
          />
        ) : active === "Chatbot" ? (
          <ChatbotPanel darkMode={darkMode} />
        ) : active === "Rewards" ? (
          <RewardsSectionEnhanced darkMode={darkMode} /> // Placeholder: Assume this component exists
        ) : active === "Relaxation" ? (
          <RelaxationSection darkMode={darkMode} /> // Placeholder: Assume this component exists
        ) : (
          <p className="mt-8 opacity-70">Section content coming soon.</p>
        )}
      </div>
      
      {/* SOS Emergency Button */}
      <SOSButton darkMode={darkMode} /> 
    </div>
  )
}