"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { cn } from "@/lib/utils"
import { PropertyCard } from "@/components/properties/property-card"
import { PropertyFilters, type PropertyFilters as PropertyFiltersType } from "@/components/properties/property-filters"
import { PropertyMap } from "@/components/properties/property-map"
import { Button } from "@/components/ui/button"
import { Building2, LogOut } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data-service"
import type { Property, User } from "@/lib/types"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"

export default function PropertiesPage() {
  const { user, logout } = useAuth()
  const router = useRouter()
  const [properties, setProperties] = useState<Property[]>([])
  const [sellers, setSellers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState<PropertyFiltersType>({
    search: "",
    minPrice: 0,
    maxPrice: 100000000,
    bedrooms: "any",
    bathrooms: "any",
    propertyType: "any",
    city: "",
    state: "",
  })
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    loadData()
  }, [])

  // Initialize filters from URL on mount and when searchParams change
  useEffect(() => {
    const params = new URLSearchParams(searchParams?.toString())
    // Nearby: prompt geolocation once and store coords temporarily
    const nearby = params.get("nearby") === "1"
    if (nearby && typeof window !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords
          // Simple heuristic: prioritize properties within ~500km by state match via mock data
          // Since mock data has city/state only, we just prefill state filter to closest from user
          // For demo, set city empty to broaden results
          // In a real app, reverse geocode here
        },
        () => {},
        { enableHighAccuracy: true, timeout: 5000 }
      )
    }
    const urlFilters: PropertyFiltersType = {
      search: params.get("q") || "",
      minPrice: Number(params.get("min")) || 0,
      maxPrice: Number(params.get("max")) || 100000000,
      bedrooms: params.get("beds") || "any",
      bathrooms: params.get("baths") || "any",
      propertyType: params.get("type") || "any",
      city: params.get("city") || "",
      state: params.get("state") || "",
    }
    // Trending preset
    if (params.get("trending") === "1") {
      urlFilters.bedrooms = urlFilters.bedrooms === "any" ? "3" : urlFilters.bedrooms
      urlFilters.minPrice = Math.max(urlFilters.minPrice, 10000000)
    }
    // Rentals preset
    if (params.get("type") === "apartment") {
      urlFilters.propertyType = "apartment"
    }
    setFilters((prev) => {
      const changed = JSON.stringify(prev) !== JSON.stringify(urlFilters)
      return changed ? urlFilters : prev
    })
  }, [searchParams])

  // Debounced URL sync on filters change
  useEffect(() => {
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    debounceTimerRef.current = setTimeout(() => {
      const params = new URLSearchParams()
      if (filters.search) params.set("q", filters.search)
      if (filters.minPrice && filters.minPrice !== 0) params.set("min", String(filters.minPrice))
      if (filters.maxPrice && filters.maxPrice !== 100000000) params.set("max", String(filters.maxPrice))
      if (filters.bedrooms !== "any") params.set("beds", String(filters.bedrooms))
      if (filters.bathrooms !== "any") params.set("baths", String(filters.bathrooms))
      if (filters.propertyType !== "any") params.set("type", filters.propertyType)
      if (filters.city) params.set("city", filters.city)
      if (filters.state) params.set("state", filters.state)
      const query = params.toString()
      const url = query ? `/properties?${query}` : "/properties"
      router.replace(url)
    }, 350)
    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    }
  }, [filters, router])

  const loadData = async () => {
    try {
      const [propertiesData, usersData] = await Promise.all([
        dataService.getProperties({ status: "active" }),
        dataService.getUsers(),
      ])
      setProperties(propertiesData)
      setSellers(usersData.filter((u) => u.role === "seller"))
    } catch (error) {
      console.error("Failed to load data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  const filteredProperties = properties.filter((property) => {
    // Search filter
    const searchTerm = filters.search.toLowerCase()
    const matchesSearch =
      !searchTerm ||
      property.title.toLowerCase().includes(searchTerm) ||
      property.description.toLowerCase().includes(searchTerm) ||
      property.location.city.toLowerCase().includes(searchTerm) ||
      property.location.state.toLowerCase().includes(searchTerm)

    // Price filter
    const matchesPrice = property.price >= filters.minPrice && property.price <= filters.maxPrice

    // Bedrooms filter
    const matchesBedrooms = filters.bedrooms === "any" || property.details.bedrooms >= Number.parseInt(filters.bedrooms)

    // Bathrooms filter
    const matchesBathrooms =
      filters.bathrooms === "any" || property.details.bathrooms >= Number.parseInt(filters.bathrooms)

    // Property type filter
    const matchesType = filters.propertyType === "any" || property.details.propertyType === filters.propertyType

    // Trending flag: boost featured properties, but we still filter via simple rule in URL init above

    // Location filters
    const matchesCity = !filters.city || property.location.city.toLowerCase().includes(filters.city.toLowerCase())
    const matchesState = !filters.state || property.location.state.toLowerCase().includes(filters.state.toLowerCase())

    return (
      matchesSearch && matchesPrice && matchesBedrooms && matchesBathrooms && matchesType && matchesCity && matchesState
    )
  })

  const getSeller = (sellerId: string) => {
    return sellers.find((seller) => seller.id === sellerId)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading properties...</p>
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
            <Link href="/" className="flex items-center gap-2">
              <Building2 className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">RealEstate Pro</h1>
            </Link>
            <div className="flex items-center gap-4">
              {user ? (
                <>
                  <Link href="/dashboard">
                    <Button variant="ghost" size="sm">
                      Dashboard
                    </Button>
                  </Link>
                  <span className="text-sm text-muted-foreground">Welcome, {user.name}</span>
                  <Button variant="ghost" size="sm" onClick={handleLogout}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <>
                  <Link href="/auth/login">
                    <Button variant="ghost">Sign In</Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button>Get Started</Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Browse Properties</h2>
          <p className="text-muted-foreground">
            Discover your perfect home from our collection of {properties.length} available properties
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <PropertyFilters
            value={filters}
            onFiltersChange={setFilters}
            showFilters={showFilters}
            onToggleFilters={() => setShowFilters(!showFilters)}
          />
        </div>

        {/* Results + Map */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="mb-6">
              <p className="text-muted-foreground">
                Showing {filteredProperties.length} of {properties.length} properties
              </p>
            </div>
            {filteredProperties.length === 0 ? (
              <div className="text-center py-12">
                <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No properties found</h3>
                <p className="text-muted-foreground mb-4">Try adjusting your search filters to find more properties</p>
                <Button onClick={() => setShowFilters(true)}>Adjust Filters</Button>
              </div>
            ) : (
              <NeonPropertyGrid
                properties={filteredProperties}
                getSeller={getSeller}
                onView={(p) => router.push(`/properties/${p.id}`)}
              />
            )}
          </div>
          <div className="hidden lg:block">
            <div className="aspect-square">
              <PropertyMap properties={filteredProperties} />
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function NeonPropertyGrid({
  properties,
  getSeller,
  onView,
}: {
  properties: Property[]
  getSeller: (sellerId: string) => User | undefined
  onView: (p: Property) => void
}) {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
      {properties.map((property) => {
        const isHovered = hovered === property.id
        const isDimmed = hovered !== null && hovered !== property.id
        return (
          <div
            key={property.id}
            className={cn("transition duration-300", isHovered && "scale-[1.01]", isDimmed && "opacity-60 blur-[2px]")}
            onMouseEnter={() => setHovered(property.id)}
            onMouseLeave={() => setHovered(null)}
          >
            <PropertyCard property={property} seller={getSeller(property.sellerId)} onView={onView} />
          </div>
        )
      })}
    </div>
  )
}
