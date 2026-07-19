'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, X, AlertTriangle } from 'lucide-react'
import { useAction } from '@/hooks/use-action'
import { formatRupiah, formatDate } from '@/lib/utils/format'
import type { Transaction } from '@/lib/db/types'

export function TransactionDetailModal({ transaction }: { transaction: Transaction }) {
  const router = useRouter()
  const run = useAction()
  
  const [isOpen, setIsOpen] = useState(false)
  const [isVoiding, setIsVoiding] = useState(false)
  const [voidReason, setVoidReason] = useState('')

  const handleVoid = (e: React.FormEvent) => {
    e.preventDefault()
    if (!voidReason.trim()) return

    run(
      async () => {
        const res = await fetch(`/api/transactions/${transaction.id}/void`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason: voidReason })
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || 'Gagal membatalkan transaksi')
      },
      {
        loadingMessage: 'Memproses pembatalan...',
        successMessage: 'Transaksi berhasil dibatalkan (Void)',
        onSuccess: () => {
          setIsVoiding(false)
          setIsOpen(false)
          setVoidReason('')
          router.refresh() // Refresh tabel di belakang
        }
      }
    )
  }

  // Helper untuk mendapatkan nama item dari JSON snapshot
  const getItemName = (item: any) => {
    let name = item.product_snapshot?.name || 'Produk Unknown'
    if (item.variant_snapshot && item.variant_snapshot.length > 0) {
      const variants = item.variant_snapshot.map((v: any) => v.option).join(', ')
      name += ` (${variants})`
    }
    return name
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-1 rounded-md bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground hover:bg-secondary/80 transition-colors"
      >
        <Eye className="h-4 w-4" />
        Detail
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="flex w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-background shadow-2xl max-h-[90vh]">
            
            {/* Header Modal */}
            <div className="flex items-center justify-between border-b px-6 py-4 bg-muted/30">
              <div>
                <h2 className="text-lg font-bold">Detail Transaksi</h2>
                <p className="text-xs text-muted-foreground font-mono mt-0.5">{transaction.id}</p>
              </div>
              <button onClick={() => { setIsOpen(false); setIsVoiding(false) }} className="rounded-full p-2 hover:bg-muted transition-colors">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Body Modal (Bisa di-scroll) */}
            <div className="overflow-y-auto p-6 space-y-6">
              
              {/* Info Dasar */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Waktu</p>
                  <p className="font-semibold">{formatDate(transaction.created_at)}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Kasir</p>
                  <p className="font-semibold">{transaction.cashier?.name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Metode Bayar</p>
                  <p className="font-semibold">{transaction.payment_method?.name || 'Unknown'}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Status</p>
                  <p className={`font-bold ${transaction.status === 'paid' ? 'text-green-600' : 'text-destructive'}`}>
                    {transaction.status === 'paid' ? 'LUNAS' : 'DIBATALKAN (VOID)'}
                  </p>
                </div>
              </div>

              {/* Jika sudah di-void, tampilkan alasannya */}
              {transaction.status === 'voided' && transaction.void_reason && (
                <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive flex gap-2 items-start">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-bold">Alasan Batal:</p>
                    <p>{transaction.void_reason}</p>
                  </div>
                </div>
              )}

              {/* Daftar Item */}
              <div>
                <h3 className="font-bold text-sm mb-3 border-b pb-2">Rincian Pesanan</h3>
                <div className="space-y-3">
                  {transaction.items?.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <div className="flex-1">
                        <p className="font-medium">{getItemName(item)}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.qty} x {formatRupiah(item.unit_price)}
                        </p>
                      </div>
                      <p className="font-semibold">{formatRupiah(item.subtotal)}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ringkasan Biaya */}
              <div className="border-t pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <p>Subtotal</p>
                  <p>{formatRupiah(transaction.subtotal)}</p>
                </div>
                {transaction.discount_amount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <p>Diskon</p>
                    <p>- {formatRupiah(transaction.discount_amount)}</p>
                  </div>
                )}
                <div className="flex justify-between font-bold text-base pt-2">
                  <p>Total Akhir</p>
                  <p>{formatRupiah(transaction.grand_total)}</p>
                </div>
              </div>

              {/* Form Void (Muncul jika tombol void ditekan) */}
              {isVoiding && transaction.status === 'paid' && (
                <form onSubmit={handleVoid} className="mt-4 rounded-xl border-2 border-destructive/20 bg-destructive/5 p-4 space-y-3 animate-in fade-in zoom-in-95">
                  <label className="text-sm font-bold text-destructive flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" /> Masukkan Alasan Void:
                  </label>
                  <input
                    required
                    type="text"
                    value={voidReason}
                    onChange={(e) => setVoidReason(e.target.value)}
                    placeholder="Contoh: Salah input pesanan"
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-destructive"
                  />
                  <div className="flex gap-2 pt-1">
                    <button type="button" onClick={() => setIsVoiding(false)} className="flex-1 rounded-lg border bg-background py-2 text-sm font-semibold hover:bg-muted">Batal</button>
                    <button type="submit" className="flex-1 rounded-lg bg-destructive py-2 text-sm font-bold text-destructive-foreground hover:bg-destructive/90">Konfirmasi Void</button>
                  </div>
                </form>
              )}
            </div>

            {/* Footer Modal (Tombol Aksi Utama) */}
            <div className="border-t p-4 bg-muted/30 flex justify-end gap-2">
              <button onClick={() => window.open(`/struk/${transaction.id}`, '_blank')} className="rounded-xl border bg-background px-4 py-2.5 text-sm font-semibold hover:bg-muted transition-colors">
                Lihat Struk
              </button>
              
              {!isVoiding && transaction.status === 'paid' && (
                <button onClick={() => setIsVoiding(true)} className="rounded-xl bg-destructive px-4 py-2.5 text-sm font-bold text-destructive-foreground hover:bg-destructive/90 transition-colors">
                  Void Transaksi
                </button>
              )}
            </div>

          </div>
        </div>
      )}
    </>
  )
}