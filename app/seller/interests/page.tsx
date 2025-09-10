"use client"

import { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { InterestCard } from "@/components/interests/interest-card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Building2, Search, Users } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data-service"
import type { Interest, Property, User } from "@/lib/types"
import Link from "next/link"

function InterestsContent() {
  const { user, logout } = useAuth()
  const [interests, setInterests] = useState<Interest[]>([])
  const [properties, setProperties] = useState<Property[]>([])
  const [customers, setCustomers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    loadData()
  }, [user])

  const loadData = async () => {
    if (!user) return

    try {
      const [interestsData, propertiesData, usersData] = await Promise.all([
        dataService.getInterests({ sellerId: user.id }),
        dataService.getProperties({ sellerId: user.id }),
        dataService.getUsers(),
      ])

      setInterests(interestsData)
      setProperties(propertiesData)
      setCustomers(usersData.filter((u) => u.role === "customer"))
    } catch (error) {
      console.error("Failed to load data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (interestId: string, status: Interest["status"]) => {
    try {
      // In a real app, you'd have an updateInterest method
      // For now, we'll simulate it by updating the local state
      setInterests((prev) => prev.map((interest) => (interest.id === interestId ? { ...interest, status } : interest)))
    } catch (error) {
      console.error("Failed to update interest status:", error)
    }
  }

  const getProperty = (propertyId: string) => {
    return properties.find((p) => p.id === propertyId)
  }

  const getCustomer = (customerId: string) => {
    return customers.find((c) => c.id === customerId)
  }

  const filteredInterests = interests.filter((interest) => {
    const property = getProperty(interest.propertyId)
    const customer = getCustomer(interest.customerId)

    const matchesSearch =
      !searchTerm ||
      property?.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer?.email.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || interest.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading interests...</p>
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
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">Customer Interests</h2>
          <p className="text-muted-foreground">Manage customer inquiries for your properties</p>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by property or customer..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        <div className="mb-6">
          <p className="text-muted-foreground">
            Showing {filteredInterests.length} of {interests.length} interests
          </p>
        </div>

        {/* Interests List */}
        {filteredInterests.length === 0 ? (
          <div className="text-center py-12">
            <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No interests found</h3>
            <p className="text-muted-foreground mb-4">
              {interests.length === 0
                ? "When customers express interest in your properties, they'll appear here"
                : "Try adjusting your search filters"}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredInterests.map((interest) => (
              <InterestCard
                key={interest.id}
                interest={interest}
                property={getProperty(interest.propertyId)}
                customer={getCustomer(interest.customerId)}
                showProperty
                showCustomer
                onUpdateStatus={handleUpdateStatus}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default function InterestsPage() {
  return (
    <ProtectedRoute requiredRole="seller">
      <InterestsContent />
    </ProtectedRoute>
  )
}
