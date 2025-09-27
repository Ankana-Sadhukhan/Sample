"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { getUser, type User } from "@/lib/auth"

interface AuthGuardProps {
  children: React.ReactNode
  requiredUserType?: "student" | "admin"
  fallback?: React.ReactNode
}

export default function AuthGuard({ children, requiredUserType, fallback }: AuthGuardProps) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const currentUser = getUser()

    if (!currentUser) {
      window.location.href = "/login"
      return
    }

    if (requiredUserType && currentUser.type !== requiredUserType) {
      window.location.href = "/login"
      return
    }

    setUser(currentUser)
    setLoading(false)
  }, [requiredUserType])

  if (loading) {
    return (
      fallback || (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
          </div>
        </div>
      )
    )
  }

  if (!user) {
    return null
  }

  return <>{children}</>
}
