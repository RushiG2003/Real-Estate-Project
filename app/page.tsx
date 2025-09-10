import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Building2, Users, TrendingUp, Shield, Search, Home, KeyRound, MapPin } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-foreground">RealEstate Pro</h1>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/auth/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/auth/register">
                <Button>Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <Badge variant="secondary" className="mb-4 neon-panel np-blue">
            Professional Real Estate Platform
          </Badge>
          <h2 className="text-4xl md:text-6xl font-bold text-balance mb-6 neon-title">
            Streamline Your Real Estate Business
          </h2>
          <p className="text-xl text-muted-foreground text-balance mb-8 max-w-2xl mx-auto">
            Connect sellers with buyers through our comprehensive platform. Manage listings, track interests, and grow
            your real estate business with professional tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/auth/register?role=seller">
              <Button size="lg" className="w-full sm:w-auto">
                Start Selling Properties
              </Button>
            </Link>
            <Link href="/properties">
              <Button variant="outline" size="lg" className="w-full sm:w-auto bg-transparent">
                Browse Properties
              </Button>
            </Link>
          </div>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mt-8 edge-neon rounded-xl">
            <div className="neon-panel np-blue rounded-xl border p-2 flex items-center gap-2 bg-card">
              <Search className="h-5 w-5 text-muted-foreground" />
              <input
                placeholder="Search city, locality, or property..."
                className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted-foreground"
              />
              <Button className="neon-btn">Search</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4 bg-muted/30">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold mb-4">Everything You Need</h3>
            <p className="text-muted-foreground text-balance max-w-2xl mx-auto">
              Our platform provides all the tools you need to succeed in real estate, whether you're selling properties
              or looking for your dream home.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 place-items-center">
            <Link href="/properties" className="square-wrap" aria-label="Browse Homes">
              <div className="square-box sb-blue edge-neon" role="button" tabIndex={0}>
                <div className="icon text-cyan-300"><Home className="h-10 w-10" /></div>
              </div>
              <div className="square-label">Homes</div>
            </Link>
            <Link href="/properties?type=apartment" className="square-wrap" aria-label="Browse Rentals">
              <div className="square-box sb-pink edge-neon" role="button" tabIndex={0}>
                <div className="icon text-pink-400"><KeyRound className="h-10 w-10" /></div>
              </div>
              <div className="square-label">Rentals</div>
            </Link>
            <Link href="/properties?trending=1" className="square-wrap" aria-label="See Trending Properties">
              <div className="square-box sb-green edge-neon" role="button" tabIndex={0}>
                <div className="icon text-green-400"><TrendingUp className="h-10 w-10" /></div>
              </div>
              <div className="square-label">Trending</div>
            </Link>
            <Link href="/properties?nearby=1" className="square-wrap" aria-label="Explore Nearby">
              <div className="square-box sb-blue edge-neon" role="button" tabIndex={0}>
                <div className="icon text-cyan-300"><MapPin className="h-10 w-10" /></div>
              </div>
              <div className="square-label">Nearby</div>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <Card className="cta-square text-primary-foreground">
            <CardContent className="p-12 text-center">
              <h3 className="text-3xl font-bold mb-4">Ready to Get Started?</h3>
              <p className="text-primary-foreground/80 mb-8 text-balance max-w-2xl mx-auto">
                Join thousands of real estate professionals who trust our platform to grow their business.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/auth/register?role=seller">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto btn-quad">
                    Start as Seller
                  </Button>
                </Link>
                <Link href="/auth/register?role=customer">
                  <Button
                    variant="outline"
                    size="lg"
                    className="w-full sm:w-auto bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary btn-quad"
                  >
                    Browse as Customer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-card py-8 px-4">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; 2024 RealEstate Pro. All rights reserved to Rushikesh Gaikwad.</p>
        </div>
      </footer>
    </div>
  )
}
