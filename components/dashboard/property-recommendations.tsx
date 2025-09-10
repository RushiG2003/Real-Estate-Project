"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PropertyCard } from "@/components/properties/property-card"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data-service"
import type { Property, User } from "@/lib/types"
import Link from "next/link"
import { useRouter } from "next/navigation"

export function PropertyRecommendations() {
  const { user } = useAuth()
  const router = useRouter()
  const [recommendations, setRecommendations] = useState<Property[]>([])
  const [sellers, setSellers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRecommendations()
  }, [user])

  const loadRecommendations = async () => {
    if (!user || user.role !== "customer") return

    try {
      const [properties, users] = await Promise.all([
        dataService.getProperties({ status: "active", featured: true }),
        dataService.getUsers(),
      ])

      // Simple recommendation: show featured properties
      setRecommendations(properties.slice(0, 3))
      setSellers(users.filter((u) => u.role === "seller"))
    } catch (error) {
      console.error("Failed to load recommendations:", error)
    } finally {
      setLoading(false)
    }
  }

  const getSeller = (sellerId: string) => {
    return sellers.find((seller) => seller.id === sellerId)
  }

  if (user?.role !== "customer") return null

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            Recommended for You
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {[1, 2].map((i) => (
              <div key={i} className="h-32 bg-muted rounded animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          Recommended for You
        </CardTitle>
        <CardDescription>Featured properties you might be interested in</CardDescription>
      </CardHeader>
      <CardContent>
        {recommendations.length === 0 ? (
          <div className="text-center py-6">
            <Sparkles className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-4">No recommendations available</p>
            <Link href="/properties">
              <Button variant="outline" size="sm" className="bg-transparent">
                Browse All Properties
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {recommendations.slice(0, 2).map((property) => (
              <div key={property.id} className="border rounded-lg p-2">
                <PropertyCard
                  property={property}
                  seller={getSeller(property.sellerId)}
                  onView={(p) => router.push(`/properties/${p.id}`)}
                />
              </div>
            ))}
            <Link href="/properties">
              <Button variant="outline" className="w-full bg-transparent">
                View All Properties
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
