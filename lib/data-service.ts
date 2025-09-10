import type { User, Property, Interest, Notification } from "./types"
import { mockUsers, mockProperties, mockInterests, mockNotifications } from "./mock-data"

// Mock data service - replace with real database calls later
class DataService {
  private users: User[] = [...mockUsers]
  private properties: Property[] = [...mockProperties]
  private interests: Interest[] = [...mockInterests]
  private notifications: Notification[] = [...mockNotifications]

  // User methods
  async getUsers(): Promise<User[]> {
    return this.users
  }

  async getUserById(id: string): Promise<User | null> {
    return this.users.find((user) => user.id === id) || null
  }

  async getUserByEmail(email: string): Promise<User | null> {
    return this.users.find((user) => user.email === email) || null
  }

  async createUser(userData: Omit<User, "id" | "createdAt" | "updatedAt">): Promise<User> {
    const newUser: User = {
      ...userData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.users.push(newUser)
    return newUser
  }

  // Property methods
  async getProperties(filters?: {
    sellerId?: string
    status?: Property["status"]
    featured?: boolean
  }): Promise<Property[]> {
    let filtered = this.properties

    if (filters?.sellerId) {
      filtered = filtered.filter((p) => p.sellerId === filters.sellerId)
    }
    if (filters?.status) {
      filtered = filtered.filter((p) => p.status === filters.status)
    }
    if (filters?.featured !== undefined) {
      filtered = filtered.filter((p) => p.featured === filters.featured)
    }

    return filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  async getPropertyById(id: string): Promise<Property | null> {
    return this.properties.find((property) => property.id === id) || null
  }

  async createProperty(propertyData: Omit<Property, "id" | "createdAt" | "updatedAt">): Promise<Property> {
    const newProperty: Property = {
      ...propertyData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    this.properties.push(newProperty)
    return newProperty
  }

  async updateProperty(id: string, updates: Partial<Property>): Promise<Property | null> {
    const index = this.properties.findIndex((p) => p.id === id)
    if (index === -1) return null

    this.properties[index] = {
      ...this.properties[index],
      ...updates,
      updatedAt: new Date(),
    }
    return this.properties[index]
  }

  async deleteProperty(id: string): Promise<boolean> {
    const index = this.properties.findIndex((p) => p.id === id)
    if (index === -1) return false

    this.properties.splice(index, 1)
    return true
  }

  // Interest methods
  async getInterests(filters?: {
    customerId?: string
    propertyId?: string
    sellerId?: string
  }): Promise<Interest[]> {
    let filtered = this.interests

    if (filters?.customerId) {
      filtered = filtered.filter((i) => i.customerId === filters.customerId)
    }
    if (filters?.propertyId) {
      filtered = filtered.filter((i) => i.propertyId === filters.propertyId)
    }
    if (filters?.sellerId) {
      // Get properties by seller, then filter interests
      const sellerProperties = this.properties.filter((p) => p.sellerId === filters.sellerId)
      const propertyIds = sellerProperties.map((p) => p.id)
      filtered = filtered.filter((i) => propertyIds.includes(i.propertyId))
    }

    return filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  async createInterest(interestData: Omit<Interest, "id" | "createdAt">): Promise<Interest> {
    const newInterest: Interest = {
      ...interestData,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    this.interests.push(newInterest)

    // Create notification for seller
    const property = await this.getPropertyById(interestData.propertyId)
    if (property) {
      const customer = await this.getUserById(interestData.customerId)
      await this.createNotification({
        userId: property.sellerId,
        type: "new_interest",
        title: "New Interest in Your Property",
        message: `${customer?.name || "Someone"} has expressed interest in ${property.title}`,
        read: false,
      })
    }

    return newInterest
  }

  // Notification methods
  async getNotifications(userId: string): Promise<Notification[]> {
    return this.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
  }

  async createNotification(notificationData: Omit<Notification, "id" | "createdAt">): Promise<Notification> {
    const newNotification: Notification = {
      ...notificationData,
      id: Date.now().toString(),
      createdAt: new Date(),
    }
    this.notifications.push(newNotification)
    return newNotification
  }

  async markNotificationAsRead(id: string): Promise<boolean> {
    const notification = this.notifications.find((n) => n.id === id)
    if (!notification) return false

    notification.read = true
    return true
  }
}

export const dataService = new DataService()
