"use client"

import { useState, useCallback, useMemo } from "react"
import { CategoriesContent } from "@/components/categories-content"
import { CreateCategoryDrawer } from "@/components/drawers/create-category-drawer"
import { EditCategoryDrawer } from "@/components/drawers/edit-category-drawer"
// import { DeleteCategoryDialog } from "@/components/modals/delete-category-dialog"
import { useMenu } from "../menu-context"
import { toast } from "sonner"
import type { Category } from "@/types/category"

export default function MenuCategoriesPage() {
  const { categories, items, menus, createCategory, updateCategory, deleteCategory, reorderCategories } = useMenu()
  const [isLoading, setIsLoading] = useState(false)
  const [createDrawerOpen, setCreateDrawerOpen] = useState(false)
  const [editDrawerOpen, setEditDrawerOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  // Removed complex dialog state - using simple browser confirm instead

  // Calculate uncategorized items count
  const uncategorizedCount = items.filter(item => 
    !item.categories || item.categories.length === 0
  ).length

  // Removed complex dialog cleanup - using simple browser confirm instead

  const mapMenuIdsToNames = useCallback(
    (menuIds: string[] = []) =>
      menuIds
        .map((id) => menus.find((menu) => menu.id === id)?.name)
        .filter((name): name is string => Boolean(name)),
    [menus],
  )

  const categoriesForDisplay = useMemo(
    () =>
      categories.map((category) => {
        const resolvedMenuNames = mapMenuIdsToNames(category.menuIds)
        const hasResolvedNames = resolvedMenuNames.length > 0 || category.menuIds.length === 0
        
        // Calculate actual item count from items data
        const actualItemCount = items.filter(item => 
          item.categories && item.categories.includes(category.id)
        ).length
        
        return {
          ...category,
          itemCount: actualItemCount,
          menuNames: hasResolvedNames ? resolvedMenuNames : (category.menuNames ?? []),
        }
      }),
    [categories, mapMenuIdsToNames, items],
  )

  const handleOpenCreateDrawer = useCallback(() => {
    setCreateDrawerOpen(true)
  }, [])

  const handleCreateCategory = useCallback((categoryData: {
    name: string
    description?: string
    menuIds: string[]
    emoji?: string
  }) => {
    const newCategory = {
      ...categoryData,
      order: categories.length + 1,
      menuNames: mapMenuIdsToNames(categoryData.menuIds),
    }
    createCategory(newCategory)
    setCreateDrawerOpen(false)
  }, [categories.length, createCategory, mapMenuIdsToNames])

  const handleEditCategory = useCallback((id: string) => {
    const category = categories.find(c => c.id === id)
    if (!category) return

    setEditingCategory(category)
    setEditDrawerOpen(true)
  }, [categories])

  const handleSaveCategory = useCallback((id: string, updates: {
    name: string
    description?: string
    menuIds: string[]
    emoji?: string
  }) => {
    updateCategory(id, {
      ...updates,
      menuNames: mapMenuIdsToNames(updates.menuIds),
    })
    setEditDrawerOpen(false)
    setEditingCategory(null)
  }, [mapMenuIdsToNames, updateCategory])

  const handleDeleteCategory = useCallback((id: string) => {
    const category = categories.find(c => c.id === id)
    if (!category) return

    // Direct delete - no dialog needed since CategoriesContent handles confirmation
    deleteCategory(id)
    toast.success(`${category.name} deleted`)
  }, [categories, deleteCategory])

  // Removed complex delete confirmation - using simple browser confirm instead

  const handleReorder = useCallback((reorderedCategories: Category[]) => {
    setIsLoading(true)
    try {
      const normalizedCategories = reorderedCategories.map((category: Category) => ({
        ...category,
        menuNames: mapMenuIdsToNames(category.menuIds),
      }))
      reorderCategories(normalizedCategories)
      toast.success("Categories reordered")
    } catch (error) {
      toast.error("Failed to reorder categories")
    } finally {
      setIsLoading(false)
    }
  }, [mapMenuIdsToNames, reorderCategories])

  return (
    <div className="container mx-auto py-8 px-4">
      <CategoriesContent
        categories={categoriesForDisplay}
        items={items}
        onCreateCategory={handleOpenCreateDrawer}
        onEditCategory={handleEditCategory}
        onDeleteCategory={handleDeleteCategory}
        onReorder={handleReorder}
        uncategorizedCount={uncategorizedCount}
        isLoading={isLoading}
      />

      <CreateCategoryDrawer
        isOpen={createDrawerOpen}
        onClose={() => setCreateDrawerOpen(false)}
        onSave={handleCreateCategory}
      />

      <EditCategoryDrawer
        category={editingCategory}
        isOpen={editDrawerOpen}
        onClose={() => {
          setEditDrawerOpen(false)
          setEditingCategory(null)
        }}
        onSave={handleSaveCategory}
        onDelete={handleDeleteCategory}
      />

      {/* Removed complex delete dialog - using simple browser confirm instead */}
    </div>
  )
}
