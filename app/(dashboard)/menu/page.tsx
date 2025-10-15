import { Card, CardContent } from "@/components/ui/card"
import { Menu } from "lucide-react"

export default function MenuPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Menu Management</h1>
        <p className="text-muted-foreground">Manage your restaurant menu items and categories.</p>
      </div>

      <Card className="flex flex-col items-center justify-center py-16">
        <CardContent className="flex flex-col items-center gap-4 text-center">
          <div className="rounded-full bg-muted p-6">
            <Menu className="h-12 w-12 text-muted-foreground" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold">Coming Soon</h3>
            <p className="text-muted-foreground max-w-md">
              Menu items, categories, and pricing management will be available here.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
