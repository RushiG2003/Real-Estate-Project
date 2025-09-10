"use client"

import type { Interest, Property, User } from "@/lib/types"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Phone, Mail, MessageSquare, Calendar, MapPin } from "lucide-react"
import Link from "next/link"

interface InterestCardProps {
  interest: Interest
  property?: Property
  customer?: User
  showProperty?: boolean
  showCustomer?: boolean
  onUpdateStatus?: (interestId: string, status: Interest["status"]) => void
}

export function InterestCard({
  interest,
  property,
  customer,
  showProperty = false,
  showCustomer = false,
  onUpdateStatus,
}: InterestCardProps) {
  const getStatusColor = (status: Interest["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "contacted":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "scheduled":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      case "closed":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  const getContactIcon = (preference: Interest["contactPreference"]) => {
    switch (preference) {
      case "email":
        return <Mail className="h-4 w-4" />
      case "phone":
        return <Phone className="h-4 w-4" />
      case "both":
        return <MessageSquare className="h-4 w-4" />
      default:
        return <MessageSquare className="h-4 w-4" />
    }
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            {showProperty && property && (
              <div>
                <CardTitle className="text-lg">
                  <Link href={`/properties/${property.id}`} className="hover:text-primary">
                    {property.title}
                  </Link>
                </CardTitle>
                <div className="flex items-center text-sm text-muted-foreground">
                  <MapPin className="h-3 w-3 mr-1" />
                  {property.location.city}, {property.location.state}
                </div>
              </div>
            )}
            {showCustomer && customer && (
              <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>{customer.name.charAt(0).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{customer.name}</CardTitle>
                  <CardDescription>{customer.email}</CardDescription>
                </div>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Badge className={getStatusColor(interest.status)} variant="secondary">
              {interest.status}
            </Badge>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {interest.message && (
          <div>
            <h4 className="font-medium mb-2">Message</h4>
            <p className="text-sm text-muted-foreground bg-muted p-3 rounded">{interest.message}</p>
          </div>
        )}

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-muted-foreground">
            {getContactIcon(interest.contactPreference)}
            <span className="capitalize">{interest.contactPreference} preferred</span>
          </div>
          <div className="flex items-center gap-1 text-muted-foreground">
            <Calendar className="h-3 w-3" />
            <span>{new Date(interest.createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {customer && (
          <div className="text-sm text-muted-foreground">
            <p>Contact: {customer.email}</p>
            {customer.phone && <p>Phone: {customer.phone}</p>}
          </div>
        )}

        {onUpdateStatus && interest.status === "pending" && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onUpdateStatus(interest.id, "contacted")}
              className="flex-1 bg-transparent"
            >
              Mark Contacted
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onUpdateStatus(interest.id, "scheduled")}
              className="flex-1 bg-transparent"
            >
              Mark Scheduled
            </Button>
          </div>
        )}

        {onUpdateStatus && interest.status !== "closed" && interest.status !== "pending" && (
          <div className="flex gap-2 pt-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onUpdateStatus(interest.id, "closed")}
              className="w-full bg-transparent"
            >
              Mark Closed
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
