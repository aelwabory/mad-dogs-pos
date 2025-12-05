"use client"

import { useMemo, useState } from "react"
import type { OrderItem } from "@/app/page"
import { Button } from "@/components/ui/button"
import { Check, ChevronLeft } from "lucide-react"

const TAX_RATE = 0.14

interface PaymentScreenProps {
  total: number
  items: OrderItem[]
  orderNumber: string
  onComplete: (paymentMethod: string | null) => void
  onBack: () => void
}

export function PaymentScreen({ total, items, orderNumber, onComplete, onBack }: PaymentScreenProps) {
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [showReceipt, setShowReceipt] = useState(false)

  // recompute subtotal + tax, just to show them nicely
  const { subtotal, tax } = useMemo(() => {
    const sub = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    return {
      subtotal: sub,
      tax: sub * TAX_RATE,
    }
  }, [items])

  const handlePaymentSelect = (method: string) => {
    setPaymentMethod(method)
    setProcessing(true)

    // Simulate processing
    setTimeout(() => {
      setProcessing(false)
      setShowReceipt(true)
    }, 800)
  }

  const handlePrintAndComplete = () => {
    try {
      window.print()
    } catch (e) {
      console.error("Print error:", e)
    }
    onComplete(paymentMethod)
  }

  if (showReceipt) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-background p-8">
        <div className="bg-card rounded-2xl shadow-xl p-8 max-w-2xl w-full border border-border">
          <div className="flex items-center justify-center mb-6">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center">
              <Check className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>

          <h2 className="text-2xl font-bold text-center mb-2 text-foreground">Payment Successful</h2>
          <p className="text-center text-muted-foreground mb-6">
            Order <span className="font-semibold text-foreground">{orderNumber}</span> has been paid.
          </p>

          {/* Receipt content */}
          <div className="border border-dashed border-border rounded-xl p-6 mb-6 text-sm">
            <div className="flex justify-between mb-2">
              <span className="font-semibold">Order #</span>
              <span>{orderNumber}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span className="font-semibold">Payment Method</span>
              <span>{paymentMethod ?? "N/A"}</span>
            </div>

            <hr className="my-4 border-border" />

            {/* Items */}
            <div className="space-y-3 mb-4">
              {items.map((item) => {
                const extrasPerUnit = item.extras.reduce((sum, e) => sum + e.price, 0)
                const lineTotal = item.price * item.quantity

                return (
                  <div key={item.id} className="border-b border-border pb-2 last:border-b-0">
                    <div className="flex justify-between">
                      <div>
                        <p className="font-semibold">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Qty {item.quantity} · Unit EGP {item.price.toFixed(2)}
                        </p>
                      </div>
                      <p className="font-semibold">EGP {lineTotal.toFixed(2)}</p>
                    </div>

                    {item.extras.length > 0 && (
                      <div className="mt-1 pl-4">
                        <p className="text-[11px] text-muted-foreground mb-1">Extras:</p>
                        <ul className="space-y-[2px]">
                          {item.extras.map((extra) => (
                            <li key={extra.id} className="text-[11px] text-muted-foreground">
                              • {extra.name} (+EGP {extra.price.toFixed(2)})
                            </li>
                          ))}
                        </ul>
                        {extrasPerUnit > 0 && (
                          <p className="text-[11px] text-muted-foreground mt-1">
                            Extras per unit: EGP {extrasPerUnit.toFixed(2)}
                          </p>
                        )}
                      </div>
                    )}

                    {item.notes && (
                      <p className="mt-1 text-[11px] italic text-muted-foreground pl-4">
                        Note: {item.notes}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>

            <hr className="my-4 border-border" />

            {/* Totals */}
            <div className="space-y-1">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>EGP {subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Tax (14%)</span>
                <span>EGP {tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold pt-1 border-t border-border mt-2">
                <span>Total</span>
                <span>EGP {total.toFixed(2)}</span>
              </div>
            </div>

            {/* Kitchen section on same page */}
            <hr className="my-4 border-border" />
            <p className="text-xs font-semibold mb-2">KITCHEN COPY</p>
            <ul className="space-y-1 text-xs">
              {items.map((item) => (
                <li key={`kitchen-${item.id}`}>
                  {item.quantity}x {item.name}
                  {item.extras.length > 0 && (
                    <> — {item.extras.map((e) => e.name).join(", ")}</>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <Button size="lg" className="w-full" onClick={handlePrintAndComplete}>
            Print &amp; New Order
          </Button>
        </div>
      </div>
    )
  }

  // Payment method selection screen
  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="p-6 border-b border-border">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ChevronLeft className="h-5 w-5" />
          <span>Back to Order</span>
        </button>
        <h1 className="text-3xl font-bold text-foreground">Select Payment Method</h1>
      </div>

      {/* Payment Options */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="max-w-3xl w-full">
          <div className="mb-8 text-center">
            <p className="text-muted-foreground mb-2">Amount to charge</p>
            <p className="text-6xl font-bold text-foreground">EGP {total.toFixed(2)}</p>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <button
              onClick={() => handlePaymentSelect("Cash")}
              className="bg-card hover:bg-accent hover:text-accent-foreground transition-all rounded-2xl p-12 shadow-lg border-2 border-border hover:border-primary text-center group"
            >
              <div className="text-6xl mb-4">💵</div>
              <h3 className="text-2xl font-bold text-card-foreground group-hover:text-accent-foreground">Cash</h3>
            </button>

            <button
              onClick={() => handlePaymentSelect("Card")}
              className="bg-card hover:bg-accent hover:text-accent-foreground transition-all rounded-2xl p-12 shadow-lg border-2 border-border hover:border-primary text-center group"
            >
              <div className="text-6xl mb-4">💳</div>
              <h3 className="text-2xl font-bold text-card-foreground group-hover:text-accent-foreground">Card</h3>
            </button>

            <button
              onClick={() => handlePaymentSelect("Wallet")}
              className="bg-card hover:bg-accent hover:text-accent-foreground transition-all rounded-2xl p-12 shadow-lg border-2 border-border hover:border-primary text-center group"
            >
              <div className="text-6xl mb-4">📱</div>
              <h3 className="text-2xl font-bold text-card-foreground group-hover:text-accent-foreground">Wallet</h3>
            </button>
          </div>

          {processing && (
            <div className="mt-8 text-center">
              <div className="inline-flex items-center gap-2 text-primary">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
                <span className="font-medium">Processing payment...</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
