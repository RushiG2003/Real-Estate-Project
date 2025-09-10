"use client"

import { useState, useEffect } from "react"
import { StatsCard } from "@/components/dashboard/stats-card"
import { Users, Building2, Heart, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react"
import { dataService } from "@/lib/data-service"

export function AdminStats() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalSellers: 0,
    totalCustomers: 0,
    totalProperties: 0,
    activeProperties: 0,
    pendingProperties: 0,
    totalInterests: 0,
    pendingInterests: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [])

  const loadStats = async () => {
    try {
      const [users, properties, interests] = await Promise.all([
        dataService.getUsers(),
        dataService.getProperties(),
        dataService.getInterests({}),
      ])

      const sellers = users.filter((u) => u.role === "seller")
      const customers = users.filter((u) => u.role === "customer")
      const activeProperties = properties.filter((p) => p.status === "active")
      const pendingProperties = properties.filter((p) => p.status === "draft")
      const pendingInterests = interests.filter((i) => i.status === "pending")

      setStats({
        totalUsers: users.length,
        totalSellers: sellers.length,
        totalCustomers: customers.length,
        totalProperties: properties.length,
        activeProperties: activeProperties.length,
        pendingProperties: pendingProperties.length,
        totalInterests: interests.length,
        pendingInterests: pendingInterests.length,
      })
    } catch (error) {
      console.error("Failed to load admin stats:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div key={i} className="h-32 bg-muted rounded animate-pulse" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatsCard
        title="Total Users"
        value={stats.totalUsers}
        description="Platform users"
        icon={<Users className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Sellers"
        value={stats.totalSellers}
        description="Property sellers"
        icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Customers"
        value={stats.totalCustomers}
        description="Property buyers"
        icon={<Users className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Total Properties"
        value={stats.totalProperties}
        description="All listings"
        icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Active Properties"
        value={stats.activeProperties}
        description="Live listings"
        icon={<CheckCircle className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Pending Review"
        value={stats.pendingProperties}
        description="Awaiting approval"
        icon={<AlertTriangle className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Total Interests"
        value={stats.totalInterests}
        description="Customer inquiries"
        icon={<Heart className="h-4 w-4 text-muted-foreground" />}
      />
      <StatsCard
        title="Pending Interests"
        value={stats.pendingInterests}
        description="Awaiting response"
        icon={<TrendingUp className="h-4 w-4 text-muted-foreground" />}
      />
    </div>
  )
}
