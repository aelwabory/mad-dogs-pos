"use client"

import { Button } from "@/components/ui/button"

interface CheckoutBarProps {
  total: number
  onCharge: () => void
}

export function CheckoutBar({ total, onCharge }: CheckoutBarProps) {
  return (
    <div className="fixed bottom-0 left-[380px] right-0 bg-card border-t border-border p-4 shadow-lg">
      <div className="flex items-center justify-between max-w-[1400px] mx-auto">
        <div>
          <p className="text-sm text-muted-foreground mb-1">Total Amount</p>
          <p className="text-4xl font-bold text-foreground">${total.toFixed(2)}</p>
        </div>
        <Button size="lg" onClick={onCharge} disabled={total === 0} className="h-16 px-12 text-xl font-bold">
          Charge
        </Button>
      </div>
    </div>
  )
}
