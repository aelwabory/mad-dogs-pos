"use client"

import { useState } from "react"
import type { MenuItem, ExtraOption } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Minus, Plus, X } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface ItemModalProps {
  item: MenuItem
  extras: ExtraOption[]
  onClose: () => void
  onAddToOrder: (item: MenuItem, quantity: number, extras: ExtraOption[], notes: string) => void
}

export function ItemModal({ item, extras, onClose, onAddToOrder }: ItemModalProps) {
  const [quantity, setQuantity] = useState(1)
  const [selectedExtras, setSelectedExtras] = useState<ExtraOption[]>([])
  const [notes, setNotes] = useState("")

  const toggleExtra = (extra: ExtraOption) => {
    setSelectedExtras((prev) =>
      prev.some((e) => e.id === extra.id)
        ? prev.filter((e) => e.id !== extra.id)
        : [...prev, extra],
    )
  }

  const handleAdd = () => {
    onAddToOrder(item, quantity, selectedExtras, notes)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{item.name}</h2>
            <p className="text-xl font-semibold text-primary mt-1">
              EGP {item.price.toFixed(2)}
            </p>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <ScrollArea className="flex-1 p-6">
          {/* Quantity */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-3 text-foreground">Quantity</label>
            <div className="flex items-center gap-4">
              <Button
                size="lg"
                variant="outline"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="h-12 w-12 p-0"
              >
                <Minus className="h-5 w-5" />
              </Button>
              <span className="text-2xl font-bold w-12 text-center">{quantity}</span>
              <Button
                size="lg"
                variant="outline"
                onClick={() => setQuantity(quantity + 1)}
                className="h-12 w-12 p-0"
              >
                <Plus className="h-5 w-5" />
              </Button>
            </div>
          </div>

          {/* Extras */}
          <div className="mb-6">
            <label className="block text-sm font-medium mb-3 text-foreground">Add Extras</label>
            {extras.length === 0 ? (
              <p className="text-sm text-muted-foreground">No extras configured in admin.</p>
            ) : (
              <div className="space-y-3">
                {extras.map((extra) => {
                  const checked = selectedExtras.some((e) => e.id === extra.id)
                  return (
                    <div key={extra.id} className="flex items-center justify-between gap-3">
                      <div className="flex items-center space-x-3">
                        <Checkbox
                          id={extra.id}
                          checked={checked}
                          onCheckedChange={() => toggleExtra(extra)}
                        />
                        <label
                          htmlFor={extra.id}
                          className="text-sm font-medium cursor-pointer text-foreground"
                        >
                          {extra.name}
                        </label>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        + EGP {extra.price.toFixed(2)}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium mb-3 text-foreground">Custom Notes</label>
            <Textarea
              placeholder="Add any special instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="min-h-[100px] resize-none"
            />
          </div>
        </ScrollArea>

        {/* Footer */}
        <div className="p-6 border-t border-border">
          <Button onClick={handleAdd} className="w-full h-14 text-lg font-semibold" size="lg">
            Add to Order
          </Button>
        </div>
      </div>
    </div>
  )
}
