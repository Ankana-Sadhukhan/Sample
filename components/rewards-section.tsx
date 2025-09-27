"use client"

import { useMemo, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import {
  Award,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Flame,
  Gift,
  Lock,
  Medal,
  ShoppingBag,
  Star,
  Target,
  Trophy,
} from "lucide-react"

type RewardHistory = {
  id: string
  date: string
  description: string
  pointsChange: number
}

type Challenge = {
  id: string
  title: string
  period: "Daily" | "Weekly"
  target: number
  progress: number
  points: number
  claimed: boolean
  icon: "Target" | "Flame" | "Check"
}

type Badge = {
  id: string
  name: string
  earned: boolean
  icon: "Star" | "Trophy" | "Medal" | "Award" | "BadgeCheck" | "Flame"
}

type StoreItem = {
  id: string
  name: string
  cost: number
  redeemed: boolean
  icon: "Gift" | "ShoppingBag" | "Star" | "Trophy"
}

export default function RewardsSection({ darkMode }: { darkMode: boolean }) {
  // Core rewards state
  const [points, setPoints] = useState(1250)
  const [level, setLevel] = useState(3)
  const [streak, setStreak] = useState(6)

  const [badges, setBadges] = useState<Badge[]>([
    { id: "b1", name: "Starter", earned: true, icon: "Star" },
    { id: "b2", name: "Consistency", earned: true, icon: "Flame" },
    { id: "b3", name: "Milestone", earned: false, icon: "Trophy" },
    { id: "b4", name: "Achiever", earned: false, icon: "Medal" },
    { id: "b5", name: "Focus Pro", earned: false, icon: "BadgeCheck" },
    { id: "b6", name: "Wellness Ace", earned: false, icon: "Award" },
  ])

  const [challenges, setChallenges] = useState<Challenge[]>([
    {
      id: "c1",
      title: "Complete 3 habits today",
      period: "Daily",
      target: 3,
      progress: 2,
      points: 50,
      claimed: false,
      icon: "Check",
    },
    {
      id: "c2",
      title: "Log mood 5 times this week",
      period: "Weekly",
      target: 5,
      progress: 5,
      points: 120,
      claimed: false,
      icon: "Target",
    },
    {
      id: "c3",
      title: "Maintain 7-day streak",
      period: "Weekly",
      target: 7,
      progress: 6,
      points: 200,
      claimed: false,
      icon: "Flame",
    },
  ])

  const [store, setStore] = useState<StoreItem[]>([
    { id: "s1", name: "Custom Theme Pack", cost: 300, redeemed: false, icon: "ShoppingBag" },
    { id: "s2", name: "Premium Breathing Guides", cost: 600, redeemed: false, icon: "Star" },
    { id: "s3", name: "Badge: Challenger", cost: 450, redeemed: false, icon: "Trophy" },
    { id: "s4", name: "Gift a Friend 100 pts", cost: 700, redeemed: false, icon: "Gift" },
  ])

  const [history, setHistory] = useState<RewardHistory[]>([
    { id: "h1", date: new Date().toISOString(), description: "Signed in streak +1", pointsChange: +20 },
    {
      id: "h2",
      date: new Date(Date.now() - 3600_000).toISOString(),
      description: "Completed daily habit set",
      pointsChange: +40,
    },
    {
      id: "h3",
      date: new Date(Date.now() - 86_400_000).toISOString(),
      description: "Redeemed: Focus Wallpaper",
      pointsChange: -150,
    },
  ])

  const nextLevelTarget = useMemo(() => level * 1000, [level])
  const progressToNext = useMemo(() => {
    // normalized points toward next threshold
    const currentLevelFloor = (level - 1) * 1000
    const relative = Math.max(points - currentLevelFloor, 0)
    const denom = nextLevelTarget - currentLevelFloor
    return Math.min(Math.max((relative / denom) * 100, 0), 100)
  }, [points, level, nextLevelTarget])

  const storeRef = useRef<HTMLDivElement | null>(null)

  function iconForBadge(i: Badge["icon"], className?: string) {
    switch (i) {
      case "Star":
        return <Star className={className} />
      case "Trophy":
        return <Trophy className={className} />
      case "Medal":
        return <Medal className={className} />
      case "Award":
        return <Award className={className} />
      case "BadgeCheck":
        return <BadgeCheck className={className} />
      case "Flame":
        return <Flame className={className} />
    }
  }

  function iconForChallenge(i: Challenge["icon"], className?: string) {
    switch (i) {
      case "Target":
        return <Target className={className} />
      case "Flame":
        return <Flame className={className} />
      case "Check":
        return <CheckCircle2 className={className} />
    }
  }

  function iconForStore(i: StoreItem["icon"], className?: string) {
    switch (i) {
      case "Gift":
        return <Gift className={className} />
      case "ShoppingBag":
        return <ShoppingBag className={className} />
      case "Star":
        return <Star className={className} />
      case "Trophy":
        return <Trophy className={className} />
    }
  }

  function addHistory(desc: string, delta: number) {
    setHistory((prev) => [
      { id: crypto.randomUUID(), date: new Date().toISOString(), description: desc, pointsChange: delta },
      ...prev,
    ])
  }

  function claimChallenge(id: string) {
    setChallenges((prev) => {
      const copy = prev.map((ch) => {
        if (ch.id === id && !ch.claimed && ch.progress >= ch.target) {
          return { ...ch, claimed: true }
        }
        return ch
      })
      return copy
    })
    const challenge = challenges.find((c) => c.id === id)
    if (challenge && !challenge.claimed && challenge.progress >= challenge.target) {
      setPoints((p) => p + challenge.points)
      addHistory(`Claimed challenge: ${challenge.title}`, +challenge.points)
      // simple badge unlock example
      if (challenge.icon === "Target") {
        setBadges((prev) => prev.map((b) => (b.id === "b3" ? { ...b, earned: true } : b)))
      }
    }
  }

  function redeemItem(id: string) {
    const item = store.find((s) => s.id === id)
    if (!item || item.redeemed || points < item.cost) return
    setStore((prev) => prev.map((s) => (s.id === id ? { ...s, redeemed: true } : s)))
    setPoints((p) => p - item.cost)
    addHistory(`Redeemed: ${item.name}`, -item.cost)
    // optional: grant a badge when redeeming first item
    setBadges((prev) => prev.map((b) => (b.id === "b4" ? { ...b, earned: true } : b)))
  }

  function advanceStreak() {
    setStreak((s) => {
      const updated = s + 1
      if (updated % 7 === 0) {
        // reward for every 7 days
        setPoints((p) => p + 100)
        addHistory("7-day streak bonus", +100)
        setBadges((prev) => prev.map((b) => (b.id === "b6" ? { ...b, earned: true } : b)))
      }
      return updated
    })
  }

  function levelUpIfReady() {
    if (progressToNext >= 100) {
      setLevel((l) => l + 1)
      addHistory("Level up!", +250)
      setPoints((p) => p + 250)
    }
  }

  // perform light checks on significant changes
  // NOTE: no useEffect to keep snippet self-contained; call on button
  const progressBar = (pct: number) => (
    <div className="w-full h-3 rounded-full bg-muted" aria-hidden="true">
      <div className="h-3 rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
    </div>
  )

  const cardClass = `bg-card text-card-foreground p-5 rounded-2xl shadow-md border`

  return (
    <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Overview cards */}
      <div className="lg:col-span-4">
        <div className={cardClass} aria-live="polite">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary">Points</h3>
            <Star className="text-primary" />
          </div>
          <p className="mt-2 text-4xl font-bold">{points.toLocaleString()}</p>
          <div className="mt-4 flex items-center gap-3">
            <Button
              variant="secondary"
              onClick={() => storeRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              aria-label="Open rewards store"
            >
              Open Store
            </Button>
            <Button variant="secondary" onClick={levelUpIfReady} aria-label="Check for level up">
              Check Level Up
            </Button>
          </div>
        </div>
      </div>

      <div className="lg:col-span-4">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary">Level</h3>
            <Trophy className="text-primary" />
          </div>
          <p className="mt-2 text-4xl font-bold">Lv {level}</p>
          <p className="mt-2 text-sm text-muted-foreground">Next level at {(level * 1000).toLocaleString()} pts</p>
          <div className="mt-4">{progressBar(progressToNext)}</div>
          <p className="mt-1 text-sm text-muted-foreground">{Math.round(progressToNext)}% to next level</p>
        </div>
      </div>

      <div className="lg:col-span-4">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary">Streak</h3>
            <Flame className="text-primary" />
          </div>
          <p className="mt-2 text-4xl font-bold">{streak} days</p>
          <div className="mt-4 flex items-center gap-3">
            <Button variant="secondary" onClick={advanceStreak} aria-label="Advance streak by 1 day">
              +1 Day
            </Button>
            <span className="text-sm text-muted-foreground flex items-center gap-2">
              <Calendar size={16} /> Keep it going!
            </span>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className="lg:col-span-6">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary">Badges</h3>
            <Medal className="text-primary" />
          </div>
          <ul className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
            {badges.map((b) => (
              <li
                key={b.id}
                className={`flex items-center gap-3 p-3 rounded-xl border ${b.earned ? "" : "opacity-60"}`}
                aria-label={`${b.name} badge ${b.earned ? "earned" : "locked"}`}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-muted">
                  {b.earned ? iconForBadge(b.icon, "text-primary") : <Lock className="text-muted-foreground" />}
                </div>
                <div>
                  <p className="font-medium">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.earned ? "Earned" : "Locked"}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Challenges */}
      <div className="lg:col-span-6">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary">Challenges</h3>
            <Target className="text-primary" />
          </div>
          <ul className="mt-4 space-y-4">
            {challenges.map((c) => {
              const pct = Math.min(100, Math.round((c.progress / c.target) * 100))
              const canClaim = !c.claimed && c.progress >= c.target
              return (
                <li
                  key={c.id}
                  className="p-4 rounded-xl border flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-6"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-muted">
                      {iconForChallenge(c.icon, "text-primary")}
                    </div>
                    <div>
                      <p className="font-medium">{c.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {c.period} • {c.points} pts
                      </p>
                      <div className="mt-2">{progressBar(pct)}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {c.progress}/{c.target}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    disabled={!canClaim}
                    onClick={() => claimChallenge(c.id)}
                    aria-label={`Claim ${c.title}`}
                  >
                    {c.claimed ? "Claimed" : canClaim ? "Claim" : "In Progress"}
                  </Button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Store */}
      <div className="lg:col-span-7" ref={storeRef}>
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary">Store</h3>
            <ShoppingBag className="text-primary" />
          </div>
          <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {store.map((s) => {
              const canRedeem = !s.redeemed && points >= s.cost
              return (
                <li key={s.id} className="p-4 rounded-xl border">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-muted">
                        {iconForStore(s.icon, "text-primary")}
                      </div>
                      <div>
                        <p className="font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.cost} pts</p>
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      disabled={!canRedeem}
                      onClick={() => redeemItem(s.id)}
                      aria-label={`Redeem ${s.name}`}
                    >
                      {s.redeemed ? "Redeemed" : canRedeem ? "Redeem" : "Not enough points"}
                    </Button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>

      {/* Activity History & Tips */}
      <div className="lg:col-span-5">
        <div className={cardClass}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-primary">Activity</h3>
            <CheckCircle2 className="text-primary" />
          </div>
          <ul className="mt-4 space-y-3">
            {history.slice(0, 10).map((h) => (
              <li key={h.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted">
                    {h.pointsChange >= 0 ? <Star className="text-primary" /> : <Gift className="text-primary" />}
                  </div>
                  <div>
                    <p className="text-sm">{h.description}</p>
                    <p className="text-xs text-muted-foreground">{new Date(h.date).toLocaleString()}</p>
                  </div>
                </div>
                <span className={`text-sm font-medium ${h.pointsChange >= 0 ? "text-primary" : "text-destructive"}`}>
                  {h.pointsChange > 0 ? `+${h.pointsChange}` : h.pointsChange} pts
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-4 p-3 rounded-xl bg-muted">
            <p className="text-sm text-muted-foreground">
              Tip: Claim weekly challenges and maintain streaks to level up faster. Try bundling habits (e.g., walk +
              hydrate + journal) to complete daily sets efficiently.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
