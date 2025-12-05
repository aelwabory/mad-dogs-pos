"use client"

import type { OrderItem } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Minus, Plus, X } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"

interface OrderCartProps {
  items: OrderItem[]
  onUpdateQuantity: (itemId: string, newQuantity: number) => void
  onClearOrder: () => void
  subtotal: number
  tax: number
  total: number
}

export function OrderCart({ items, onUpdateQuantity, onClearOrder, subtotal, tax, total }: OrderCartProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-foreground">Current Order</h2>
          {items.length > 0 && (
            <Button variant="destructive" size="sm" onClick={onClearOrder} className="text-xs">
              Clear Order
            </Button>
          )}
        </div>
        <p className="text-sm text-muted-foreground">
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
      </div>

      {/* Order Items */}
      <ScrollArea className="flex-1 px-4">
        {items.length === 0 ? (
          <div className="flex items-center justify-center h-full text-center py-12">
            <p className="text-muted-foreground">No items in order</p>
          </div>
        ) : (
          <div className="space-y-3 py-4">
            {items.map((item) => (
              <div key={item.id} className="bg-card rounded-lg p-3 shadow-sm border border-border">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-medium text-card-foreground">{item.name}</h3>
                    {item.extras.length > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        + {item.extras.map((e) => e.name).join(", ")}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-xs text-muted-foreground italic mt-1">Note: {item.notes}</p>
                    )}
                  </div>
                  <button
                    onClick={() => onUpdateQuantity(item.id, 0)}
                    className="text-muted-foreground hover:text-destructive transition-colors ml-2"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      className="h-8 w-8 p-0"
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      className="h-8 w-8 p-0"
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                  <span className="font-semibold text-foreground">
                    EGP {(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Totals */}
      <div className="border-t border-border p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <span className="font-medium">EGP {subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Tax (14%)</span>
          <span className="font-medium">EGP {tax.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-lg font-bold pt-2 border-t border-border">
          <span>Total</span>
          <span>EGP {total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  )
}
