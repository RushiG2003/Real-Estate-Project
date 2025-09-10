export interface User {
  id: string
  email: string
  name: string
  role: "seller" | "customer" | "admin"
  phone?: string
  createdAt: Date
  updatedAt: Date
}

export interface Property {
  id: string
  sellerId: string
  title: string
  description: string
  price: number
  location: {
    address: string
    city: string
    state: string
    zipCode: string
    coordinates?: {
      lat: number
      lng: number
    }
  }
  details: {
    bedrooms: number
    bathrooms: number
    squareFeet: number
    lotSize?: number
    yearBuilt?: number
    propertyType: "house" | "apartment" | "condo" | "townhouse" | "land"
  }
  images: {
    interior: string[]
    exterior: string[]
    balcony: string[]
  }
  status: "active" | "pending" | "sold" | "draft"
  featured: boolean
  createdAt: Date
  updatedAt: Date
}

export interface Interest {
  id: string
  customerId: string
  propertyId: string
  message?: string
  contactPreference: "email" | "phone" | "both"
  status: "pending" | "contacted" | "scheduled" | "closed"
  createdAt: Date
}

export interface Notification {
  id: string
  userId: string
  type: "new_interest" | "property_update" | "system"
  title: string
  message: string
  read: boolean
  createdAt: Date
}
