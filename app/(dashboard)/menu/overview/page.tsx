"use client"

import { useState, useCallback, useMemo } from "react"
import { OverviewContent } from "@/components/overview-content"
import { useMenu } from "../menu-context"
import { toast } from "sonner"

export default function MenuOverviewPage() {
  const { items, categories, createItem } = useMenu()
  const [view, setView] = useState<"grid" | "list">("grid")
  const [isLoading, setIsLoading] = useState(false)
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set(categories.map(c => c.id)))
  
  // Transform categories to include isExpanded property and real item counts
  const categoriesWithExpanded = useMemo(() => {
    return categories.map(cat => {
      const categoryItems = items.filter(item => item.categories.includes(cat.id))
      return {
        ...cat,
        isExpanded: expandedCategories.has(cat.id),
        itemCount: categoryItems.length
      }
    })
  }, [categories, items, expandedCategories])

  const handleItemClick = useCallback((id: string) => {
    const item = items.find(i => i.id === id)
    if (!item) return

    // For now, just show a toast
    toast.info(`Clicked on ${item.name}`)
  }, [items])

  const handleCategoryToggle = useCallback((id: string) => {
    setExpandedCategories(prev => {
      const newSet = new Set(prev)
      if (newSet.has(id)) {
        newSet.delete(id)
      } else {
        newSet.add(id)
      }
      return newSet
    })
  }, [])

  const handleAddItemToCategory = useCallback((categoryId: string) => {
    const category = categories.find(c => c.id === categoryId)
    if (!category) return

    // Create a new item and assign it to the category
    const newItem = {
      name: `New Item in ${category.name}`,
      description: "Item description",
      price: 0,
      currency: "USD",
      status: "draft" as const,
      categories: [categoryId],
      tags: [],
      dietaryTags: [],
      customizationGroups: [],
      availabilityMode: "menu-hours" as const,
    }
    
    createItem(newItem)
    toast.success(`New item added to ${category.name}`)
  }, [categories, createItem])

  return (
    <div className="p-6">
      <OverviewContent
        categories={categoriesWithExpanded}
        items={items}
        view={view}
        isLoading={isLoading}
        onItemClick={handleItemClick}
        onCategoryToggle={handleCategoryToggle}
        onAddItemToCategory={handleAddItemToCategory}
      />
    </div>
  )
}
