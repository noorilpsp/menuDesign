"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyState } from "@/components/empty-state"
// import { DeleteConfirmationDialog } from "@/components/modals/delete-confirmation-dialog"
import { GripVertical, FolderOpen, MoreVertical, Edit, Trash2, Plus, Info, AlertTriangle, X, Eye } from "lucide-react"
import type { Category, CategoriesContentProps } from "@/types/category"

export function CategoriesContent({
  categories,
  items = [],
  onCreateCategory,
  onEditCategory,
  onDeleteCategory,
  onReorder,
  uncategorizedCount = 0,
  isLoading = false,
}: CategoriesContentProps) {
  const router = useRouter()
  const [showInfoBanner, setShowInfoBanner] = useState(true)
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [dragOverId, setDragOverId] = useState<string | null>(null)
  // Removed local delete dialog state - using parent's dialog instead

  // Clean up drag state when categories change (e.g., after deletion)
  useEffect(() => {
    setDraggedId(null)
    setDragOverId(null)
  }, [categories])

  const handleDragStart = (id: string) => {
    setDraggedId(id)
  }

  const handleDragOver = (e: React.DragEvent, id: string) => {
    e.preventDefault()
    setDragOverId(id)
  }

  const handleDragEnd = () => {
    if (draggedId && dragOverId && draggedId !== dragOverId) {
      const draggedIndex = categories.findIndex((c) => c.id === draggedId)
      const targetIndex = categories.findIndex((c) => c.id === dragOverId)

      const newCategories = [...categories]
      const [draggedItem] = newCategories.splice(draggedIndex, 1)
      newCategories.splice(targetIndex, 0, draggedItem)

      // Update order property
      const reorderedCategories = newCategories.map((cat, index) => ({
        ...cat,
        order: index + 1,
      }))

      onReorder(reorderedCategories)
    }
    setDraggedId(null)
    setDragOverId(null)
  }

  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)

  const handleDeleteClick = (category: Category) => {
    setCategoryToDelete(category)
    setShowDeleteModal(true)
  }

  // Count items in the category to be deleted (fallback method)
  const getItemsInCategory = (categoryId: string) => {
    return items.filter(item => 
      item.categories && item.categories.includes(categoryId)
    ).length
  }

  const handleConfirmDelete = () => {
    if (categoryToDelete) {
      // Direct delete - no additional confirmation needed
      onDeleteCategory(categoryToDelete.id)
      setShowDeleteModal(false)
      setCategoryToDelete(null)
    }
  }

  const handleCancelDelete = () => {
    setShowDeleteModal(false)
    setCategoryToDelete(null)
  }

  const handleViewItems = (categoryId: string) => {
    // Navigate to items page with category filter
    router.push(`/menu/items?category=${categoryId}`)
  }

  const handleViewUncategorizedItems = () => {
    // Navigate to items page with uncategorized filter
    router.push('/menu/items?uncategorized=true')
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <Skeleton className="h-9 w-48 mb-2" />
            <Skeleton className="h-5 w-96" />
          </div>
          <Skeleton className="h-10 w-40" />
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    )
  }

  if (categories.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Categories</h1>
            <p className="text-gray-600 mt-1">Organize your menu items into categories</p>
          </div>
        </div>
        <EmptyState
          icon={<FolderOpen />}
          title="No categories yet"
          description="Categories help organize your menu items. Create your first category to get started."
          action={{ label: "+ Create First Category", onClick: onCreateCategory }}
          secondaryAction={{ label: "Import Categories", onClick: () => {} }}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Categories</h1>
          <p className="text-gray-600 mt-1">Organize your menu items into categories</p>
        </div>
        <Button onClick={onCreateCategory}>
          <Plus className="w-4 h-4 mr-2" />
          New Category
        </Button>
      </div>

      {/* Info Banner */}
      {showInfoBanner && (
        <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg flex items-start gap-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-blue-900">Drag categories to reorder how they appear on your menu</p>
          </div>
          <button
            onClick={() => setShowInfoBanner(false)}
            className="text-blue-600 hover:text-blue-800 transition-colors"
            aria-label="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Uncategorized Items Warning */}
      {uncategorizedCount > 0 && (
        <div className="bg-amber-50 border-l-4 border-amber-400 p-4 rounded-lg flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-amber-900 mb-1">{uncategorizedCount} items are uncategorized</h4>
            <p className="text-sm text-amber-800">Uncategorized items won't be visible to customers</p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-shrink-0 bg-transparent"
            onClick={handleViewUncategorizedItems}
          >
            View Uncategorized Items
          </Button>
        </div>
      )}

      {/* Desktop/Tablet Table View */}
      <div className="hidden md:block border rounded-lg bg-white overflow-hidden">
        <Table>
          <TableHeader className="bg-gray-50 sticky top-0">
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-center">Items</TableHead>
              <TableHead>Appears In</TableHead>
              <TableHead className="w-20 text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow
                key={category.id}
                draggable
                onDragStart={() => handleDragStart(category.id)}
                onDragOver={(e) => handleDragOver(e, category.id)}
                onDragEnd={handleDragEnd}
                className={`
                  transition-all duration-200
                  ${draggedId === category.id ? "opacity-50 shadow-xl" : ""}
                  ${dragOverId === category.id ? "border-t-2 border-orange-500" : ""}
                `}
              >
                <TableCell className="w-10">
                  <button
                    className="cursor-grab hover:cursor-grabbing opacity-40 hover:opacity-100 transition-opacity"
                    aria-label="Reorder category"
                  >
                    <GripVertical className="w-5 h-5" />
                  </button>
                </TableCell>
                <TableCell>
                  <div className="flex items-start gap-2">
                    {category.emoji && <span className="text-2xl flex-shrink-0">{category.emoji}</span>}
                    <div>
                      <div className="font-semibold">{category.name}</div>
                      {category.description && (
                        <div className="text-sm text-gray-600 mt-0.5">{category.description}</div>
                      )}
                    </div>
                  </div>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant="secondary">{category.itemCount} items</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1">
                    {category.menuNames.slice(0, 3).map((menu, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {menu}
                      </Badge>
                    ))}
                    {category.menuNames.length > 3 && (
                      <Badge variant="outline" className="text-xs">
                        +{category.menuNames.length - 3} more
                      </Badge>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => onEditCategory(category.id)}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Category
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleViewItems(category.id)}>
                        <Eye className="w-4 h-4 mr-2" />
                        View Items
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleDeleteClick(category)} className="text-red-600">
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Category
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-4">
        {categories.map((category) => (
          <Card
            key={category.id}
            draggable
            onDragStart={() => handleDragStart(category.id)}
            onDragOver={(e) => handleDragOver(e, category.id)}
            onDragEnd={handleDragEnd}
            className={`
              p-4 shadow-sm hover:shadow-md transition-all duration-200
              ${draggedId === category.id ? "opacity-50 shadow-xl" : ""}
              ${dragOverId === category.id ? "border-t-2 border-orange-500" : ""}
            `}
          >
            <div className="flex flex-col items-center text-center space-y-3">
              {/* Drag Handle */}
              <div className="w-full flex justify-center">
                <button
                  className="flex items-center justify-center cursor-grab hover:cursor-grabbing opacity-40 hover:opacity-100 transition-opacity"
                  aria-label="Reorder category"
                >
                  <GripVertical className="w-5 h-5" />
                </button>
              </div>

              {/* Emoji + Name */}
              <div>
                {category.emoji && <div className="text-4xl mb-2">{category.emoji}</div>}
                <h3 className="font-semibold text-lg">{category.name}</h3>
                {category.description && <p className="text-sm text-gray-600 mt-1">{category.description}</p>}
              </div>

              {/* Stats */}
              <div className="flex items-center text-sm">
                <Badge variant="secondary">{category.itemCount} items</Badge>
                <div className="flex flex-wrap gap-1 justify-center">
                  {category.menuNames.slice(0, 2).map((menu, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {menu}
                    </Badge>
                  ))}
                  {category.menuNames.length > 2 && (
                    <Badge variant="outline" className="text-xs">
                      +{category.menuNames.length - 2}
                    </Badge>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 w-full pt-2">
                <Button variant="outline" className="flex-1 bg-transparent" onClick={() => onEditCategory(category.id)}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </Button>
                <Button
                  variant="ghost"
                  className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                  onClick={() => handleDeleteClick(category)}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Simple Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50" 
            onClick={handleCancelDelete}
          />
          
          {/* Modal */}
          <div className="relative bg-white rounded-lg shadow-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-shrink-0 w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Delete "{categoryToDelete?.name}"?
                </h3>
                
                {categoryToDelete && (categoryToDelete.itemCount > 0 || getItemsInCategory(categoryToDelete.id) > 0) ? (
                  <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-md">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-800">
                          This category contains {categoryToDelete.itemCount} item{categoryToDelete.itemCount !== 1 ? 's' : ''}
                        </p>
                        <p className="text-xs text-amber-700 mt-1">
                          Deleting this category will make {categoryToDelete.itemCount} item{categoryToDelete.itemCount !== 1 ? 's' : ''} become uncategorized. The items will remain in your menu but won't be visible to customers until you assign them to a new category. This action cannot be undone.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-gray-600 mt-2">
                    This category is empty and can be safely deleted. This action cannot be undone.
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex gap-3 justify-end">
              <button
                onClick={handleCancelDelete}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
