"use client"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { PropertyForm } from "@/components/properties/property-form"
import { Building2 } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data-service"
import type { Property } from "@/lib/types"
import Link from "next/link"

function EditPropertyContent() {
  const { user, logout } = useAuth()
  const params = useParams()
  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProperty()
  }, [params.id])

  const loadProperty = async () => {
    try {
      const propertyData = await dataService.getPropertyById(params.id as string)
      if (propertyData && propertyData.sellerId === user?.id) {
        setProperty(propertyData)
      }
    } catch (error) {
      console.error("Failed to load property:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading property...</p>
        </div>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The property you're looking for doesn't exist or you don't have permission to edit it.
          </p>
          <Link href="/seller/properties">
            <button className="text-primary hover:underline">Back to Properties</button>
          </Link>
        </div>
      </div>
    )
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
        <PropertyForm property={property} />
      </main>
    </div>
  )
}

export default function EditPropertyPage() {
  return (
    <ProtectedRoute requiredRole="seller">
      <EditPropertyContent />
    </ProtectedRoute>
  )
}
