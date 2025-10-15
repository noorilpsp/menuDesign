"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { toast } from "sonner"

const categorySchema = z.object({
  name: z.string().min(1, "Category name is required"),
  description: z.string().optional(),
  menuIds: z.array(z.string()),
  emoji: z.string().optional(),
})

type CategoryFormData = z.infer<typeof categorySchema>

interface CreateCategoryModalProps {
  isOpen: boolean
  onClose: () => void
  onSave: (category: {
    name: string
    description?: string
    menuIds: string[]
    emoji?: string
  }) => void
}

const mockMenus = [
  { id: "1", name: "Breakfast Menu" },
  { id: "2", name: "Lunch Menu" },
  { id: "3", name: "Dinner Menu" },
  { id: "4", name: "Late Night Menu" },
]

export function CreateCategoryModal({ isOpen, onClose, onSave }: CreateCategoryModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
      menuIds: [],
      emoji: "",
    },
  })

  const selectedMenuIds = watch("menuIds") || []

  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true)
    try {
      await onSave(data)
      toast.success("Category created successfully!")
      reset()
      onClose()
    } catch (error) {
      toast.error("Failed to create category")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Category</DialogTitle>
          <DialogDescription>Add a new category to organize your menu items</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Category Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Category Name <span className="text-red-500">*</span>
            </Label>
            <Input id="name" placeholder="e.g., Appetizers" autoFocus {...register("name")} />
            <p className="text-xs text-gray-500">Choose a clear, descriptive name</p>
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              rows={2}
              placeholder="Internal notes about this category..."
              {...register("description")}
            />
            <p className="text-xs text-gray-500">Not shown to customers</p>
          </div>

          {/* Icon/Emoji */}
          <div className="space-y-2">
            <Label htmlFor="emoji">Icon/Emoji (optional)</Label>
            <Input id="emoji" placeholder="🥗" maxLength={2} {...register("emoji")} />
            <p className="text-xs text-gray-500">Choose an emoji to represent this category</p>
          </div>

          {/* Add to Menus */}
          <div className="space-y-2">
            <Label>Add to Menus (optional)</Label>
            <div className="space-y-2">
              {mockMenus.map((menu) => (
                <div key={menu.id} className="flex items-center space-x-2">
                  <Checkbox
                    id={`menu-${menu.id}`}
                    checked={selectedMenuIds.includes(menu.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setValue("menuIds", [...selectedMenuIds, menu.id])
                      } else {
                        setValue(
                          "menuIds",
                          selectedMenuIds.filter((id) => id !== menu.id),
                        )
                      }
                    }}
                  />
                  <Label htmlFor={`menu-${menu.id}`} className="font-normal cursor-pointer">
                    {menu.name}
                  </Label>
                </div>
              ))}
            </div>
            <p className="text-xs text-gray-500">Select which menus should include this category</p>
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={handleClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              Create Category
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
