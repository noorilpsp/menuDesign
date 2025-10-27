"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { ItemCard } from "@/components/item-card"
import { EmptyState } from "@/components/empty-state"
import {
  GripVertical,
  MoreVertical,
  ChevronDown,
  Plus,
  AlertCircle,
  Package,
  Edit,
  ArrowUpDown,
  Trash2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import type { MenuItem, Category } from "@/types/menu-item"

interface OverviewContentProps {
  categories: Category[]
  items: MenuItem[]
  view: "grid" | "list"
  isLoading?: boolean
  onItemClick: (id: string) => void
  onCategoryToggle: (id: string) => void
  onAddItemToCategory: (categoryId: string) => void
}

export function OverviewContent({
  categories,
  items,
  view,
  isLoading = false,
  onItemClick,
  onCategoryToggle,
  onAddItemToCategory,
}: OverviewContentProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([])

  // Get items for a specific category
  const getItemsForCategory = (categoryId: string) => {
    return items.filter((item) => item.categoryId === categoryId)
  }

  // Get uncategorized items
  const uncategorizedItems = items.filter((item) => !item.categoryId || item.categoryId === "")

  // Handle item selection
  const handleItemSelect = (id: string) => {
    setSelectedItems((prev) => (prev.includes(id) ? prev.filter((itemId) => itemId !== id) : [...prev, id]))
  }

  // Handle quick actions
  const handleQuickAction = (id: string, action: string) => {
    console.log(`[v0] Quick action: ${action} on item ${id}`)
    // Handle actions here
  }

  // Loading State
  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="border border-gray-200 rounded-xl bg-white overflow-hidden">
            {/* Category Header Skeleton */}
            <div className="px-6 py-4 bg-gray-50 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Skeleton className="h-6 w-6" />
                <Skeleton className="h-8 w-8 rounded" />
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-5 w-20" />
              </div>
              <div className="flex items-center gap-2">
                <Skeleton className="h-6 w-6" />
                <Skeleton className="h-6 w-6" />
              </div>
            </div>

            {/* Items Grid Skeleton */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="space-y-3 animate-pulse">
                    <Skeleton className="aspect-square w-full rounded-lg" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Empty State
  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <EmptyState
          icon={<Package className="w-24 h-24" />}
          title="No items yet"
          description="Get started by adding your first menu item"
          action={{
            label: "+ Add First Item",
            onClick: () => console.log("[v0] Add first item clicked"),
          }}
          secondaryAction={{
            label: "Import from Spreadsheet",
            onClick: () => console.log("[v0] Import clicked"),
          }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Category Sections */}
      {categories.map((category) => {
        const categoryItems = getItemsForCategory(category.id)

        return (
          <div
            key={category.id}
            className="border border-gray-200 rounded-xl bg-white overflow-hidden hover:shadow-md transition-shadow duration-300"
          >
            {/* Category Header */}
            <div
              className="flex items-center justify-between px-6 py-4 bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors"
              onClick={() => onCategoryToggle(category.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  onCategoryToggle(category.id)
                }
              }}
              role="button"
              tabIndex={0}
              aria-expanded={category.isExpanded}
              aria-controls={`category-${category.id}-content`}
            >
              {/* Left Side */}
              <div className="flex items-center gap-4">
                {/* Drag Handle */}
                <button
                  className="opacity-40 hover:opacity-100 cursor-grab active:cursor-grabbing transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                  aria-label="Drag to reorder"
                >
                  <GripVertical className="w-5 h-5 text-gray-600" />
                </button>

                {/* Emoji */}
                {category.emoji && <span className="text-2xl">{category.emoji}</span>}

                {/* Name */}
                <h2 className="text-xl font-semibold text-gray-900">{category.name}</h2>

                {/* Item Count */}
                <span className="text-sm text-gray-600">
                  ({category.itemCount} {category.itemCount === 1 ? "item" : "items"})
                </span>
              </div>

              {/* Right Side */}
              <div className="flex items-center gap-2">
                {/* Action Menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      className="p-2 hover:bg-gray-200 rounded-lg transition-colors"
                      onClick={(e) => e.stopPropagation()}
                      aria-label="Category actions"
                    >
                      <MoreVertical className="w-5 h-5 text-gray-600" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Edit className="w-4 h-4 mr-2" />
                      Edit Category
                    </DropdownMenuItem>
                    <DropdownMenuItem>
                      <ArrowUpDown className="w-4 h-4 mr-2" />
                      Reorder Items
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600 focus:text-red-600">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Category
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>

                {/* Expand/Collapse Icon */}
                <ChevronDown
                  className={cn(
                    "w-5 h-5 text-gray-600 transition-transform duration-300",
                    category.isExpanded && "rotate-180",
                  )}
                />
              </div>
            </div>

            {/* Items Grid/List */}
            {category.isExpanded && (
              <div
                id={`category-${category.id}-content`}
                className="transition-all duration-300 ease-in-out"
                style={{
                  animation: "fadeIn 300ms ease-in-out",
                }}
              >
                {/* Grid View */}
                {view === "grid" && (
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {categoryItems.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        variant="grid"
                        categories={categories}
                        isSelected={selectedItems.includes(item.id)}
                        onSelect={handleItemSelect}
                        onClick={onItemClick}
                        onQuickAction={handleQuickAction}
                      />
                    ))}
                  </div>
                )}

                {/* List View */}
                {view === "list" && (
                  <div className="px-6 py-4 divide-y divide-gray-100">
                    {categoryItems.map((item) => (
                      <div key={item.id} className="py-2">
                        <ItemCard
                          item={item}
                          variant="list"
                          categories={categories}
                          isSelected={selectedItems.includes(item.id)}
                          onSelect={handleItemSelect}
                          onClick={onItemClick}
                          onQuickAction={handleQuickAction}
                        />
                      </div>
                    ))}
                  </div>
                )}

                {/* Add Item Button */}
                <div className="border-t border-gray-100">
                  <Button
                    variant="ghost"
                    className="w-full p-4 h-auto justify-start hover:bg-gray-50 rounded-none"
                    onClick={() => onAddItemToCategory(category.id)}
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Add item to {category.name}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )
      })}

      {/* Uncategorized Section */}
      {uncategorizedItems.length > 0 && (
        <div className="border border-amber-200 rounded-xl bg-amber-50 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 flex items-start gap-4">
            <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h2 className="text-xl font-semibold text-gray-900 mb-1">Uncategorized Items</h2>
              <p className="text-sm text-gray-700">
                These items won't be visible to customers. Assign them to categories.
              </p>
            </div>
            <Button className="bg-amber-600 hover:bg-amber-700 text-white">Assign Categories</Button>
          </div>

          {/* Items List */}
          <div className="px-6 py-4 bg-white divide-y divide-gray-100">
            {uncategorizedItems.map((item) => (
              <div key={item.id} className="py-2">
                <ItemCard
                  item={item}
                  variant="list"
                  categories={categories}
                  isSelected={selectedItems.includes(item.id)}
                  onSelect={handleItemSelect}
                  onClick={onItemClick}
                  onQuickAction={handleQuickAction}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
