import type React from "react"
import type { Metadata } from "next"
import { Poppins, Orbitron } from "next/font/google"
const poppins = Poppins({ subsets: ["latin"], weight: ["300","400","500","600","700"] })
const orbitron = Orbitron({ subsets: ["latin"], weight: ["400","600","700"], variable: "--font-orbitron" })
import { Analytics } from "@vercel/analytics/next"
import { AuthProvider } from "@/lib/auth-context"
import { Suspense } from "react"
import { ThemeProvider } from "@/components/theme-provider"
import "./globals.css"

export const metadata: Metadata = {
  title: "RealEstate Pro - Professional Real Estate Platform",
  description: "Connect sellers with buyers through our comprehensive real estate platform",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className={"font-sans " + poppins.className + " " + orbitron.variable}>
        <ThemeProvider>
          <Suspense fallback={null}>
            <AuthProvider>{children}</AuthProvider>
          </Suspense>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
