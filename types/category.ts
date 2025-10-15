export interface Category {
  id: string
  name: string
  emoji?: string
  description?: string
  order: number
  itemCount: number
  menuIds: string[]
  menuNames: string[]
}

export interface CategoriesContentProps {
  categories: Category[]
  onCreateCategory: () => void
  onEditCategory: (id: string) => void
  onDeleteCategory: (id: string) => void
  onReorder: (categories: Category[]) => void
  uncategorizedCount?: number
  isLoading?: boolean
}
