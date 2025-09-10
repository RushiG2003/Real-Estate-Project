"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, Building2, Eye, Calendar } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data-service"
import Link from "next/link"

interface ActivityItem {
  id: string
  type: "interest" | "property" | "notification"
  title: string
  description: string
  timestamp: Date
  icon: React.ReactNode
  link?: string
}

export function RecentActivity() {
  const { user } = useAuth()
  const [activities, setActivities] = useState<ActivityItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadActivities()
  }, [user])

  const loadActivities = async () => {
    if (!user) return

    try {
      const [interests, properties, notifications] = await Promise.all([
        user.role === "seller"
          ? dataService.getInterests({ sellerId: user.id })
          : dataService.getInterests({ customerId: user.id }),
        user.role === "seller"
          ? dataService.getProperties({ sellerId: user.id })
          : dataService.getProperties({ status: "active" }),
        dataService.getNotifications(user.id),
      ])

      const activityItems: ActivityItem[] = []

      // Add recent interests
      interests.slice(0, 3).forEach((interest) => {
        const property = properties.find((p) => p.id === interest.propertyId)
        if (property) {
          activityItems.push({
            id: `interest-${interest.id}`,
            type: "interest",
            title: user.role === "seller" ? "New Interest Received" : "Interest Expressed",
            description: `${user.role === "seller" ? "Customer interested in" : "You expressed interest in"} ${property.title}`,
            timestamp: interest.createdAt,
            icon: <Heart className="h-4 w-4 text-red-500" />,
            link: user.role === "seller" ? "/seller/interests" : "/customer/interests",
          })
        }
      })

      // Add recent properties (for sellers)
      if (user.role === "seller") {
        properties.slice(0, 2).forEach((property) => {
          activityItems.push({
            id: `property-${property.id}`,
            type: "property",
            title: "Property Listed",
            description: `${property.title} was added to your listings`,
            timestamp: property.createdAt,
            icon: <Building2 className="h-4 w-4 text-primary" />,
            link: `/properties/${property.id}`,
          })
        })
      }

      // Add notifications
      notifications.slice(0, 2).forEach((notification) => {
        activityItems.push({
          id: `notification-${notification.id}`,
          type: "notification",
          title: notification.title,
          description: notification.message,
          timestamp: notification.createdAt,
          icon: <Eye className="h-4 w-4 text-blue-500" />,
        })
      })

      // Sort by timestamp and take the most recent 5
      activityItems.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      setActivities(activityItems.slice(0, 5))
    } catch (error) {
      console.error("Failed to load activities:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                <div className="flex-1 space-y-1">
                  <div className="h-4 bg-muted rounded animate-pulse" />
                  <div className="h-3 bg-muted rounded w-2/3 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Your latest updates and interactions</CardDescription>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-6">
            <Calendar className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-muted">{activity.icon}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium truncate">{activity.title}</p>
                    <span className="text-xs text-muted-foreground">
                      {new Date(activity.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{activity.description}</p>
                  {activity.link && (
                    <Link href={activity.link}>
                      <Button variant="ghost" size="sm" className="h-auto p-0 text-xs text-primary">
                        View Details
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
