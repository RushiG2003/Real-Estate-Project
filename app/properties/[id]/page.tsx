"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { PropertyGallery } from "@/components/properties/property-gallery"
import { InterestForm } from "@/components/interests/interest-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Building2, LogOut, Bed, Bath, Square, MapPin, Calendar, Home, Heart, Share2, ArrowLeft } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { dataService } from "@/lib/data-service"
import type { Property, User } from "@/lib/types"
import Link from "next/link"

export default function PropertyDetailPage() {
  const { user, logout } = useAuth()
  const params = useParams()
  const router = useRouter()
  const [property, setProperty] = useState<Property | null>(null)
  const [seller, setSeller] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [showInterestForm, setShowInterestForm] = useState(false)
  const [hasExpressedInterest, setHasExpressedInterest] = useState(false)

  useEffect(() => {
    loadProperty()
  }, [params.id])

  useEffect(() => {
    checkExistingInterest()
  }, [user, property])

  const loadProperty = async () => {
    try {
      const propertyData = await dataService.getPropertyById(params.id as string)
      if (propertyData && propertyData.status === "active") {
        setProperty(propertyData)
        const sellerData = await dataService.getUserById(propertyData.sellerId)
        setSeller(sellerData)
      }
    } catch (error) {
      console.error("Failed to load property:", error)
    } finally {
      setLoading(false)
    }
  }

  const checkExistingInterest = async () => {
    if (!user || !property || user.role !== "customer") return

    try {
      const interests = await dataService.getInterests({
        customerId: user.id,
        propertyId: property.id,
      })
      setHasExpressedInterest(interests.length > 0)
    } catch (error) {
      console.error("Failed to check existing interest:", error)
    }
  }

  const handleLogout = () => {
    logout()
    window.location.href = "/"
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(price)
  }

  const handleExpressInterest = () => {
    if (!user) {
      router.push("/auth/login")
      return
    }
    if (user.role !== "customer") {
      alert("Only customers can express interest in properties")
      return
    }
    if (hasExpressedInterest) {
      alert("You have already expressed interest in this property")
      return
    }
    setShowInterestForm(true)
  }

  const handleInterestSuccess = () => {
    setHasExpressedInterest(true)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading property...</p>
        </div>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Property Not Found</h2>
          <p className="text-muted-foreground mb-4">
            The property you're looking for doesn't exist or is no longer available.
          </p>
          <Link href="/properties">
            <Button>Browse Properties</Button>
          </Link>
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
        {/* Back Button */}
        <div className="mb-6">
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Properties
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Property Gallery */}
            <PropertyGallery images={property.images} title={property.title} />

            {/* Property Details */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl mb-2">{property.title}</CardTitle>
                    <div className="flex items-center text-muted-foreground mb-2">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span>
                        {property.location.address}, {property.location.city}, {property.location.state}{" "}
                        {property.location.zipCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="capitalize">
                        {property.details.propertyType}
                      </Badge>
                      {property.featured && (
                        <Badge variant="default" className="bg-accent text-accent-foreground">
                          Featured
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-bold text-primary">{formatPrice(property.price)}</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="flex items-center gap-2">
                    <Bed className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{property.details.bedrooms}</span>
                    <span className="text-muted-foreground">Bedrooms</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bath className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{property.details.bathrooms}</span>
                    <span className="text-muted-foreground">Bathrooms</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Square className="h-5 w-5 text-muted-foreground" />
                    <span className="font-medium">{property.details.squareFeet.toLocaleString()}</span>
                    <span className="text-muted-foreground">Sq Ft</span>
                  </div>
                  {property.details.yearBuilt && (
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium">{property.details.yearBuilt}</span>
                      <span className="text-muted-foreground">Built</span>
                    </div>
                  )}
                </div>

                <Separator className="my-6" />

                <div>
                  <h3 className="font-semibold mb-3">Description</h3>
                  <p className="text-muted-foreground leading-relaxed">{property.description}</p>
                </div>

                {property.details.lotSize && (
                  <>
                    <Separator className="my-6" />
                    <div className="flex items-center gap-2">
                      <Home className="h-5 w-5 text-muted-foreground" />
                      <span className="font-medium">Lot Size:</span>
                      <span>{property.details.lotSize.toLocaleString()} sq ft</span>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Interested in this property?</CardTitle>
                <CardDescription>Contact the seller to learn more or schedule a viewing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  className="w-full"
                  onClick={handleExpressInterest}
                  disabled={hasExpressedInterest}
                  variant={hasExpressedInterest ? "outline" : "default"}
                >
                  <Heart className={`h-4 w-4 mr-2 ${hasExpressedInterest ? "fill-current" : ""}`} />
                  {hasExpressedInterest ? "Interest Sent" : "Express Interest"}
                </Button>
                <Button variant="outline" className="w-full bg-transparent">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Property
                </Button>
              </CardContent>
            </Card>

            {/* Seller Info */}
            {seller && (
              <Card>
                <CardHeader>
                  <CardTitle>Listed by</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="font-medium">{seller.name}</p>
                    {seller.phone && <p className="text-sm text-muted-foreground">{seller.phone}</p>}
                    <p className="text-sm text-muted-foreground">{seller.email}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Property Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Property Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Property Type</span>
                  <span className="font-medium capitalize">{property.details.propertyType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Square Feet</span>
                  <span className="font-medium">{property.details.squareFeet.toLocaleString()}</span>
                </div>
                {property.details.lotSize && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Lot Size</span>
                    <span className="font-medium">{property.details.lotSize.toLocaleString()} sq ft</span>
                  </div>
                )}
                {property.details.yearBuilt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Year Built</span>
                    <span className="font-medium">{property.details.yearBuilt}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Listed</span>
                  <span className="font-medium">{new Date(property.createdAt).toLocaleDateString()}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Interest Form Modal */}
        {property && (
          <InterestForm
            property={property}
            isOpen={showInterestForm}
            onClose={() => setShowInterestForm(false)}
            onSuccess={handleInterestSuccess}
          />
        )}
      </main>
    </div>
  )
}
