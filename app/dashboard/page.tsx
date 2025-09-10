"use client"

import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { useAuth } from "@/lib/auth-context"
import { StatsCard } from "@/components/dashboard/stats-card"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { PropertyRecommendations } from "@/components/dashboard/property-recommendations"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, LogOut, Plus, Users, TrendingUp, Eye, Heart, DollarSign, Shield } from "lucide-react"
import { dataService } from "@/lib/data-service"
import Link from "next/link"

function DashboardContent() {
  const { user, logout } = useAuth()
  const [stats, setStats] = useState({
    totalProperties: 0,
    activeProperties: 0,
    totalInterests: 0,
    pendingInterests: 0,
    totalValue: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadStats()
  }, [user])

  const loadStats = async () => {
    if (!user) return

    try {
      if (user.role === "seller") {
        const [properties, interests] = await Promise.all([
          dataService.getProperties({ sellerId: user.id }),
          dataService.getInterests({ sellerId: user.id }),
        ])

        const activeProperties = properties.filter((p) => p.status === "active")
        const pendingInterests = interests.filter((i) => i.status === "pending")
        const totalValue = properties.reduce((sum, p) => sum + p.price, 0)

        setStats({
          totalProperties: properties.length,
          activeProperties: activeProperties.length,
          totalInterests: interests.length,
          pendingInterests: pendingInterests.length,
          totalValue,
        })
      } else {
        const interests = await dataService.getInterests({ customerId: user.id })
        const pendingInterests = interests.filter((i) => i.status === "pending")

        setStats({
          totalProperties: 0,
          activeProperties: 0,
          totalInterests: interests.length,
          pendingInterests: pendingInterests.length,
          totalValue: 0,
        })
      }
    } catch (error) {
      console.error("Failed to load stats:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount)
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
              {user?.role === "admin" && (
                <Link href="/admin">
                  <Button variant="ghost" size="sm">
                    <Shield className="h-4 w-4 mr-2" />
                    Admin Panel
                  </Button>
                </Link>
              )}
              <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Dashboard Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold mb-2">
            {user?.role === "admin"
              ? "Admin Dashboard"
              : user?.role === "seller"
                ? "Seller Dashboard"
                : "Customer Dashboard"}
          </h2>
          <p className="text-muted-foreground">
            {user?.role === "admin"
              ? "Manage the platform and monitor system performance"
              : user?.role === "seller"
                ? "Manage your property listings and track customer interest"
                : "Browse properties and track your interests"}
          </p>
        </div>

        {!loading && user?.role !== "admin" && (
          <div className="mb-8">
            {user?.role === "seller" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                  title="Total Properties"
                  value={stats.totalProperties}
                  description="All your listings"
                  icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
                />
                <StatsCard
                  title="Active Listings"
                  value={stats.activeProperties}
                  description="Currently available"
                  icon={<Eye className="h-4 w-4 text-muted-foreground" />}
                />
                <StatsCard
                  title="Total Interests"
                  value={stats.totalInterests}
                  description="Customer inquiries"
                  icon={<Heart className="h-4 w-4 text-muted-foreground" />}
                />
                <StatsCard
                  title="Portfolio Value"
                  value={formatCurrency(stats.totalValue)}
                  description="Combined listing value"
                  icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
                />
              </div>
            ) : (
              <NeonCustomerGrid
                stats={{
                  viewed: 12,
                  interests: stats.totalInterests,
                  pending: stats.pendingInterests,
                  saved: 3,
                }}
              />
            )}
          </div>
        )}

        {user?.role === "admin" ? (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Admin Panel
                </CardTitle>
                <CardDescription>Access full platform management tools</CardDescription>
              </CardHeader>
              <CardContent>
                <Link href="/admin">
                  <Button className="w-full">Open Admin Panel</Button>
                </Link>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Platform Overview
                </CardTitle>
                <CardDescription>Quick platform statistics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Total Users</span>
                    <span className="font-medium">156</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Active Properties</span>
                    <span className="font-medium">89</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Pending Reviews</span>
                    <span className="font-medium text-yellow-600">3</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Main Actions */}
            <div className="lg:col-span-2 space-y-6">
              {user?.role === "seller" ? (
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Plus className="h-5 w-5" />
                        Add New Property
                      </CardTitle>
                      <CardDescription>Create a new property listing with photos and details</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Link href="/seller/properties/new">
                        <Button className="w-full">Create Listing</Button>
                      </Link>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        My Properties
                      </CardTitle>
                      <CardDescription>View and manage your existing property listings</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Link href="/seller/properties">
                        <Button variant="outline" className="w-full bg-transparent">
                          View Properties ({stats.totalProperties})
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        Customer Interest
                      </CardTitle>
                      <CardDescription>Track and respond to customer inquiries</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Link href="/seller/interests">
                        <Button variant="outline" className="w-full bg-transparent">
                          View Interests ({stats.pendingInterests} pending)
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Analytics
                      </CardTitle>
                      <CardDescription>View performance metrics and insights</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button variant="outline" className="w-full bg-transparent" disabled>
                        Coming Soon
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="neon-panel np-blue">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        Browse Properties
                      </CardTitle>
                      <CardDescription>Explore available properties in your area</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Link href="/properties">
                        <Button className="w-full">Browse Now</Button>
                      </Link>
                    </CardContent>
                  </Card>

                  <Card className="neon-panel np-pink">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5" />
                        My Interests
                      </CardTitle>
                      <CardDescription>View properties you've expressed interest in</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Link href="/customer/interests">
                        <Button variant="outline" className="w-full bg-transparent">
                          View Interests ({stats.totalInterests})
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </div>
              )}

              <RecentActivity />
            </div>

            {/* Right Column - Sidebar */}
            <div className="space-y-6">
              <QuickActions />

              {user?.role === "customer" && <PropertyRecommendations />}

              {user?.role === "seller" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Summary</CardTitle>
                    <CardDescription>Your listing performance this month</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Active Listings</span>
                      <span className="font-medium">{stats.activeProperties}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">New Interests</span>
                      <span className="font-medium">{stats.pendingInterests}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Response Rate</span>
                      <span className="font-medium">85%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Avg. Response Time</span>
                      <span className="font-medium">2.3 hours</span>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  )
}

function NeonCustomerGrid({
  stats,
}: {
  stats: { viewed: number; interests: number; pending: number; saved: number }
}) {
  const [hovered, setHovered] = useState<number | null>(null)

  const items = [
    {
      title: "Properties Viewed",
      value: String(stats.viewed),
      description: "This month",
      color: "blue" as const,
      icon: <Eye className="h-5 w-5" />,
    },
    {
      title: "Interests Sent",
      value: String(stats.interests),
      description: "Total inquiries",
      color: "pink" as const,
      icon: <Heart className="h-5 w-5" />,
    },
    {
      title: "Pending Responses",
      value: String(stats.pending),
      description: "Awaiting seller contact",
      color: "green" as const,
      icon: <Users className="h-5 w-5" />,
    },
    {
      title: "Saved Searches",
      value: String(stats.saved),
      description: "Active alerts",
      color: "blue" as const,
      icon: <TrendingUp className="h-5 w-5" />,
    },
  ]

  return (
    <section aria-label="Customer Dashboard" className="neon-dashboard">
      <h3 className="sr-only">Customer Dashboard</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {items.map((item, idx) => {
          const isHovered = hovered === idx
          const isDimmed = hovered !== null && hovered !== idx
          const colorGlow =
            item.color === "blue"
              ? "glow-blue"
              : item.color === "pink"
                ? "glow-pink"
                : "glow-green"

          return (
            <div
              key={item.title}
              className={cn(
                "neon-card group transition-transform duration-300",
                isHovered && "scale-[1.03]",
                isDimmed && "opacity-60 blur-[2px]"
              )}
              onMouseEnter={() => setHovered(idx)}
              onMouseLeave={() => setHovered(null)}
              role="button"
              tabIndex={0}
            >
              <div className={cn("neon-card-inner", isHovered && colorGlow)}>
                <div className="flex items-center justify-between mb-3">
                  <div
                    className={cn(
                      "icon-wrap transition-transform duration-300",
                      isHovered && "scale-110"
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex items-center justify-center w-10 h-10 rounded-md border",
                        colorGlow,
                        "icon-pulse"
                      )}
                      aria-hidden
                    >
                      {item.icon}
                    </span>
                  </div>
                </div>
                <div className="space-y-1">
                  <p className="text-[13px] text-muted-foreground">{item.title}</p>
                  <p className="text-2xl font-semibold tracking-tight">{item.value}</p>
                  <p className="text-xs text-muted-foreground/80">{item.description}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
