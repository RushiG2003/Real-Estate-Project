"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { PropertyForm } from "@/components/properties/property-form"
import { Building2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import Link from "next/link"

function NewPropertyContent() {
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2">
              <Building2 className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">RealEstate Pro</h1>
            </Link>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
              <button onClick={handleLogout} className="text-sm text-muted-foreground hover:text-foreground">
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <PropertyForm />
      </main>
    </div>
  )
}

export default function NewPropertyPage() {
  return (
    <ProtectedRoute requiredRole="seller">
      <NewPropertyContent />
    </ProtectedRoute>
  )
}
