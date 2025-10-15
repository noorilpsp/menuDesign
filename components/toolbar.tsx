"use client"

import { useState, useEffect } from "react"
import { Search, Grid3x3, List, ChevronDown, ChevronsUpDown, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"
import { useDebounce } from "@/hooks/use-debounce"

interface ToolbarProps {
  searchQuery: string
  onSearchChange: (query: string) => void
  selectedView: "grid" | "list"
  onViewChange: (view: "grid" | "list") => void
  selectedStatus: string
  onStatusChange: (status: string) => void
  selectedCategories: string[]
  onCategoriesChange: (categories: string[]) => void
  selectedTags: string[]
  onTagsChange: (tags: string[]) => void
  onAddItem: () => void
  isCollapsed: boolean
  onToggleCollapse: () => void
  totalItems?: number
}

const mockCategories = ["Appetizers", "Salads", "Pizzas", "Pasta", "Desserts"]
const mockTags = ["Vegan", "Vegetarian", "Gluten-Free", "Spicy", "Popular", "New"]
const statusOptions = ["All", "Live", "Draft", "Hidden", "Sold Out"]

export function Toolbar({
  searchQuery,
  onSearchChange,
  selectedView,
  onViewChange,
  selectedStatus,
  onStatusChange,
  selectedCategories,
  onCategoriesChange,
  selectedTags,
  onTagsChange,
  onAddItem,
  isCollapsed,
  onToggleCollapse,
  totalItems = 127,
}: ToolbarProps) {
  const [localSearchQuery, setLocalSearchQuery] = useState(searchQuery)
  const [isSearching, setIsSearching] = useState(false)
  const debouncedSearchQuery = useDebounce(localSearchQuery, 250)

  // Update parent when debounced value changes
  useEffect(() => {
    if (debouncedSearchQuery !== searchQuery) {
      onSearchChange(debouncedSearchQuery)
      setIsSearching(false)
    }
  }, [debouncedSearchQuery, searchQuery, onSearchChange])

  // Handle local search input
  const handleSearchChange = (value: string) => {
    setLocalSearchQuery(value)
    setIsSearching(true)
  }

  // Keyboard shortcut for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault()
        document.getElementById("toolbar-search")?.focus()
      }
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [])

  const handleCategoryToggle = (category: string) => {
    const newCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((c) => c !== category)
      : [...selectedCategories, category]
    onCategoriesChange(newCategories)
  }

  const handleTagToggle = (tag: string) => {
    const newTags = selectedTags.includes(tag) ? selectedTags.filter((t) => t !== tag) : [...selectedTags, tag]
    onTagsChange(newTags)
  }

  const handleClearFilters = () => {
    onStatusChange("All")
    onCategoriesChange([])
    onTagsChange([])
    setLocalSearchQuery("")
    onSearchChange("")
  }

  const hasActiveFilters =
    selectedStatus !== "All" || selectedCategories.length > 0 || selectedTags.length > 0 || searchQuery !== ""

  return (
    <div className="bg-white border-b border-gray-200">
      {/* Desktop Layout */}
      <div className="hidden lg:flex items-center justify-between gap-3 h-16 px-6">
        {/* Left: Search */}
        <div className="relative w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            id="toolbar-search"
            type="text"
            placeholder={`Search ${totalItems} items...`}
            value={localSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9 pr-16"
            aria-describedby="search-count"
            aria-label="Search menu items"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border border-gray-200 bg-gray-50 px-1.5 font-mono text-xs font-medium text-gray-600">
            ⌘K
          </kbd>
          {isSearching && (
            <div className="absolute right-12 top-1/2 -translate-y-1/2">
              <div className="h-3 w-3 animate-spin rounded-full border-2 border-gray-300 border-t-orange-600" />
            </div>
          )}
        </div>

        {/* Center: Filters */}
        <div className="flex items-center gap-2">
          {/* Status Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                Status: {selectedStatus}
                {selectedStatus !== "All" && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                    1
                  </Badge>
                )}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {statusOptions.map((status) => (
                <DropdownMenuItem
                  key={status}
                  onClick={() => onStatusChange(status)}
                  className={cn(selectedStatus === status && "bg-gray-100")}
                >
                  {status}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Category Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                Categories
                {selectedCategories.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 min-w-5 rounded-full px-1.5 flex items-center justify-center"
                    aria-live="polite"
                  >
                    {selectedCategories.length}
                  </Badge>
                )}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {mockCategories.map((category) => (
                <DropdownMenuCheckboxItem
                  key={category}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={() => handleCategoryToggle(category)}
                >
                  {category}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Tags Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                Tags
                {selectedTags.length > 0 && (
                  <Badge
                    variant="secondary"
                    className="ml-1 h-5 min-w-5 rounded-full px-1.5 flex items-center justify-center"
                    aria-live="polite"
                  >
                    {selectedTags.length}
                  </Badge>
                )}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {mockTags.map((tag) => (
                <DropdownMenuCheckboxItem
                  key={tag}
                  checked={selectedTags.includes(tag)}
                  onCheckedChange={() => handleTagToggle(tag)}
                >
                  {tag}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Clear Filters */}
          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Clear all
            </Button>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <ToggleGroup
            type="single"
            value={selectedView}
            onValueChange={(value) => value && onViewChange(value as "grid" | "list")}
          >
            <ToggleGroupItem value="grid" aria-label="Grid view">
              <Grid3x3 className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <List className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>

          {/* Collapse Toggle */}
          <Button
            variant="outline"
            size="icon"
            onClick={onToggleCollapse}
            aria-label="Collapse categories"
            title="Collapse categories"
          >
            <ChevronsUpDown className="h-4 w-4" />
          </Button>

          {/* Add Button */}
          <Button onClick={onAddItem} className="bg-orange-600 hover:bg-orange-700">
            <Plus className="h-4 w-4 mr-2" />
            New Item
          </Button>
        </div>
      </div>

      {/* Tablet Layout (768-1023px) */}
      <div className="hidden md:flex lg:hidden flex-col gap-3 p-4">
        {/* Row 1: Search + View Toggle */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder={`Search ${totalItems} items...`}
              value={localSearchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
          <ToggleGroup
            type="single"
            value={selectedView}
            onValueChange={(value) => value && onViewChange(value as "grid" | "list")}
          >
            <ToggleGroupItem value="grid" aria-label="Grid view">
              <Grid3x3 className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view">
              <List className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        {/* Row 2: Filters + Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 flex-1 overflow-x-auto scrollbar-hide">
            {/* Status Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 whitespace-nowrap bg-transparent">
                  Status: {selectedStatus}
                  {selectedStatus !== "All" && (
                    <Badge
                      variant="secondary"
                      className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center"
                    >
                      1
                    </Badge>
                  )}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                {statusOptions.map((status) => (
                  <DropdownMenuItem
                    key={status}
                    onClick={() => onStatusChange(status)}
                    className={cn(selectedStatus === status && "bg-gray-100")}
                  >
                    {status}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Category Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 whitespace-nowrap bg-transparent">
                  Categories
                  {selectedCategories.length > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 min-w-5 rounded-full px-1.5">
                      {selectedCategories.length}
                    </Badge>
                  )}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {mockCategories.map((category) => (
                  <DropdownMenuCheckboxItem
                    key={category}
                    checked={selectedCategories.includes(category)}
                    onCheckedChange={() => handleCategoryToggle(category)}
                  >
                    {category}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Tags Filter */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2 whitespace-nowrap bg-transparent">
                  Tags
                  {selectedTags.length > 0 && (
                    <Badge variant="secondary" className="ml-1 h-5 min-w-5 rounded-full px-1.5">
                      {selectedTags.length}
                    </Badge>
                  )}
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                {mockTags.map((tag) => (
                  <DropdownMenuCheckboxItem
                    key={tag}
                    checked={selectedTags.includes(tag)}
                    onCheckedChange={() => handleTagToggle(tag)}
                  >
                    {tag}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {hasActiveFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="text-sm text-gray-600 whitespace-nowrap"
              >
                Clear all
              </Button>
            )}
          </div>

          <Button variant="outline" size="icon" onClick={onToggleCollapse} aria-label="Collapse categories">
            <ChevronsUpDown className="h-4 w-4" />
          </Button>

          <Button onClick={onAddItem} className="bg-orange-600 hover:bg-orange-700 whitespace-nowrap">
            <Plus className="h-4 w-4 mr-2" />
            New Item
          </Button>
        </div>
      </div>

      {/* Mobile Layout (<768px) */}
      <div className="flex md:hidden flex-col gap-3 p-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder={`Search ${totalItems} items...`}
            value={localSearchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Filters - Horizontal Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide snap-x snap-mandatory pb-1">
          {/* Status Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 whitespace-nowrap snap-start bg-transparent">
                Status: {selectedStatus}
                {selectedStatus !== "All" && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 flex items-center justify-center">
                    1
                  </Badge>
                )}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {statusOptions.map((status) => (
                <DropdownMenuItem
                  key={status}
                  onClick={() => onStatusChange(status)}
                  className={cn(selectedStatus === status && "bg-gray-100")}
                >
                  {status}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Category Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 whitespace-nowrap snap-start bg-transparent">
                Categories
                {selectedCategories.length > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 min-w-5 rounded-full px-1.5">
                    {selectedCategories.length}
                  </Badge>
                )}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {mockCategories.map((category) => (
                <DropdownMenuCheckboxItem
                  key={category}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={() => handleCategoryToggle(category)}
                >
                  {category}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Tags Filter */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2 whitespace-nowrap snap-start bg-transparent">
                Tags
                {selectedTags.length > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 min-w-5 rounded-full px-1.5">
                    {selectedTags.length}
                  </Badge>
                )}
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-56">
              {mockTags.map((tag) => (
                <DropdownMenuCheckboxItem
                  key={tag}
                  checked={selectedTags.includes(tag)}
                  onCheckedChange={() => handleTagToggle(tag)}
                >
                  {tag}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearFilters}
              className="text-sm text-gray-600 whitespace-nowrap snap-start"
            >
              Clear all
            </Button>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ToggleGroup
            type="single"
            value={selectedView}
            onValueChange={(value) => value && onViewChange(value as "grid" | "list")}
            className="flex-1"
          >
            <ToggleGroupItem value="grid" aria-label="Grid view" className="flex-1">
              <Grid3x3 className="h-4 w-4" />
            </ToggleGroupItem>
            <ToggleGroupItem value="list" aria-label="List view" className="flex-1">
              <List className="h-4 w-4" />
            </ToggleGroupItem>
          </ToggleGroup>

          <Button variant="outline" size="icon" onClick={onToggleCollapse} aria-label="Collapse categories">
            <ChevronsUpDown className="h-4 w-4" />
          </Button>
        </div>

        {/* Add Button - Full Width */}
        <Button onClick={onAddItem} className="w-full bg-orange-600 hover:bg-orange-700">
          <Plus className="h-4 w-4 mr-2" />
          New Item
        </Button>
      </div>
    </div>
  )
}
