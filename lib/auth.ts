export interface User {
  email: string
  name: string
  type: "student" | "admin"
  institutionId?: string
  institutionName?: string
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null

  const userStr = localStorage.getItem("user")
  if (!userStr) return null

  try {
    return JSON.parse(userStr)
  } catch {
    return null
  }
}

export function setUser(user: User): void {
  localStorage.setItem("user", JSON.stringify(user))
}

export function logout(): void {
  localStorage.removeItem("user")
  window.location.href = "/login"
}

export function requireAuth(userType?: "student" | "admin"): User {
  const user = getUser()

  if (!user) {
    window.location.href = "/login"
    throw new Error("Not authenticated")
  }

  if (userType && user.type !== userType) {
    window.location.href = "/login"
    throw new Error("Insufficient permissions")
  }

  return user
}
