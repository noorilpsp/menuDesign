"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutGrid, Clock, FolderOpen, Package, Settings2, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface Tab {
  name: string
  href: string
  icon: LucideIcon
}

const tabs: Tab[] = [
  { name: "Overview", href: "/menu/overview", icon: LayoutGrid },
  { name: "Menus", href: "/menu/menus", icon: Clock },
  { name: "Categories", href: "/menu/categories", icon: FolderOpen },
  { name: "Items", href: "/menu/items", icon: Package },
  { name: "Customizations", href: "/menu/customizations", icon: Settings2 },
]

interface MenuTabsProps {
  currentPath?: string
}

export function MenuTabs({ currentPath }: MenuTabsProps) {
  const pathname = usePathname()
  const activePath = currentPath || pathname

  return (
    <div className="border-b border-gray-200 bg-white">
      <nav
        className="flex overflow-x-auto scrollbar-hide snap-x snap-mandatory md:overflow-visible"
        aria-label="Menu navigation"
      >
        {tabs.map((tab) => {
          const isActive = activePath === tab.href
          const Icon = tab.icon

          return (
            <Link
              key={tab.name}
              href={tab.href}
              className={cn(
                "flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors whitespace-nowrap snap-start min-w-fit",
                isActive
                  ? "border-orange-500 text-orange-600 font-semibold"
                  : "border-transparent text-gray-600 hover:text-gray-900 hover:border-gray-300",
              )}
              aria-current={isActive ? "page" : undefined}
            >
              <Icon className="h-4 w-4" />
              {tab.name}
            </Link>
          )
        })}
      </nav>
    </div>
  )
}
