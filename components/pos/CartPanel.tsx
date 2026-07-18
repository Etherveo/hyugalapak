'use client'
import { useState } from 'react'
import { ShoppingCart } from 'lucide-react'
import { useCartStore } from '@/stores/cart.store'
import { formatRupiah } from '@/lib/utils/format'
import { CartItem } from './CartItem'
import { PaymentModal } from './PaymentModal'

export function CartPanel() {
  const { items, subtotal, grandTotal, clearCart } = useCartStore()
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)

  if (items.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center bg-muted/10 p-6 text-center text-muted-foreground">
        <ShoppingCart className="h-12 w-12 mb-4 opacity-20" />
        <p className="font-medium">Keranjang masih kosong</p>
        <p className="text-sm mt-1">Silakan pilih produk dari menu</p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col bg-background">
      {/* Header Panel */}
      <div className="flex items-center justify-between border-b p-4">
        <h2 className="font-semibold flex items-center gap-2">
          <ShoppingCart className="h-5 w-5" />
          Pesanan Saat Ini
        </h2>
        <button 
          onClick={clearCart}
          className="text-xs text-destructive hover:underline font-medium"
        >
          Kosongkan
        </button>
      </div>

      {/* List Item (Scrollable) */}
      <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">
        {items.map(item => (
          <CartItem key={item.key} item={item} />
        ))}
      </div>

      {/* Summary & Checkout Button */}
      <div className="border-t bg-card p-4 space-y-4 shadow-[0_-4px_6px_-1px_rgb(0,0,0,0.05)] z-10">
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>{formatRupiah(subtotal())}</span>
          </div>
          {/* Nanti fitur diskon bisa ditambahkan di sini */}
          <div className="flex justify-between font-bold text-lg pt-2 border-t">
            <span>Total</span>
            <span className="text-primary">{formatRupiah(grandTotal())}</span>
          </div>
        </div>

        <button 
          onClick={() => setIsPaymentModalOpen(true)}
          className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-bold text-primary-foreground hover:bg-primary/90 active:scale-[0.98] transition-all"
        >
          Bayar {formatRupiah(grandTotal())}
        </button>
      </div>

      {/* Panggil komponen modal di paling bawah sebelum tag penutup </div> utama */}
      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
      />
    </div>
  )
}