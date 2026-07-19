'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { X, CheckCircle2 } from 'lucide-react'
import { useCartStore } from '@/stores/cart.store'
import { formatRupiah } from '@/lib/utils/format'
import { useAction } from '@/hooks/use-action'
import type { PaymentMethod } from '@/lib/db/types'
import { toast } from 'sonner'

interface PaymentModalProps {
  isOpen: boolean
  onClose: () => void
}

export function PaymentModal({ isOpen, onClose }: PaymentModalProps) {
  const router = useRouter()
  const run = useAction()
  const { items, grandTotal, discount_amount, clearCart } = useCartStore()
  
  const [methods, setMethods] = useState<PaymentMethod[]>([])
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null)
  const [paymentAmount, setPaymentAmount] = useState<number | ''>('')
  
  const total = grandTotal()
  const change = typeof paymentAmount === 'number' ? paymentAmount - total : 0
  const isCash = selectedMethod?.type === 'cash'
  
  // Fetch metode pembayaran aktif saat modal dibuka
  useEffect(() => {
    if (isOpen) {
      fetch('/api/payment-methods')
        .then(res => res.json())
        .then(json => {
          if (json.success) setMethods(json.data)
        })
    } else {
      // Reset state ketika modal ditutup
      setSelectedMethod(null)
      setPaymentAmount('')
    }
  }, [isOpen])

  // Otomatis isi nominal sesuai total jika memilih pembayaran non-tunai
  useEffect(() => {
    if (selectedMethod && !isCash) {
      setPaymentAmount(total)
    } else if (selectedMethod && isCash) {
      setPaymentAmount('')
    }
  }, [selectedMethod, total, isCash])

  const handleCheckout = () => {
    if (!selectedMethod) return toast.error('Pilih metode pembayaran')
    if (paymentAmount === '' || paymentAmount < total) {
      return toast.error('Uang pembayaran kurang')
    }

    // Format item keranjang sesuai standar Database Wrapper
    const formattedItems = items.map(item => ({
      product_id: item.product_id,
      product_snapshot: item.product_snapshot,
      // variant_snapshot: item.variant_snapshot || null,
      // variant_option_ids: item.variant_option_ids || null,
      variant_snapshot: item.variant_snapshot || undefined,
      variant_option_ids: item.variant_option_ids || undefined,
      qty: item.qty,
      unit_price: item.unit_price,
      discount_amount: 0, 
      subtotal: item.unit_price * item.qty
    }))

    const payload = {
      payment_method_id: selectedMethod.id,
      payment_amount: paymentAmount,
      discount_amount: discount_amount,
      notes: null,
      items: formattedItems
    }

    run(
      async () => {
        const res = await fetch('/api/transactions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || 'Transaksi gagal')
        return data.data
      },
      {
        loadingMessage: 'Memproses pembayaran...',
        successMessage: 'Transaksi berhasil!',
        onSuccess: (result) => {
          clearCart()
          onClose()
          // Redirect ke halaman struk digital
          router.push(`/struk/${result.transaction_id}`)
        }
      }
    )
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-background shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-lg font-bold">Pembayaran</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-muted active:scale-95 transition-all">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Total Tagihan */}
          <div className="flex flex-col items-center justify-center rounded-xl bg-primary/10 py-6 text-center text-primary">
            <p className="text-sm font-medium opacity-80">Total Tagihan</p>
            <p className="text-4xl font-black">{formatRupiah(total)}</p>
          </div>

          {/* Pilih Metode Pembayaran */}
          <div className="space-y-3">
            <label className="text-sm font-semibold">Metode Pembayaran</label>
            <div className="grid grid-cols-2 gap-3">
              {methods.map(method => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method)}
                  className={`flex items-center justify-between rounded-xl border p-4 text-left transition-all ${
                    selectedMethod?.id === method.id
                      ? 'border-primary bg-primary/5 ring-1 ring-primary'
                      : 'hover:border-primary/50'
                  }`}
                >
                  <span className="font-medium text-sm">{method.name}</span>
                  {selectedMethod?.id === method.id && <CheckCircle2 className="h-4 w-4 text-primary" />}
                </button>
              ))}
            </div>
          </div>

          {/* Input Nominal (Khusus Tunai) */}
          {selectedMethod && (
            <div className="space-y-3 animate-in slide-in-from-bottom-2 duration-300">

              {selectedMethod?.type === 'qris' && selectedMethod.image_url && (
                <div className="mt-4 flex justify-center">
                  <img 
                    src={selectedMethod.image_url} 
                    alt="Scan QRIS" 
                    className="h-48 w-48 rounded-lg border object-cover shadow-sm" 
                  />
                </div>
              )}

              {selectedMethod?.type === 'bank' && selectedMethod.provider_details && (
                <div className="mt-4 rounded-lg bg-blue-50 p-4 text-blue-800 text-center text-sm font-medium">
                  Silakan transfer ke:<br/>
                  <span className="text-lg font-bold">{selectedMethod.provider_details}</span>
                </div>
              )}

              <label className="text-sm font-semibold">
                Uang Diterima {isCash && <span className="text-muted-foreground font-normal">(Input Manual)</span>}
              </label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value === '' ? '' : Number(e.target.value))}
                disabled={!isCash}
                placeholder="Masukkan nominal"
                className="w-full rounded-xl border border-input bg-background px-4 py-3 text-lg font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:bg-muted"
              />
              
              {/* Quick Cash Buttons */}
              {isCash && (
                <div className="flex gap-2 pt-2">
                  <button onClick={() => setPaymentAmount(total)} className="flex-1 rounded-lg border bg-muted/50 py-2 text-xs font-medium hover:bg-muted">Uang Pas</button>
                  <button onClick={() => setPaymentAmount(50000)} className="flex-1 rounded-lg border bg-muted/50 py-2 text-xs font-medium hover:bg-muted">50K</button>
                  <button onClick={() => setPaymentAmount(100000)} className="flex-1 rounded-lg border bg-muted/50 py-2 text-xs font-medium hover:bg-muted">100K</button>
                </div>
              )}

              {/* Tampilan Kembalian */}
              {change > 0 && typeof paymentAmount === 'number' && (
                <div className="flex justify-between rounded-xl bg-orange-500/10 p-4 text-orange-600 border border-orange-500/20">
                  <span className="font-medium">Kembalian</span>
                  <span className="font-bold">{formatRupiah(change)}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-6 bg-muted/30">
          <button
            onClick={handleCheckout}
            disabled={!selectedMethod || typeof paymentAmount !== 'number' || paymentAmount < total}
            className="w-full rounded-xl bg-primary py-4 text-base font-bold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none"
          >
            Selesaikan Pembayaran
          </button>
        </div>
      </div>
    </div>
  )
}