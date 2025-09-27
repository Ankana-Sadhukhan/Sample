"use client"

import React from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import {
  Pause,
  Play,
  Volume2,
  Wind,
  Headphones,
  Timer,
  CheckCircle2,
  Sparkles,
} from "lucide-react"

type RelaxationSectionProps = {
  darkMode: boolean
}

// Tilt card effect
function TiltCard({
  className,
  children,
}: {
  className?: string
  children: React.ReactNode
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [hover, setHover] = React.useState(false)

  function handleMove(e: React.MouseEvent) {
    if (!ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const rx = ((y - rect.height / 2) / rect.height) * -6
    const ry = ((x - rect.width / 2) / rect.width) * 6
    ref.current.style.setProperty("--rx", `${rx.toFixed(2)}deg`)
    ref.current.style.setProperty("--ry", `${ry.toFixed(2)}deg`)
  }

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onMouseMove={handleMove}
      className={cn(
        "transition-transform duration-200 [transform-style:preserve-3d]",
        hover ? "scale-[1.01]" : "",
        className
      )}
      style={{
        transform: hover
          ? "perspective(800px) rotateX(var(--rx, 0)) rotateY(var(--ry, 0))"
          : undefined,
      }}
    >
      {children}
    </div>
  )
}

// Soundscapes card
function SoundscapesCard() {
  const audioCtxRef = React.useRef<AudioContext | null>(null)
  const gainRef = React.useRef<GainNode | null>(null)
  const filterRef = React.useRef<BiquadFilterNode | null>(null)
  const [running, setRunning] = React.useState(false)
  const [volume, setVolume] = React.useState(0.4)
  const [cutoff, setCutoff] = React.useState(1000)
  const [mode, setMode] = React.useState<"white" | "pink" | "brown" | "binaural">(
    "pink"
  )
  const noiseNodeRef = React.useRef<AudioWorkletNode | ScriptProcessorNode | null>(
    null
  )
  const oscLeftRef = React.useRef<OscillatorNode | null>(null)
  const oscRightRef = React.useRef<OscillatorNode | null>(null)
  const pannerLeftRef = React.useRef<StereoPannerNode | null>(null)
  const pannerRightRef = React.useRef<StereoPannerNode | null>(null)

  React.useEffect(() => {
    return () => {
      stop()
    }
  }, [])

  function ensureCtx() {
    if (!audioCtxRef.current) {
      audioCtxRef.current =
        new (window.AudioContext || (window as any).webkitAudioContext)()
    }
    if (!gainRef.current) {
      gainRef.current = audioCtxRef.current.createGain()
      gainRef.current.gain.value = volume
    }
    if (!filterRef.current) {
      filterRef.current = audioCtxRef.current.createBiquadFilter()
      filterRef.current.type = "lowpass"
      filterRef.current.frequency.value = cutoff
    }
  }

  function connectChain(source: AudioNode) {
    if (!audioCtxRef.current || !gainRef.current || !filterRef.current) return
    source.connect(filterRef.current)
    filterRef.current.connect(gainRef.current)
    gainRef.current.connect(audioCtxRef.current.destination)
  }

  function startNoise(kind: "white" | "pink" | "brown") {
    ensureCtx()
    const ctx = audioCtxRef.current!
    const bufferSize = 2048
    const node = ctx.createScriptProcessor(bufferSize, 1, 1)
    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0
    node.onaudioprocess = (e) => {
      const output = e.outputBuffer.getChannelData(0)
      for (let i = 0; i < output.length; i++) {
        const white = Math.random() * 2 - 1
        if (kind === "white") {
          output[i] = white * 0.4
        } else if (kind === "pink") {
          b0 = 0.99886 * b0 + white * 0.0555179
          b1 = 0.99332 * b1 + white * 0.0750759
          b2 = 0.969 * b2 + white * 0.153852
          b3 = 0.8665 * b3 + white * 0.3104856
          b4 = 0.55 * b4 + white * 0.5329522
          b5 = -0.7616 * b5 - white * 0.016898
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
          b6 = white * 0.115926
        } else {
          b0 = (b0 + 0.02 * white) / 1.02
          output[i] = b0 * 3.5
        }
      }
    }
    noiseNodeRef.current = node
    connectChain(node)
  }

  function startBinaural() {
    ensureCtx()
    const ctx = audioCtxRef.current!
    const base = 200
    const beat = 10
    const left = ctx.createOscillator()
    const right = ctx.createOscillator()
    left.frequency.value = base
    right.frequency.value = base + beat

    const panL = ctx.createStereoPanner()
    const panR = ctx.createStereoPanner()
    panL.pan.value = -0.8
    panR.pan.value = 0.8

    left.connect(panL)
    right.connect(panR)
    connectChain(panL)
    connectChain(panR)

    left.start()
    right.start()
    oscLeftRef.current = left
    oscRightRef.current = right
    pannerLeftRef.current = panL
    pannerRightRef.current = panR
  }

  async function start() {
    stop()
    if (mode === "binaural") startBinaural()
    else startNoise(mode)
    setRunning(true)
    if (audioCtxRef.current?.state === "suspended") await audioCtxRef.current.resume()
  }

  function stop() {
    if (noiseNodeRef.current) {
      noiseNodeRef.current.disconnect()
      try {
        ;(noiseNodeRef.current as ScriptProcessorNode).onaudioprocess = null
      } catch {}
      noiseNodeRef.current = null
    }
    if (oscLeftRef.current) {
      try {
        oscLeftRef.current.stop()
      } catch {}
      oscLeftRef.current.disconnect()
      oscLeftRef.current = null
    }
    if (oscRightRef.current) {
      try {
        oscRightRef.current.stop()
      } catch {}
      oscRightRef.current.disconnect()
      oscRightRef.current = null
    }
    setRunning(false)
  }

  React.useEffect(() => {
    if (gainRef.current) gainRef.current.gain.value = volume
  }, [volume])

  React.useEffect(() => {
    if (filterRef.current) filterRef.current.frequency.value = cutoff
  }, [cutoff])

  return (
    <TiltCard className="rounded-xl">
      <Card className="bg-card border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Headphones className="size-5 text-primary" />
            Soundscapes
          </CardTitle>
          <CardDescription>
            White/Pink/Brown noise and Binaural beats for relaxation and focus.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex items-center justify-between gap-2">
            <Tabs value={mode} onValueChange={(v) => setMode(v as any)} className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="white">White</TabsTrigger>
                <TabsTrigger value="pink">Pink</TabsTrigger>
                <TabsTrigger value="brown">Brown</TabsTrigger>
                <TabsTrigger value="binaural">Binaural</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="flex items-center gap-2">
              <Button
                aria-label={running ? "Pause soundscape" : "Play soundscape"}
                size="sm"
                onClick={running ? stop : start}
              >
                {running ? <Pause className="size-4" /> : <Play className="size-4" />}
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <label className="flex items-center justify-between text-sm text-muted-foreground">
              <span className="flex items-center gap-2">
                <Volume2 className="size-4" /> Volume
              </span>
              <span className="tabular-nums">{Math.round(volume * 100)}%</span>
            </label>
            <Slider
              min={0}
              max={1}
              step={0.01}
              value={[volume]}
              onValueChange={([v]) => setVolume(v)}
              aria-label="Volume"
            />
          </div>

          <div className={cn("grid gap-2", mode === "binaural" ? "opacity-60 pointer-events-none" : "")}>
            <label className="flex items-center justify-between text-sm text-muted-foreground">
              <span>Low-pass filter</span>
              <span className="tabular-nums">{cutoff}Hz</span>
            </label>
            <Slider
              min={200}
              max={8000}
              step={50}
              value={[cutoff]}
              onValueChange={([v]) => setCutoff(v)}
              aria-label="Low-pass filter cutoff"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Focus</Badge>
            <Badge variant="secondary">Calm</Badge>
            <Badge variant="secondary">Sleep</Badge>
          </div>
        </CardContent>
      </Card>
    </TiltCard>
  )
}

// Breathing card
function BreathingCompact() {
  const [phase, setPhase] = React.useState<"in" | "hold" | "out">("in")
  const [running, setRunning] = React.useState(false)
  const [count, setCount] = React.useState(4)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (!running) return
    timerRef.current = window.setInterval(() => {
      setCount((c) => {
        const next = c - 1
        if (next > 0) return next
        if (phase === "in") {
          setPhase("hold")
          return 4
        } else if (phase === "hold") {
          setPhase("out")
          return 6
        } else {
          setPhase("in")
          return 4
        }
      })
    }, 1000)
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [running, phase])

  function reset() {
    setRunning(false)
    setPhase("in")
    setCount(4)
  }

  return (
    <TiltCard>
      <Card className="bg-card border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Wind className="size-5 text-primary" />
            Breathing (4–4–6)
          </CardTitle>
          <CardDescription>Inhale 4, hold 4, exhale 6. Repeat 8–10 cycles.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex items-center gap-3">
            <div
              aria-label="breathing progress"
              className={cn(
                "size-16 rounded-full grid place-items-center text-sm font-medium",
                phase === "in" && "bg-muted",
                phase === "hold" && "bg-muted",
                phase === "out" && "bg-muted"
              )}
            >
              <span className="tabular-nums">{count}s</span>
            </div>
            <div className="text-sm text-muted-foreground">
              {phase === "in"
                ? "Breathe in slowly"
                : phase === "hold"
                ? "Hold gently"
                : "Exhale fully"}
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setRunning((r) => !r)} aria-label={running ? "Pause breathing" : "Start breathing"}>
              {running ? <Pause className="size-4" /> : <Play className="size-4" />}
            </Button>
            <Button variant="secondary" onClick={reset} aria-label="Reset breathing">
              Reset
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Calm</Badge>
            <Badge variant="outline">Stress relief</Badge>
            <Badge variant="secondary">Sleep</Badge>
          </div>
        </CardContent>
      </Card>
    </TiltCard>
  )
}

// Meditation card
function MeditationGuide() {
  const steps = [
    { id: 1, title: "Settle", desc: "Close your eyes. Relax shoulders and jaw.", sec: 60 },
    { id: 2, title: "Breath", desc: "Notice the breath at the nostrils or belly.", sec: 120 },
    { id: 3, title: "Body scan", desc: "Sweep attention head to toe, softening areas of tension.", sec: 120 },
    { id: 4, title: "Close", desc: "Take 2 deep breaths and open your eyes.", sec: 20 },
    { id: "arvr", title: "AR/VR Experiences", desc: "Immersive session" },
  ]
  const [i, setI] = React.useState(0)
  const [remain, setRemain] = React.useState(steps[0].sec)
  const [running, setRunning] = React.useState(false)
  const timerRef = React.useRef<number | null>(null)

  React.useEffect(() => {
    if (!running) return
    timerRef.current = window.setInterval(() => {
      setRemain((r) => {
        if (r > 1) return r - 1
        if (i < steps.length - 1) {
          setI(i + 1)
          return steps[i + 1].sec
        } else {
          setRunning(false)
          return 0
        }
      })
    }, 1000)
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current)
    }
  }, [running, i])

  function reset() {
    setI(0)
    setRemain(steps[0].sec)
    setRunning(false)
  }

  const step = steps[i]

  return (
    <TiltCard>
      <Card className="bg-card border">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Timer className="size-5 text-primary" />
            Meditation (5 min)
          </CardTitle>
          <CardDescription>Simple, guided steps with a visible countdown.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-sm text-muted-foreground">
                Step {i + 1} of {steps.length}
              </div>
              <div className="font-medium">{step.title}</div>
              <p className="text-sm text-muted-foreground">{step.desc}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">Remaining</div>
              <div className="text-lg font-semibold tabular-nums">{remain}s</div>
            </div>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setRunning((r) => !r)} aria-label={running ? "Pause meditation" : "Start meditation"}>
              {running ? "Pause" : "Start"}
            </Button>
            <Button variant="secondary" onClick={reset} aria-label="Reset meditation">
              Reset
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Mindfulness</Badge>
            <Badge variant="outline">Awareness</Badge>
          </div>
        </CardContent>
      </Card>
    </TiltCard>
  )
}

// AR/VR Card
function ARVRCard() {
  return (
    <TiltCard>
      <Card className="bg-card border p-4">
        <CardHeader>
          <CardTitle>AR/VR Experiences</CardTitle>
          <CardDescription>
            Immersive guided relaxation in AR/VR environments
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button>Start AR/VR Session</Button>
        </CardContent>
      </Card>
    </TiltCard>
  )
}

// Quick starters
function QuickStarters({ onStart }: { onStart: (kind: "reset" | "box" | "sleep" | "arvr") => void }) {
  const items = [
    { id: "reset", title: "3‑min reset", desc: "Short calm break", icon: <Sparkles className="size-4 text-primary" /> },
    { id: "box", title: "Box breathing", desc: "4‑4‑4‑4 pattern", icon: <Wind className="size-4 text-primary" /> },
    { id: "sleep", title: "Sleep wind‑down", desc: "Soft noise + long exhale", icon: <Headphones className="size-4 text-primary" /> },
    { id: "arvr", title: "AR/VR Experiences", desc: "Immersive session", icon: <Headphones className="size-4 text-primary" /> },
  ] as const

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
      {items.map((it) => (
        <TiltCard key={it.id} className="rounded-lg">
          <button
            onClick={() => onStart(it.id)}
            className="w-full rounded-lg border bg-card p-4 text-left transition-colors hover:bg-muted"
          >
            <div className="flex items-center gap-2">
              {it.icon}
              <div className="font-medium">{it.title}</div>
            </div>
            <p className="text-sm text-muted-foreground">{it.desc}</p>
          </button>
        </TiltCard>
      ))}
    </div>
  )
}

// Session summary
function SessionSummary({ sessions }: { sessions: Array<{ kind: string; at: string; duration: number }> }) {
  const total = sessions.reduce((acc, s) => acc + s.duration, 0)
  return (
    <Card className="bg-card border">
      <CardHeader className="pb-3">
        <CardTitle>Today’s Summary</CardTitle>
        <CardDescription>Recent sessions and total minutes.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total minutes</span>
          <span className="font-semibold tabular-nums">{total}m</span>
        </div>
        <div className="grid gap-2">
          {sessions.slice(0, 4).map((s, idx) => (
            <div key={idx} className="flex items-center justify-between rounded-md border p-2">
              <div className="text-sm">
                <div className="font-medium">{s.kind}</div>
                <div className="text-muted-foreground">{s.at}</div>
              </div>
              <Badge variant="secondary" className="tabular-nums">
                {s.duration}m
              </Badge>
            </div>
          ))}
          {sessions.length === 0 && <div className="text-sm text-muted-foreground">No sessions yet—start one above.</div>}
        </div>
      </CardContent>
    </Card>
  )
}

// Main RelaxationSection
export default function RelaxationSection({ darkMode }: RelaxationSectionProps) {
  const [sessions, setSessions] = React.useState<
    Array<{ kind: string; at: string; duration: number }>
  >([])

  function addSession(kind: string, duration: number) {
    const at = new Date().toLocaleString()
    setSessions((s) => [{ kind, at, duration }, ...s])
  }

  function handleStarter(kind: "reset" | "box" | "sleep" | "arvr") {
    if (kind === "reset") addSession("3‑min reset", 3)
    if (kind === "box") addSession("Box breathing", 4)
    if (kind === "sleep") addSession("Sleep wind‑down", 5)
    if (kind === "arvr") addSession("AR/VR Experiences", 10)
  }

  return (
    <main className="grid gap-4">
      {/* Quick starters */}
      <QuickStarters onStart={handleStarter} />

      {/* Main grid: all boxes */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <SoundscapesCard />
        <BreathingCompact />
        <MeditationGuide />
        <ARVRCard />
        <SessionSummary sessions={sessions} />
      </div>

      {/* Safety notice */}
      <div className="text-xs text-muted-foreground">
        <CheckCircle2 className="mr-1 inline size-3 align-[-2px] text-primary" />
        This content is for general wellness and education. It is not medical advice. If you feel dizzy or unwell, stop
        and consult a professional.
      </div>
    </main>
  )
}
