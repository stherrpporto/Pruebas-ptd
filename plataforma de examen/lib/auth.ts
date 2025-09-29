// Authentication utilities
export interface User {
  role: "admin" | "student"
  accessCode?: string
}

export function getCurrentUser(): User | null {
  if (typeof window === "undefined") return null

  const role = localStorage.getItem("userRole") as "admin" | "student" | null
  const accessCode = localStorage.getItem("accessCode")

  if (!role) return null

  return {
    role,
    accessCode: accessCode || undefined,
  }
}

export function logout() {
  localStorage.removeItem("userRole")
  localStorage.removeItem("accessCode")
  window.location.href = "/"
}

export function requireAuth(allowedRoles: ("admin" | "student")[]) {
  const user = getCurrentUser()

  if (!user || !allowedRoles.includes(user.role)) {
    window.location.href = "/"
    return null
  }

  return user
}
