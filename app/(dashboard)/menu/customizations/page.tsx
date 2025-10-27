"use client"

import { useState, useCallback } from "react"
import { CustomizationsContent } from "@/components/customizations-content"
import { CustomizationDrawer } from "@/components/customization-drawer"
import { useMenu } from "../menu-context"
import { toast } from "sonner"
import type { CustomizationGroup } from "@/types/customization"

export default function MenuCustomizationsPage() {
  const { customizationGroups, createCustomizationGroup, updateCustomizationGroup, deleteCustomizationGroup, duplicateCustomizationGroup } = useMenu()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [editingGroup, setEditingGroup] = useState<CustomizationGroup | null>(null)

  const handleCreateGroup = useCallback(() => {
    setEditingGroup(null)
    setDrawerOpen(true)
  }, [])

  const handleEditGroup = useCallback((id: string) => {
    const group = customizationGroups.find(g => g.id === id)
    if (!group) return
    
    setEditingGroup(group)
    setDrawerOpen(true)
  }, [customizationGroups])

  const handleSaveGroup = useCallback((groupData: CustomizationGroup) => {
    if (editingGroup) {
      updateCustomizationGroup(editingGroup.id, groupData)
      toast.success("Customization group updated")
    } else {
      createCustomizationGroup(groupData)
      toast.success("Customization group created")
    }
    setDrawerOpen(false)
    setEditingGroup(null)
  }, [editingGroup, updateCustomizationGroup, createCustomizationGroup])

  const handleDeleteGroup = useCallback((id: string) => {
    const group = customizationGroups.find(g => g.id === id)
    if (!group) return

    // Check if group is being used by items
    if (group.itemCount > 0) {
      const confirmDelete = confirm(
        `This customization group is used by ${group.itemCount} items. Deleting it will remove it from all items. Continue?`
      )
      if (!confirmDelete) return
    }

    deleteCustomizationGroup(id)
    toast.success(`${group.name} deleted`)
  }, [customizationGroups, deleteCustomizationGroup])

  const handleDuplicateGroup = useCallback((id: string) => {
    const group = customizationGroups.find(g => g.id === id)
    if (!group) return

    duplicateCustomizationGroup(id)
    toast.success(`${group.name} duplicated`)
  }, [customizationGroups, duplicateCustomizationGroup])

  return (
    <div className="container mx-auto py-8 px-4">
      <CustomizationsContent
        groups={customizationGroups}
        onCreateGroup={handleCreateGroup}
        onEditGroup={handleEditGroup}
        onDeleteGroup={handleDeleteGroup}
        onDuplicateGroup={handleDuplicateGroup}
      />

      <CustomizationDrawer
        group={editingGroup}
        isOpen={drawerOpen}
        onClose={() => {
          setDrawerOpen(false)
          setEditingGroup(null)
        }}
        onSave={handleSaveGroup}
        onDelete={handleDeleteGroup}
        availableGroups={customizationGroups}
      />
    </div>
  )
}
