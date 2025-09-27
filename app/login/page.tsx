"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import { Brain, GraduationCap, Building2 } from "lucide-react"

type UserType = "student" | "admin" | null

export default function LoginPage() {
  const [userType, setUserType] = useState<UserType>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!userType || !email || !password) {
      setError("Please fill in all fields")
      return
    }

    setLoading(true)
    setError("")

    try {
      // Simulate authentication
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Store user info in localStorage for demo
      localStorage.setItem(
        "user",
        JSON.stringify({
          email,
          type: userType,
          name: userType === "student" ? "Student User" : "Admin User",
        }),
      )

      // Redirect based on user type
      if (userType === "student") {
        window.location.href = "/dashboard"
      } else {
        window.location.href = "/admin"
      }
    } catch (err) {
      setError("Login failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  if (!userType) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <Brain className="h-12 w-12 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900">Synapse</h1>
            <p className="mt-2 text-gray-600">Mental Health Management Platform</p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-center text-gray-800">Choose Your Role</h2>

            <Card
              className="p-6 cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-blue-500"
              onClick={() => setUserType("student")}
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-blue-100 rounded-full">
                  <GraduationCap className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">Student</h3>
                  <p className="text-sm text-gray-600">Access your personal wellness dashboard</p>
                </div>
              </div>
            </Card>

            <Card
              className="p-6 cursor-pointer hover:shadow-lg transition-all duration-200 border-2 hover:border-green-500"
              onClick={() => setUserType("admin")}
            >
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-green-100 rounded-full">
                  <Building2 className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">College/University Admin</h3>
                  <p className="text-sm text-gray-600">Manage student mental health data</p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 space-y-6">
        <div className="text-center">
          <div className="flex justify-center mb-4">
            {userType === "student" ? (
              <GraduationCap className="h-12 w-12 text-blue-600" />
            ) : (
              <Building2 className="h-12 w-12 text-green-600" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            {userType === "student" ? "Student Login" : "Admin Login"}
          </h1>
          <p className="mt-2 text-gray-600">
            {userType === "student" ? "Access your wellness dashboard" : "Manage student mental health data"}
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          {error && <div className="text-red-600 text-sm text-center">{error}</div>}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="text-center">
          <button onClick={() => setUserType(null)} className="text-sm text-blue-600 hover:text-blue-800">
            ← Back to role selection
          </button>
        </div>
      </Card>
    </div>
  )
}
