"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Search, Users, BarChart3, Settings, MessageSquare } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import Link from "next/link"

export function QuickActions() {
  const { user } = useAuth()

  const sellerActions = [
    {
      title: "Add Property",
      description: "Create a new listing",
      icon: <Plus className="h-4 w-4" />,
      href: "/seller/properties/new",
      variant: "default" as const,
    },
    {
      title: "View Interests",
      description: "Check customer inquiries",
      icon: <Users className="h-4 w-4" />,
      href: "/seller/interests",
      variant: "outline" as const,
    },
    {
      title: "Analytics",
      description: "View performance metrics",
      icon: <BarChart3 className="h-4 w-4" />,
      href: "#",
      variant: "outline" as const,
    },
    {
      title: "Settings",
      description: "Manage your account",
      icon: <Settings className="h-4 w-4" />,
      href: "#",
      variant: "outline" as const,
    },
  ]

  const customerActions = [
    {
      title: "Browse Properties",
      description: "Find your dream home",
      icon: <Search className="h-4 w-4" />,
      href: "/properties",
      variant: "default" as const,
    },
    {
      title: "My Interests",
      description: "Track your inquiries",
      icon: <Users className="h-4 w-4" />,
      href: "/customer/interests",
      variant: "outline" as const,
    },
    {
      title: "Messages",
      description: "Contact sellers",
      icon: <MessageSquare className="h-4 w-4" />,
      href: "#",
      variant: "outline" as const,
    },
    {
      title: "Settings",
      description: "Manage your account",
      icon: <Settings className="h-4 w-4" />,
      href: "#",
      variant: "outline" as const,
    },
  ]

  const actions = user?.role === "seller" ? sellerActions : customerActions

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
        <CardDescription>Common tasks and shortcuts</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action, index) => (
            <Link key={index} href={action.href}>
              <Button
                variant={action.variant}
                className={`w-full h-auto p-4 flex flex-col items-center gap-2 ${
                  action.variant === "outline" ? "bg-transparent" : ""
                }`}
              >
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md border glow-blue">
                  {action.icon}
                </span>
                <div className="text-center">
                  <div className="font-medium text-xs">{action.title}</div>
                  <div className="text-xs opacity-70">{action.description}</div>
                </div>
              </Button>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
