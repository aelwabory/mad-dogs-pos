"use client"

import { useEffect, useState } from "react"
import { addDoc, collection, onSnapshot, serverTimestamp } from "firebase/firestore"
import { db } from "@/lib/firebase"

import { OrderCart } from "@/components/order-cart"
import { MenuGrid } from "@/components/menu-grid"
import { ItemModal } from "@/components/item-modal"
import { CheckoutBar } from "@/components/checkout-bar"
import { PaymentScreen } from "@/components/payment-screen"

// 🔹 Types
export interface ExtraOption {
  id: string
  name: string
  price: number
}

export interface OrderItem {
  id: string
  name: string
  price: number              // price per unit INCLUDING extras
  quantity: number
  extras: ExtraOption[]      // now stores full extra objects
  notes: string
}

export interface MenuItem {
  id: string
  name: string
  price: number
  category: string
}

const TAX_RATE = 0.14 // 14%

export default function POSPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [extras, setExtras] = useState<ExtraOption[]>([])
  const [orderItems, setOrderItems] = useState<OrderItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>("Hot Dogs")
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null)
  const [showPayment, setShowPayment] = useState(false)
  const [currentOrderNumber, setCurrentOrderNumber] = useState<string | null>(null)

  // 🔄 Load menu items from Firestore `products`
  useEffect(() => {
    const ref = collection(db, "products")
    const unsub = onSnapshot(ref, (snap) => {
      const items: MenuItem[] = []
      snap.forEach((docSnap) => {
        const data: any = docSnap.data()
        if (data.available === false) return

        items.push({
          id: docSnap.id,
          name: data.name ?? "",
          price:
            typeof data.price === "number"
              ? data.price
              : parseFloat(String(data.price).replace(/[^\d.]/g, "")) || 0,
          category: data.category ?? "Hot Dogs",
        })
      })
      setMenuItems(items)
    })
    return () => unsub()
  }, [])

  // 🔄 Load extras from Firestore `extras` (only available ones)
  useEffect(() => {
    const ref = collection(db, "extras")
    const unsub = onSnapshot(ref, (snap) => {
      const list: ExtraOption[] = []
      snap.forEach((docSnap) => {
        const data: any = docSnap.data()
        if (data.available === false) return
        const price =
          typeof data.price === "number"
            ? data.price
            : parseFloat(String(data.price).replace(/[^\d.]/g, "")) || 0

        list.push({
          id: docSnap.id,
          name: data.name ?? "",
          price,
        })
      })
      setExtras(list)
    })
    return () => unsub()
  }, [])

  // ➕ Add item to order, with extras affecting price
  const addItemToOrder = (item: MenuItem, quantity: number, selectedExtras: ExtraOption[], notes: string) => {
    const extrasTotalPerUnit = selectedExtras.reduce((sum, extra) => sum + extra.price, 0)

    const newItem: OrderItem = {
      id: `${item.id}-${Date.now()}`,
      name: item.name,
      price: item.price + extrasTotalPerUnit, // base + extras
      quantity,
      extras: selectedExtras,
      notes,
    }

    setOrderItems((prev) => [...prev, newItem])
    setSelectedMenuItem(null)
  }

  const updateItemQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setOrderItems((prev) => prev.filter((item) => item.id !== itemId))
    } else {
      setOrderItems((prev) =>
        prev.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item)),
      )
    }
  }

  const clearOrder = () => {
    setOrderItems([])
  }

  const calculateSubtotal = () => {
    return orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  }

  const calculateTax = () => {
    return calculateSubtotal() * TAX_RATE
  }

  const calculateTotal = () => {
    return calculateSubtotal() + calculateTax()
  }

  const generateOrderNumber = () => {
    const random = Math.floor(Math.random() * 9000) + 1000
    return `MD-${random}`
  }

  const handleCharge = () => {
    if (orderItems.length === 0) return
    const orderNo = currentOrderNumber ?? generateOrderNumber()
    setCurrentOrderNumber(orderNo)
    setShowPayment(true)
  }

  // 💾 Save order to Firestore when payment is complete
  const handlePaymentComplete = async (paymentMethod: string | null) => {
    const subtotal = calculateSubtotal()
    const tax = calculateTax()
    const total = subtotal + tax
    const orderNumber = currentOrderNumber ?? generateOrderNumber()

    if (orderItems.length > 0) {
      try {
        await addDoc(collection(db, "orders"), {
          createdAt: serverTimestamp(),
          status: "completed",
          orderType: "dine_in",
          orderNumber,
          items: orderItems.map((item) => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            extras: item.extras.map((e) => ({
              id: e.id,
              name: e.name,
              price: e.price,
            })),
            notes: item.notes,
          })),
          subtotal,
          tax,
          total,
          paymentMethod: paymentMethod ?? "Unknown",
        })
      } catch (err) {
        console.error("Error saving order:", err)
      }
    }

    setOrderItems([])
    setShowPayment(false)
    setCurrentOrderNumber(null)
  }

  if (showPayment) {
    return (
      <PaymentScreen
        total={calculateTotal()}
        items={orderItems}
        orderNumber={currentOrderNumber ?? ""}
        onComplete={handlePaymentComplete}
        onBack={() => setShowPayment(false)}
      />
    )
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Left Side - Order Cart */}
      <div className="w-[380px] border-r border-border flex flex-col">
        <OrderCart
          items={orderItems}
          onUpdateQuantity={updateItemQuantity}
          onClearOrder={clearOrder}
          subtotal={calculateSubtotal()}
          tax={calculateTax()}
          total={calculateTotal()}
        />
      </div>

      {/* Right Side - Menu Grid */}
      <div className="flex-1 flex flex-col">
        <MenuGrid
          menuItems={menuItems}
          selectedCategory={selectedCategory}
          onCategoryChange={setSelectedCategory}
          onItemClick={setSelectedMenuItem}
        />
      </div>

      {/* Checkout Bar */}
      <CheckoutBar total={calculateTotal()} onCharge={handleCharge} />

      {/* Item Modal */}
      {selectedMenuItem && (
        <ItemModal
          item={selectedMenuItem}
          extras={extras}
          onClose={() => setSelectedMenuItem(null)}
          onAddToOrder={addItemToOrder}
        />
      )}
    </div>
  )
}
