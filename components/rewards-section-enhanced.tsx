"use client"

import * as React from "react"
import { useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Gift, Trophy, Flame, Star, Target, Medal, CheckCircle2, RefreshCcw } from "lucide-react"

type Challenge = {
  id: string
  title: string
  points: number
  type: "daily" | "weekly"
  completed: boolean
  claimed: boolean
}

type StoreItem = {
  id: string
  name: string
  cost: number
  owned: boolean
  icon: React.ReactNode
}

type BadgeItem = {
  id: string
  name: string
  earned: boolean
  icon: React.ReactNode
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  React.useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    setReduced(media.matches)
    const handler = () => setReduced(media.matches)
    media.addEventListener?.("change", handler)
    return () => media.removeEventListener?.("change", handler)
  }, [])
  return reduced
}

function TiltCard({
  children,
  maxTilt = 6,
  className = "",
}: {
  children: React.ReactNode
  maxTilt?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [style, setStyle] = useState<React.CSSProperties>({})
  const reduced = usePrefersReducedMotion()

  function onMove(e: React.MouseEvent) {
    if (reduced) return
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width
    const py = (e.clientY - rect.top) / rect.height
    const rx = (py - 0.5) * -2 * maxTilt
    const ry = (px - 0.5) * 2 * maxTilt
    setStyle({
      transform: `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(6px)`,
    })
  }

  function onLeave() {
    if (reduced) return
    setStyle({ transform: "rotateX(0deg) rotateY(0deg) translateZ(0px)" })
  }

  return (
    <div className={["[perspective:1000px]", className].join(" ")} onMouseLeave={onLeave} onMouseMove={onMove}>
      <div ref={ref} style={style} className="transition-transform duration-200 ease-out will-change-transform">
        {children}
      </div>
    </div>
  )
}

export default function RewardsSectionEnhanced() {
  const { toast } = useToast()

  // State
  const [points, setPoints] = useState(1240)
  const [level, setLevel] = useState(6)
  const [levelProgress, setLevelProgress] = useState(72) // %
  const [streak, setStreak] = useState(12) // days

  const [challenges, setChallenges] = useState<Challenge[]>([
    { id: "c1", title: "Log hydration 8 cups", points: 25, type: "daily", completed: false, claimed: false },
    { id: "c2", title: "10-minute meditation", points: 40, type: "daily", completed: false, claimed: false },
    { id: "c3", title: "Sleep 7+ hours avg", points: 120, type: "weekly", completed: false, claimed: false },
  ])

  const [store, setStore] = useState<StoreItem[]>([
    { id: "s1", name: "Calm Theme", cost: 300, owned: false, icon: <Star className="size-4" /> },
    { id: "s2", name: "Pro Badge Pack", cost: 600, owned: false, icon: <Medal className="size-4" /> },
    { id: "s3", name: "Breathing Coach+", cost: 900, owned: false, icon: <CheckCircle2 className="size-4" /> },
  ])

  const [badges, setBadges] = useState<BadgeItem[]>([
    { id: "b1", name: "Starter", earned: true, icon: <Trophy className="size-4" /> },
    { id: "b2", name: "Hydration Pro", earned: true, icon: <Flame className="size-4" /> },
    { id: "b3", name: "Early Bird", earned: false, icon: <Star className="size-4" /> },
    { id: "b4", name: "Zen Master", earned: false, icon: <Target className="size-4" /> },
  ])

  const [activity, setActivity] = useState<{ id: string; text: string; delta: number; at: string }[]>([
    { id: "a1", text: "Completed: Morning Hydration", delta: +25, at: "Today, 8:05 AM" },
    { id: "a2", text: "Completed: Guided Breathing", delta: +15, at: "Yesterday, 6:42 PM" },
    { id: "a3", text: "Redeemed: Calm Theme", delta: -300, at: "2 days ago" },
  ])

  const levelLabel = useMemo(() => `Level ${level}`, [level])

  function completeChallenge(id: string) {
    setChallenges((prev) => prev.map((c) => (c.id === id ? { ...c, completed: true } : c)))
  }

  function claimChallenge(id: string) {
    setChallenges((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c
        if (!c.completed || c.claimed) return c
        const pts = c.points
        setPoints((p) => p + pts)
        setActivity((a) => [{ id: crypto.randomUUID(), text: `Claimed: ${c.title}`, delta: +pts, at: "Now" }, ...a])
        toast({ title: "Challenge claimed", description: `+${pts} pts added to your balance.` })
        return { ...c, claimed: true }
      }),
    )
    // progress/level nudge
    setLevelProgress((prog) => {
      const next = Math.min(100, prog + 8)
      if (next === 100) {
        setLevel((lv) => lv + 1)
        setTimeout(() => setLevelProgress(6), 200)
      }
      return next
    })
  }

  function toggleBadge(id: string) {
    setBadges((prev) => prev.map((b) => (b.id === id ? { ...b, earned: !b.earned } : b)))
  }

  function redeem(id: string) {
    setStore((prev) =>
      prev.map((s) => {
        if (s.id !== id || s.owned) return s
        if (points < s.cost) {
          toast({
            title: "Not enough points",
            description: "Complete more challenges to redeem this reward.",
            variant: "destructive",
          })
          return s
        }
        setPoints((p) => p - s.cost)
        setActivity((a) => [{ id: crypto.randomUUID(), text: `Redeemed: ${s.name}`, delta: -s.cost, at: "Now" }, ...a])
        toast({ title: "Redeemed", description: `${s.name} unlocked!` })
        return { ...s, owned: true }
      }),
    )
  }

  function resetDaily() {
    setChallenges((prev) => prev.map((c) => (c.type === "daily" ? { ...c, completed: false, claimed: false } : c)))
    setActivity((a) => [{ id: crypto.randomUUID(), text: "Daily challenges reset", delta: 0, at: "Now" }, ...a])
  }

  return (
    <main className="space-y-4 md:space-y-6">
      {/* Header stats - compact, colorful via theme tokens */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TiltCard>
          <Card className="ring-1 ring-border shadow-sm hover:shadow md:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Gift className="size-4 text-primary" />
                Points
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-baseline justify-between">
                <div className="text-2xl md:text-3xl font-semibold text-primary">{points}</div>
                <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20">
                  Active
                </Badge>
              </div>
            </CardContent>
          </Card>
        </TiltCard>

        <TiltCard>
          <Card className="ring-1 ring-border shadow-sm hover:shadow md:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Trophy className="size-4 text-primary" />
                {levelLabel}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-2">
              <Progress value={levelProgress} />
              <div className="text-xs text-muted-foreground">Progress to next level</div>
            </CardContent>
          </Card>
        </TiltCard>

        <TiltCard>
          <Card className="ring-1 ring-border shadow-sm hover:shadow md:shadow-md transition-shadow">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base md:text-lg">
                <Flame className="size-4 text-primary" />
                Streak
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 flex items-end justify-between">
              <div className="text-2xl md:text-3xl font-semibold">{streak} days</div>
              <Button variant="secondary" size="sm" onClick={() => setStreak((s) => s + 1)}>
                Boost
              </Button>
            </CardContent>
          </Card>
        </TiltCard>
      </div>

      {/* Badges */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm md:text-base font-medium">Badges</h3>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-muted text-foreground">
              Earned
            </Badge>
            <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20">
              Locked
            </Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {badges.map((b) => (
            <TiltCard key={b.id} className="group">
              <Card
                onClick={() => toggleBadge(b.id)}
                className={[
                  "cursor-pointer ring-1 ring-border shadow-sm hover:shadow transition-shadow",
                  b.earned ? "bg-card" : "bg-muted",
                ].join(" ")}
              >
                <CardContent className="p-3 md:p-4 flex flex-col items-center gap-2">
                  <div
                    className={[
                      "size-8 rounded-full flex items-center justify-center",
                      b.earned ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground",
                    ].join(" ")}
                  >
                    {b.icon}
                  </div>
                  <div className="text-xs text-center text-pretty">{b.name}</div>
                </CardContent>
              </Card>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Challenges */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm md:text-base font-medium">Challenges</h3>
          <Button variant="ghost" size="sm" onClick={resetDaily} className="gap-1">
            <RefreshCcw className="size-4" /> Reset Daily
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {challenges.map((c) => (
            <TiltCard key={c.id}>
              <Card className="ring-1 ring-border shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-sm md:text-base">
                    {c.type === "daily" ? (
                      <Target className="size-4 text-primary" />
                    ) : (
                      <Star className="size-4 text-primary" />
                    )}
                    {c.title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0 flex items-center justify-between">
                  <Badge variant="secondary" className="bg-primary/10 text-primary border border-primary/20">
                    +{c.points} pts
                  </Badge>
                  <div className="flex items-center gap-2">
                    <Button
                      variant={c.completed ? "secondary" : "default"}
                      size="sm"
                      onClick={() => completeChallenge(c.id)}
                      disabled={c.completed}
                    >
                      {c.completed ? "Done" : "Complete"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => claimChallenge(c.id)}
                      disabled={!c.completed || c.claimed}
                    >
                      Claim
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Store */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm md:text-base font-medium">Redeem Store</h3>
          <div className="text-xs text-muted-foreground">Tap an item to redeem</div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {store.map((s) => (
            <TiltCard key={s.id}>
              <Card className="ring-1 ring-border shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-3 md:p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="size-8 rounded-md bg-primary/10 text-primary flex items-center justify-center">
                      {s.icon}
                    </div>
                    <div>
                      <div className="text-sm font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.cost} pts</div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant={s.owned ? "secondary" : "default"}
                    onClick={() => redeem(s.id)}
                    disabled={s.owned}
                  >
                    {s.owned ? "Owned" : "Redeem"}
                  </Button>
                </CardContent>
              </Card>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* Activity */}
      <section className="space-y-3">
        <h3 className="text-sm md:text-base font-medium">Activity</h3>
        <Card className="ring-1 ring-border shadow-sm">
          <CardContent className="p-0">
            <ul className="divide-y">
              {activity.map((a) => (
                <li key={a.id} className="p-3 md:p-4 flex items-center justify-between">
                  <div className="text-sm">{a.text}</div>
                  <div className="flex items-center gap-3">
                    <span
                      className={["text-xs font-medium", a.delta >= 0 ? "text-primary" : "text-muted-foreground"].join(
                        " ",
                      )}
                    >
                      {a.delta >= 0 ? `+${a.delta}` : a.delta} pts
                    </span>
                    <span className="text-xs text-muted-foreground">{a.at}</span>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
