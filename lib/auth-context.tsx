"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { User } from "./types"
import { dataService } from "./data-service"

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>
  register: (userData: {
    email: string
    password: string
    name: string
    role: "seller" | "customer"
    phone?: string
  }) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  loading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session on mount
    const savedUser = localStorage.getItem("auth-user")
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser))
      } catch (error) {
        localStorage.removeItem("auth-user")
      }
    }
    setLoading(false)
  }, [])

  const login = async (email: string, password: string) => {
    try {
      // Mock authentication - in real app, this would call your auth API
      const existingUser = await dataService.getUserByEmail(email)

      if (!existingUser) {
        return { success: false, error: "User not found" }
      }

      // Demo password check disabled for smoother UX in mock app

      setUser(existingUser)
      localStorage.setItem("auth-user", JSON.stringify(existingUser))
      return { success: true }
    } catch (error) {
      return { success: false, error: "Login failed" }
    }
  }

  const register = async (userData: {
    email: string
    password: string
    name: string
    role: "seller" | "customer"
    phone?: string
  }) => {
    try {
      // Check if user already exists
      const existingUser = await dataService.getUserByEmail(userData.email)
      if (existingUser) {
        return { success: false, error: "User already exists" }
      }

      // Validate password
      if (userData.password.length < 6) {
        return { success: false, error: "Password must be at least 6 characters" }
      }

      // Create new user
      const newUser = await dataService.createUser({
        email: userData.email,
        name: userData.name,
        role: userData.role,
        phone: userData.phone,
      })

      setUser(newUser)
      localStorage.setItem("auth-user", JSON.stringify(newUser))
      return { success: true }
    } catch (error) {
      return { success: false, error: "Registration failed" }
    }
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem("auth-user")
  }

  return <AuthContext.Provider value={{ user, login, register, logout, loading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
