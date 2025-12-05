"use client"

import type { MenuItem } from "@/app/page"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

interface MenuGridProps {
  menuItems: MenuItem[]
  selectedCategory: string
  onCategoryChange: (category: string) => void
  onItemClick: (item: MenuItem) => void
}

// 🔹 Make sure categories match admin exactly
const categories = ["Hot Dogs", "Sliders", "Sides", "Waffles", "Drinks"]

export function MenuGrid({
  menuItems,
  selectedCategory,
  onCategoryChange,
  onItemClick,
}: MenuGridProps) {
  const filteredItems = menuItems.filter(
    (item) =>
      item.category?.trim().toLowerCase() ===
      selectedCategory.trim().toLowerCase()
  )

  return (
    <div className="flex flex-col h-full">
      {/* Header with Logo */}
      <div className="p-6 border-b border-border">
        <h1 className="text-3xl font-bold text-primary">Mad Dogs 73</h1>
        <p className="text-sm text-muted-foreground">Point of Sale System</p>
      </div>

      {/* Category Tabs */}
      <div className="border-b border-border px-6 py-3">
        <div className="flex gap-2 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => onCategoryChange(category)}
              className="whitespace-nowrap font-medium"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Menu Grid */}
      <ScrollArea className="flex-1">
        <div className="p-6">
          <div className="grid grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onItemClick(item)}
                className="bg-card hover:bg-accent hover:text-accent-foreground transition-colors rounded-lg p-6 shadow-sm border border-border text-left group"
              >
                <h3 className="font-semibold text-lg mb-2 text-card-foreground group-hover:text-accent-foreground">
                  {item.name}
                </h3>
                <p className="text-2xl font-bold text-primary group-hover:text-accent-foreground">
                  ${item.price.toFixed(2)}
                </p>
              </button>
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
