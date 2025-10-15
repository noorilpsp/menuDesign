"use client"

import { useEffect } from "react"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex h-screen flex-col items-center justify-center bg-background p-8">
      <div className="text-center space-y-6 max-w-md">
        <div className="rounded-full bg-destructive/10 p-6 inline-block">
          <AlertTriangle className="h-12 w-12 text-destructive" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold">Something went wrong!</h2>
          <p className="text-muted-foreground">{error.message || "An unexpected error occurred."}</p>
        </div>
        <Button onClick={reset} size="lg">
          Try again
        </Button>
      </div>
    </div>
  )
}
