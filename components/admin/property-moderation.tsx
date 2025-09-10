"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Search, Check, X, Eye } from "lucide-react"
import { dataService } from "@/lib/data-service"
import type { Property, User } from "@/lib/types"
import Image from "next/image"

export function PropertyModeration() {
  const [properties, setProperties] = useState<Property[]>([])
  const [sellers, setSellers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [propertiesData, usersData] = await Promise.all([dataService.getProperties(), dataService.getUsers()])

      setProperties(propertiesData)
      setSellers(usersData.filter((u) => u.role === "seller"))
    } catch (error) {
      console.error("Failed to load properties:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (propertyId: string) => {
    try {
      await dataService.updateProperty(propertyId, { status: "active" })
      setProperties((prev) => prev.map((p) => (p.id === propertyId ? { ...p, status: "active" as const } : p)))
    } catch (error) {
      console.error("Failed to approve property:", error)
    }
  }

  const handleReject = async (propertyId: string) => {
    try {
      await dataService.updateProperty(propertyId, { status: "draft" })
      setProperties((prev) => prev.map((p) => (p.id === propertyId ? { ...p, status: "draft" as const } : p)))
    } catch (error) {
      console.error("Failed to reject property:", error)
    }
  }

  const getSeller = (sellerId: string) => {
    return sellers.find((seller) => seller.id === sellerId)
  }

  const filteredProperties = properties.filter((property) => {
    const seller = getSeller(property.sellerId)
    const matchesSearch =
      !searchTerm ||
      property.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      property.location.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller?.name.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || property.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const getStatusColor = (status: Property["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "sold":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
      case "draft":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(price)
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Property Moderation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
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
        <CardTitle>Property Moderation</CardTitle>
        <CardDescription>Review and moderate property listings</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Filters */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search properties..."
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
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results */}
        <div className="mb-4">
          <p className="text-sm text-muted-foreground">
            Showing {filteredProperties.length} of {properties.length} properties
          </p>
        </div>

        {/* Properties List */}
        <div className="space-y-4">
          {filteredProperties.map((property) => {
            const seller = getSeller(property.sellerId)
            const primaryImage = property.images.exterior[0] || property.images.interior[0]

            return (
              <div key={property.id} className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-muted">
                  {primaryImage ? (
                    <Image
                      src={primaryImage || "/placeholder.svg"}
                      alt={property.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">No Image</div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium truncate">{property.title}</h4>
                      <p className="text-sm text-muted-foreground">
                        {property.location.city}, {property.location.state}
                      </p>
                      <p className="text-lg font-semibold text-primary">{formatPrice(property.price)}</p>
                      {seller && <p className="text-xs text-muted-foreground">Listed by {seller.name}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(property.status)} variant="secondary">
                        {property.status}
                      </Badge>
                      {property.featured && (
                        <Badge variant="default" className="bg-accent text-accent-foreground">
                          Featured
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <Button variant="outline" size="sm" className="bg-transparent">
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    {property.status === "draft" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleApprove(property.id)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReject(property.id)}
                          className="bg-transparent text-destructive hover:text-destructive"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                    {property.status === "active" && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleReject(property.id)}
                        className="bg-transparent text-destructive hover:text-destructive"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Suspend
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </CardContent>
    </Card>
  )
}
