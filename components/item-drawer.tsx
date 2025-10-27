"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { X, MoreVertical, Upload, AlertCircle, Settings2, GripVertical, Plus, Trash2, Check } from "lucide-react"
import { Sheet, SheetContent, SheetTitle, SheetFooter } from "@/components/ui/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import type { MenuItem } from "@/types/menu-item"
import { CategorySelector } from "@/components/category-selector"
import { UnsavedChangesModal } from "@/components/modals/unsaved-changes-modal"
import { PhotoUpload } from "@/components/photo-upload"
import type { Photo } from "@/types/photo"

const menuItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, "Name is required").max(50),
  description: z.string().max(260).optional(),
  price: z.number().min(0),
  currency: z.string(),
  image: z.string().optional(),
  status: z.enum(["live", "draft", "hidden", "soldout"]),
  categories: z.array(z.string()).min(1, "At least one category is required"),
  tags: z.array(z.string()),
  dietaryTags: z.array(z.enum(["vegetarian", "vegan", "gluten-free"])),
  customizationGroups: z.array(z.string()),
  availabilityMode: z.enum(["menu-hours", "custom"]),
  soldOutUntil: z.date().nullable().optional(),
  nutrition: z
    .object({
      calories: z.number().optional(),
      allergens: z.array(z.string()).optional(),
    })
    .optional(),
})

interface ItemDrawerProps {
  item: MenuItem | null
  isOpen: boolean
  onClose: () => void
  onSave: (item: MenuItem) => void
  onDelete: (id: string) => void
  categories?: Array<{ id: string; name: string; emoji?: string }>
}

export function ItemDrawer({ item, isOpen, onClose, onSave, onDelete, categories }: ItemDrawerProps) {
  const [activeTab, setActiveTab] = React.useState("basic")
  const [isSaving, setIsSaving] = React.useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = React.useState(false)
  const [showUnsavedModal, setShowUnsavedModal] = React.useState(false)
  const [isClosing, setIsClosing] = React.useState(false)
  const [originalItem, setOriginalItem] = React.useState<MenuItem | null>(null)
  const [currentPhoto, setCurrentPhoto] = React.useState<Photo | undefined>(undefined)

  const form = useForm({
    resolver: zodResolver(menuItemSchema),
    defaultValues: item || {
      id: "",
      name: "",
      description: "",
      price: 0,
      currency: "USD",
      status: "draft" as const,
      categories: [],
      tags: [],
      dietaryTags: [],
      customizationGroups: [],
      availabilityMode: "menu-hours" as const,
      nutrition: {},
    },
  })

  const {
    formState: { isDirty },
  } = form

  // Auto-save every 30 seconds
  React.useEffect(() => {
    if (!isDirty || !item) return

    const interval = setInterval(() => {
      console.log("[v0] Auto-saving draft...")
      // Auto-save logic would go here
    }, 30000)

    return () => clearInterval(interval)
  }, [isDirty, item])

  // Reset form when item changes (but not when closing)
  React.useEffect(() => {
    if (isClosing) return // Don't reset form when drawer is closing
    
    console.log("Form reset effect triggered, item:", item)
    if (item) {
      console.log("Resetting form with item data:", item)
      form.reset(item)
      
      // Initialize photo state if item has an image
      if (item.image) {
        setCurrentPhoto({
          id: item.id,
          url: item.image,
          thumbnailUrl: item.image,
          status: "approved",
          uploadedAt: new Date(),
          approvedAt: new Date(),
          metadata: {
            size: 0,
            width: 800,
            height: 800,
            format: 'jpg',
          },
        })
      } else {
        setCurrentPhoto(undefined)
      }
    } else {
      console.log("Resetting form with default values")
      // Reset to default values for new item
      form.reset({
        id: "",
        name: "",
        description: "",
        price: 0,
        currency: "USD",
        image: "",
        status: "draft",
        categories: [],
        tags: [],
        dietaryTags: [],
        customizationGroups: [],
        availabilityMode: "menu-hours",
        soldOutUntil: null,
        nutrition: {
          calories: undefined,
          allergens: [],
        },
      })
      setCurrentPhoto(undefined)
    }
  }, [item, form, isClosing])

  // Reset closing state and store original item when drawer opens
  React.useEffect(() => {
    if (isOpen) {
      setIsClosing(false)
      setOriginalItem(item)
    }
  }, [isOpen, item])

  const handleClose = () => {
    if (isDirty) {
      setShowUnsavedModal(true)
      return
    }
    setIsClosing(true)
    onClose()
  }

  const handleDiscardChanges = () => {
    setShowUnsavedModal(false)
    setIsClosing(true)
    onClose()
  }

  const handleSaveAndClose = async () => {
    setShowUnsavedModal(false)
    await handleSave("draft")
    setIsClosing(true)
    onClose()
  }

  const handleCancelUnsaved = () => {
    setShowUnsavedModal(false)
  }

  const handleSave = async (status: "draft" | "live") => {
    console.log("handleSave called with status:", status)
    console.log("Current item:", item)
    console.log("Form state:", form.formState)
    
    setIsSaving(true)
    try {
      console.log("Triggering form validation...")
      const isValid = await form.trigger()
      console.log("Form validation result:", isValid)
      
      if (!isValid) {
        const errors = form.formState.errors
        console.log("Form validation errors:", errors)
        
        // Show specific error messages
        if (errors.categories) {
          toast.error("Please select at least one category")
        } else if (errors.name) {
          toast.error("Please enter a valid name")
        } else if (errors.price) {
          toast.error("Please enter a valid price")
        } else {
          toast.error("Please fix form errors before saving")
        }
        return
      }
      
      const formData = form.getValues()
      const itemData = {
        ...formData,
        status,
        id: item?.id || Date.now().toString(),
      }
      
      console.log("Form is dirty:", isDirty)
      console.log("Form data:", formData)
      console.log("Saving item data:", itemData)
      
      // Call onSave and wait for it to complete
      console.log("Calling onSave with:", itemData)
      await onSave(itemData)
      console.log("onSave completed successfully")
      
      // Reset form to clean state after successful save
      form.reset()
      toast.success("Item saved successfully!")
    } catch (error) {
      console.error("Save error:", error)
      toast.error("Failed to save item")
    } finally {
      setIsSaving(false)
    }
  }

  const handleDelete = () => {
    if (item) {
      onDelete(item.id)
      onClose()
    }
  }

  // Photo upload handlers
  const handlePhotoUpload = async (file: File) => {
    try {
      // Convert file to data URL for preview
      const reader = new FileReader()
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string
        form.setValue("image", imageUrl, { shouldDirty: true, shouldValidate: true })
        
        // Update photo state for PhotoUpload component
        setCurrentPhoto({
          id: Date.now().toString(),
          url: imageUrl,
          thumbnailUrl: imageUrl,
          status: "approved",
          uploadedAt: new Date(),
          approvedAt: new Date(),
          metadata: {
            size: file.size,
            width: 800,
            height: 800,
            format: file.type.split('/')[1] as 'jpg' | 'png' | 'webp',
          },
        })
      }
      reader.readAsDataURL(file)
      
      toast.success("Photo uploaded successfully")
    } catch (error) {
      toast.error("Failed to upload photo")
    }
  }

  const handlePhotoReplace = async (file: File) => {
    await handlePhotoUpload(file)
  }

  const handlePhotoRemove = async () => {
    form.setValue("image", "", { shouldDirty: true, shouldValidate: true })
    setCurrentPhoto(undefined)
    toast.success("Photo removed")
  }

  const handlePhotoWithdraw = async () => {
    // For now, just remove the photo
    await handlePhotoRemove()
  }

  const nameValue = form.watch("name")
  const descriptionValue = form.watch("description")
  const statusValue = form.watch("status")
  const availabilityModeValue = form.watch("availabilityMode")
  const dietaryTagsValue = form.watch("dietaryTags")
  const tagsValue = form.watch("tags")

  const getDietaryEmoji = (tag: string) => {
    const emojiMap: Record<string, string> = {
      'vegetarian': '🥬',
      'vegan': '🌱',
      'gluten-free': '🌾',
      'dairy-free': '🥛',
      'nut-free': '🥜',
      'sugar-free': '🍯',
      'keto': '🥑',
      'paleo': '🥩',
      'low-carb': '🥗',
      'high-protein': '💪',
      'organic': '🌿',
      'raw': '🥕',
      'halal': '☪️',
      'kosher': '✡️'
    }
    return emojiMap[tag] || '🥗'
  }

  const getAllergenEmoji = (allergen: string) => {
    const emojiMap: Record<string, string> = {
      'nuts': '🥜',
      'dairy': '🥛',
      'shellfish': '🦐',
      'gluten': '🌾',
      'soy': '🫘',
      'eggs': '🥚',
      'peanuts': '🥜',
      'tree nuts': '🌰',
      'fish': '🐟',
      'sesame': '🌰',
      'mustard': '🌶️',
      'celery': '🥬',
      'lupin': '🫘',
      'molluscs': '🐚'
    }
    return emojiMap[allergen.toLowerCase()] || '⚠️'
  }

  return (
    <Sheet open={isOpen} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className={cn(
          "w-full p-0 flex flex-col h-full",
          "sm:max-w-[480px] md:w-[480px]",
          "max-md:h-screen max-md:rounded-none max-md:border-none"
        )}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 border-b bg-white">
          <div className="flex items-center justify-between px-6 py-3">
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="icon" onClick={handleClose} className="size-8">
                <X className="size-4" />
              </Button>
              <SheetTitle className="text-lg font-semibold">
                {originalItem ? "Edit Item" : "New Item"}
              </SheetTitle>
            </div>

            {item && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="size-8">
                    <MoreVertical className="size-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem>Duplicate Item</DropdownMenuItem>
                  <DropdownMenuItem>View History</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-red-600" onClick={() => setShowDeleteConfirm(true)}>
                    Delete Item
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          {/* Unsaved Changes Banner */}
          {isDirty && (
            <div className="flex items-center gap-3 border-b border-amber-200 bg-amber-50 px-6 py-3">
              <AlertCircle className="size-4 text-amber-600" />
              <span className="flex-1 text-sm text-amber-900">You have unsaved changes</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => form.reset()}>
                  Discard
                </Button>
                <Button size="sm" onClick={() => handleSave("draft")} disabled={isSaving}>
                  Save
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col flex-1 min-h-0">
          <div className="sticky top-[55px] z-10 border-b bg-white">
            <TabsList className="w-full justify-start rounded-none border-0 bg-transparent p-0">
              <TabsTrigger
                value="basic"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-orange-500 data-[state=active]:text-orange-600"
              >
                Basic
              </TabsTrigger>
              <TabsTrigger
                value="customizations"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-orange-500 data-[state=active]:text-orange-600"
              >
                Customizations
              </TabsTrigger>
              <TabsTrigger
                value="availability"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-orange-500 data-[state=active]:text-orange-600"
              >
                Availability
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="p-6">
              {/* TAB 1: BASIC */}
              <TabsContent value="basic" className="mt-0 space-y-6">
                {/* Photo Upload */}
                <div className="space-y-2">
                  <Label>Photo</Label>
                  <PhotoUpload
                    currentPhoto={currentPhoto}
                    onUpload={handlePhotoUpload}
                    onReplace={handlePhotoReplace}
                    onRemove={handlePhotoRemove}
                    onWithdraw={handlePhotoWithdraw}
                    guidelines={true}
                  />
                </div>

                <Separator />

                {/* Item Information */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Item Information</h3>

                  <div className="space-y-2">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" placeholder="e.g., Caesar Salad" {...form.register("name")} />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>{form.formState.errors.name?.message}</span>
                      <span>{nameValue?.length || 0}/50</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      rows={4}
                      placeholder="Describe ingredients, portion size..."
                      {...form.register("description")}
                    />
                    <div className="flex justify-between text-xs text-gray-500">
                      <span>Best descriptions are 140-260 characters</span>
                      <span>{descriptionValue?.length || 0}/260</span>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Pricing */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Pricing</h3>

                  <div className="space-y-2">
                    <Label htmlFor="price">Price *</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">$</span>
                      <Input
                        id="price"
                        type="number"
                        step="0.01"
                        className="pl-7"
                        {...form.register("price", { valueAsNumber: true })}
                      />
                    </div>
                    <p className="text-xs text-gray-500">Base price for this item</p>
                  </div>
                </div>

                <Separator />

                {/* Categories */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Categories *</h3>
                  <p className="text-sm text-gray-600">Select at least one category</p>
                  {form.watch("categories")?.length === 0 && (
                    <div className="flex items-center gap-2 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
                      <AlertCircle className="size-4" />
                      Item won't be visible to customers without a category
                    </div>
                  )}
                  <CategorySelector
                    categories={(categories || []).map(cat => ({
                      id: cat.id,
                      label: cat.name,
                      icon: cat.emoji ? () => <span className="text-lg">{cat.emoji}</span> : undefined
                    }))}
                    selected={form.watch("categories") || []}
                    onChange={(selectedIds) => {
                      form.setValue("categories", selectedIds, { shouldDirty: true, shouldValidate: true })
                    }}
                    placeholder="Search categories..."
                  />
                  {form.formState.errors.categories && (
                    <div className="text-xs text-red-500 mt-1">
                      {form.formState.errors.categories.message}
                    </div>
                  )}
                </div>

                <Separator />

                {/* Tags */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Tags</h3>

                  <div className="space-y-3">
                    <Label>Dietary Tags</Label>
                    <div className="flex flex-wrap gap-2">
                      {(["vegetarian", "vegan", "gluten-free"] as const).map((tag) => (
                        <Button
                          key={tag}
                          type="button"
                          variant="outline"
                          size="sm"
                          className={cn(
                            dietaryTagsValue?.includes(tag) && "border-green-500 bg-green-100 text-green-700",
                          )}
                          onClick={() => {
                            const current = dietaryTagsValue || []
                            if (current.includes(tag)) {
                              form.setValue(
                                "dietaryTags",
                                current.filter((t) => t !== tag),
                                { shouldDirty: true, shouldValidate: true }
                              )
                            } else {
                              form.setValue("dietaryTags", [...current, tag], { shouldDirty: true, shouldValidate: true })
                            }
                          }}
                        >
                          {dietaryTagsValue?.includes(tag) && <Check className="mr-0.5 size-3" />}
                          <span className="mr-0.5">{getDietaryEmoji(tag)}</span>
                          {tag.charAt(0).toUpperCase() + tag.slice(1)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Attributes</Label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: "spicy", label: "Spicy", emoji: "🌶️" },
                        { value: "popular", label: "Popular", emoji: "🔥" },
                        { value: "new", label: "New", emoji: "✨" },
                        { value: "chef-pick", label: "Chef's Pick", emoji: "👨‍🍳" },
                      ].map((tag) => (
                        <Button
                          key={tag.value}
                          type="button"
                          variant="outline"
                          size="sm"
                          className={cn(
                            tagsValue?.includes(tag.value) && "border-orange-500 bg-orange-100 text-orange-700",
                          )}
                          onClick={() => {
                            const current = tagsValue || []
                            if (current.includes(tag.value)) {
                              form.setValue(
                                "tags",
                                current.filter((t) => t !== tag.value),
                                { shouldDirty: true, shouldValidate: true }
                              )
                            } else {
                              form.setValue("tags", [...current, tag.value], { shouldDirty: true, shouldValidate: true })
                            }
                          }}
                        >
                          {tagsValue?.includes(tag.value) && <Check className="mr-0.5 size-3" />}
                          <span className="mr-0.5">{tag.emoji}</span>
                          {tag.label}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Nutrition */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Nutrition (Optional)</h3>

                  <div className="space-y-2">
                    <Label htmlFor="calories">Calories</Label>
                    <Input
                      id="calories"
                      type="number"
                      placeholder="e.g., 350"
                      value={form.watch("nutrition.calories") || ""}
                      onChange={(e) =>
                        form.setValue("nutrition.calories", Number.parseInt(e.target.value) || undefined, { shouldDirty: true, shouldValidate: true })
                      }
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Allergens</Label>
                    <div className="flex flex-wrap gap-2">
                      {["Nuts", "Dairy", "Shellfish", "Gluten", "Soy", "Eggs"].map((allergen) => {
                        const allergens = form.watch("nutrition.allergens") || []
                        const isSelected = allergens.includes(allergen.toLowerCase())

                        return (
                          <Button
                            key={allergen}
                            type="button"
                            variant="outline"
                            size="sm"
                            className={cn(isSelected && "border-red-500 bg-red-50 text-red-700")}
                            onClick={() => {
                              if (isSelected) {
                                form.setValue(
                                  "nutrition.allergens",
                                  allergens.filter((a) => a !== allergen.toLowerCase()),
                                  { shouldDirty: true, shouldValidate: true }
                                )
                              } else {
                                form.setValue("nutrition.allergens", [...allergens, allergen.toLowerCase()], { shouldDirty: true, shouldValidate: true })
                              }
                            }}
                          >
                            {isSelected && <Check className="mr-0.5 size-3" />}
                            <span className="mr-0.5">{getAllergenEmoji(allergen)}</span>
                            {allergen}
                          </Button>
                        )
                      })}
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* TAB 2: CUSTOMIZATIONS */}
              <TabsContent value="customizations" className="mt-0 space-y-6">
                {form.watch("customizationGroups")?.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Settings2 className="mb-4 size-12 text-gray-400" />
                    <h3 className="mb-2 text-lg font-semibold">No customizations attached</h3>
                    <p className="mb-6 text-sm text-gray-600">
                      Add customization groups to let customers personalize this item
                    </p>
                    <Button>
                      <Plus className="mr-2 size-4" />
                      Attach First Group
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {form.watch("customizationGroups")?.map((group, index) => (
                      <div key={index} className="rounded-lg border p-4 hover:border-gray-300 hover:bg-gray-50">
                        <div className="flex items-start gap-3">
                          <GripVertical className="mt-1 size-5 text-gray-400" />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h4 className="font-semibold">{group}</h4>
                              <div className="flex gap-1">
                                <Button variant="ghost" size="icon" className="size-8">
                                  <Settings2 className="size-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="size-8"
                                  onClick={() => {
                                    const groups = form.watch("customizationGroups")
                                    form.setValue(
                                      "customizationGroups",
                                      groups.filter((_, i) => i !== index),
                                      { shouldDirty: true, shouldValidate: true }
                                    )
                                  }}
                                >
                                  <X className="size-4" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" className="w-full bg-transparent">
                      <Plus className="mr-2 size-4" />
                      Attach Customization Group
                    </Button>
                  </div>
                )}
              </TabsContent>

              {/* TAB 3: AVAILABILITY */}
              <TabsContent value="availability" className="mt-0 space-y-6">
                {/* Schedule */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Schedule</h3>

                  <RadioGroup
                    value={availabilityModeValue}
                    onValueChange={(value: "menu-hours" | "custom") => {
                      form.setValue("availabilityMode", value, { shouldDirty: true, shouldValidate: true })
                    }}
                  >
                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="menu-hours" id="menu-hours" />
                      <div className="flex-1">
                        <Label htmlFor="menu-hours" className="font-normal">
                          Follow menu hours
                        </Label>
                        <p className="text-sm text-gray-600">
                          Available during: Lunch Menu (11am-4pm), Dinner Menu (4pm-11pm)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="custom" id="custom" />
                      <div className="flex-1">
                        <Label htmlFor="custom" className="font-normal">
                          Set custom hours
                        </Label>
                        {availabilityModeValue === "custom" && (
                          <div className="mt-3 space-y-2">
                            <p className="text-sm text-gray-600">Custom scheduling options would go here</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </RadioGroup>
                </div>

                <Separator />

                {/* Status & Availability */}
                <div className="space-y-4">
                  <h3 className="font-semibold">Status & Availability</h3>

                  <RadioGroup
                    value={statusValue}
                    onValueChange={(value: MenuItem["status"]) => {
                      form.setValue("status", value, { shouldDirty: true, shouldValidate: true })
                    }}
                  >
                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="live" id="live" />
                      <Label htmlFor="live" className="font-normal">
                        🟢 Live (available now)
                      </Label>
                    </div>

                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="soldout" id="soldout" />
                      <div className="flex-1">
                        <Label htmlFor="soldout" className="font-normal">
                          🔴 Sold Out
                        </Label>
                        {statusValue === "soldout" && (
                          <p className="mt-1 text-sm text-gray-600">Remember to mark back in stock when available</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="hidden" id="hidden" />
                      <Label htmlFor="hidden" className="font-normal">
                        👻 Hidden (not visible to customers)
                      </Label>
                    </div>

                    <div className="flex items-start space-x-3">
                      <RadioGroupItem value="draft" id="draft" />
                      <Label htmlFor="draft" className="font-normal">
                        📝 Draft (not published yet)
                      </Label>
                    </div>
                  </RadioGroup>
                </div>
              </TabsContent>
            </div>
          </div>
        </Tabs>

        {/* Footer */}
        <SheetFooter className="sticky bottom-0 border-t bg-white p-4">
          <div className="flex w-full gap-2">
            <Button variant="ghost" onClick={handleClose}>
              Cancel
            </Button>
            <Button variant="outline" onClick={() => handleSave("draft")} disabled={isSaving}>
              Save Draft
            </Button>
            <Button
              className="bg-orange-600 hover:bg-orange-700"
              onClick={() => handleSave("live")}
              disabled={isSaving}
            >
              {isSaving ? "Saving..." : "Save & Publish"}
            </Button>
          </div>
        </SheetFooter>
      </SheetContent>

      {/* Unsaved Changes Modal */}
      <UnsavedChangesModal
        open={showUnsavedModal}
        onOpenChange={setShowUnsavedModal}
        onDiscard={handleDiscardChanges}
        onSave={handleSaveAndClose}
        onCancel={handleCancelUnsaved}
        isSaving={isSaving}
      />
    </Sheet>
  )
}

