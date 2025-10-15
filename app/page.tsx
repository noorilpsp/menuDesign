import { Button } from "@/components/ui/button"
import { ArrowRight, UtensilsCrossed, ShoppingCart, Calendar, BarChart3 } from "lucide-react"
import Link from "next/link"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <UtensilsCrossed className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">BerryTap</span>
          </div>
          <Link href="/dashboard">
            <Button variant="outline">Sign In</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-24 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-balance">
            Restaurant Management
            <span className="text-primary"> Simplified</span>
          </h1>
          <p className="text-xl text-muted-foreground text-pretty">
            Complete platform for managing orders, tables, reservations, and analytics. Built for modern restaurants
            that want to streamline operations and grow.
          </p>
          <div className="flex gap-4 justify-center pt-4">
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Get Started <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button size="lg" variant="outline">
              View Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="container mx-auto px-4 py-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-card border border-border rounded-lg p-6 space-y-3">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <ShoppingCart className="w-6 h-6 text-primary" />
            </div>
            <h3 className="text-lg font-semibold">Order Management</h3>
            <p className="text-sm text-muted-foreground">
              Track orders in real-time, manage kitchen workflows, and ensure timely service for every table.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 space-y-3">
            <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
              <UtensilsCrossed className="w-6 h-6 text-accent" />
            </div>
            <h3 className="text-lg font-semibold">Table Management</h3>
            <p className="text-sm text-muted-foreground">
              Visualize floor plans, manage table assignments, and optimize seating capacity effortlessly.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 space-y-3">
            <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-chart-3" />
            </div>
            <h3 className="text-lg font-semibold">Reservations</h3>
            <p className="text-sm text-muted-foreground">
              Accept and manage reservations, send confirmations, and reduce no-shows with automated reminders.
            </p>
          </div>

          <div className="bg-card border border-border rounded-lg p-6 space-y-3">
            <div className="w-12 h-12 bg-chart-5/10 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-chart-5" />
            </div>
            <h3 className="text-lg font-semibold">Business Analytics</h3>
            <p className="text-sm text-muted-foreground">
              Insights into revenue, popular dishes, peak hours, and customer trends to drive growth.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
