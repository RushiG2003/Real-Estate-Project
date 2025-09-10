"use client"

import type { Property, User } from "@/lib/types"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Bed, Bath, Square, MapPin, Edit, Trash2, Eye } from "lucide-react"
import Image from "next/image"

interface PropertyCardProps {
  property: Property
  seller?: User
  showActions?: boolean
  onEdit?: (property: Property) => void
  onDelete?: (property: Property) => void
  onView?: (property: Property) => void
}

export function PropertyCard({ property, seller, showActions, onEdit, onDelete, onView }: PropertyCardProps) {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price)
  }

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

  const primaryImage = property.images.exterior[0] || property.images.interior[0] || "/modern-house-exterior.png"

  return (
    <Card className="overflow-hidden transition-transform duration-300 hover:scale-[1.02] hover:shadow-xl neon-card">
      <div className="relative">
        <Image
          src={primaryImage || "/placeholder.svg"}
          alt={property.title}
          width={300}
          height={200}
          className="w-full h-48 object-cover will-fade"
        />
        <div className="absolute top-2 left-2 flex gap-2">
          <Badge className={getStatusColor(property.status)} variant="secondary">
            {property.status}
          </Badge>
          {property.featured && (
            <Badge variant="default" className="bg-accent text-accent-foreground glow-pink">
              Featured
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="p-4 neon-card-inner">
        <div className="space-y-2">
          <h3 className="font-semibold text-lg line-clamp-1">{property.title}</h3>
          <p className="text-2xl font-bold text-primary">{formatPrice(property.price)}</p>
          <div className="flex items-center text-sm text-muted-foreground">
            <span className="mr-2 inline-flex items-center justify-center w-6 h-6 rounded-md border glow-blue">
              <MapPin className="h-3.5 w-3.5" />
            </span>
            <span className="line-clamp-1">
              {property.location.city}, {property.location.state}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md border glow-pink">
              <Bed className="h-3.5 w-3.5" />
            </span>
            <span>{property.details.bedrooms} bed</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md border glow-blue">
              <Bath className="h-3.5 w-3.5" />
            </span>
            <span>{property.details.bathrooms} bath</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded-md border glow-green">
              <Square className="h-3.5 w-3.5" />
            </span>
            <span>{property.details.squareFeet.toLocaleString()} sqft</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{property.description}</p>

        {seller && (
          <div className="mt-3 pt-3 border-t">
            <p className="text-sm text-muted-foreground">Listed by {seller.name}</p>
          </div>
        )}
      </CardContent>

      {showActions && (
        <CardFooter className="p-4 pt-0 flex gap-2">
          <Button variant="outline" size="sm" onClick={() => onView?.(property)} className="flex-1 bg-transparent neon-btn">
            <Eye className="h-4 w-4 mr-1" />
            View
          </Button>
          <Button variant="outline" size="sm" onClick={() => onEdit?.(property)} className="flex-1 bg-transparent neon-btn">
            <Edit className="h-4 w-4 mr-1" />
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete?.(property)}
            className="flex-1 bg-transparent text-destructive hover:text-destructive neon-btn"
          >
            <Trash2 className="h-4 w-4 mr-1" />
            Delete
          </Button>
        </CardFooter>
      )}
    </Card>
  )
}
