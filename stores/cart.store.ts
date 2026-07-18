import { create } from 'zustand'
import type { ProductSnapshot, VariantSnapshot } from '@/lib/db/types'

export interface CartItemType {
  key: string             // `${product_id}-${variant_key}` untuk keunikan
  product_id: string
  product_snapshot: ProductSnapshot
  variant_snapshot?: VariantSnapshot[]
  variant_option_ids?: string[]
  qty: number
  unit_price: number      // base_price + sum(price_adjustments)
}

interface CartStore {
  items: CartItemType[]
  discount_amount: number
  addItem: (item: Omit<CartItemType, 'qty'>) => void
  updateQty: (key: string, qty: number) => void
  removeItem: (key: string) => void
  setDiscount: (amount: number) => void
  clearCart: () => void
  // Computed
  subtotal: () => number
  grandTotal: () => number
  totalItems: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  discount_amount: 0,

  addItem: (item) => set((state) => {
    const existing = state.items.find(i => i.key === item.key)
    if (existing) {
      return { items: state.items.map(i => i.key === item.key ? { ...i, qty: i.qty + 1 } : i) }
    }
    return { items: [...state.items, { ...item, qty: 1 }] }
  }),

  updateQty: (key, qty) => set((state) => ({
    items: qty <= 0
      ? state.items.filter(i => i.key !== key)
      : state.items.map(i => i.key === key ? { ...i, qty } : i)
  })),

  removeItem: (key) => set(state => ({ items: state.items.filter(i => i.key !== key) })),
  setDiscount: (amount) => set({ discount_amount: amount }),
  clearCart: () => set({ items: [], discount_amount: 0 }),

  subtotal: () => get().items.reduce((sum, i) => sum + i.unit_price * i.qty, 0),
  grandTotal: () => get().subtotal() - get().discount_amount,
  totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
}))