'use client'

import { formatRupiah } from '@/lib/utils/format'
import { format } from 'date-fns'
import { id as idLocale } from 'date-fns/locale'
import { Printer, ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'
import type { Transaction, Store } from '@/lib/db/types'

interface ReceiptViewProps {
  transaction: Transaction
  store: Store
}

export function ReceiptView({ transaction, store }: ReceiptViewProps) {
  const router = useRouter()

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="w-full max-w-sm space-y-6">
      {/* ── Area Cetak Struk ── */}
      <div className="relative bg-white px-6 py-8 text-black shadow-lg print:shadow-none print:m-0 print:p-0">
        {/* Efek gerigi struk di atas & bawah */}
        <div className="absolute top-0 left-0 w-full h-2 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMCI+PHBvbHlnb24gcG9pbnRzPSIwLDAgNiwxMCAxMiwwIiBmaWxsPSIjZjRmMDRlIi8+PC9zdmc+')] bg-repeat-x print:hidden" />
        <div className="absolute bottom-0 left-0 w-full h-2 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMiIgaGVpZ2h0PSIxMCI+PHBvbHlnb24gcG9pbnRzPSIwLDEwIDYsMCAxMiwxMCIgZmlsbD0iI2Y0ZjA0ZSIvPjwvc3ZnPg==')] bg-repeat-x print:hidden" />

        {/* Header Toko */}
        <div className="text-center space-y-1 mb-6">
          <h1 className="text-xl font-bold uppercase">{store.name}</h1>
          {store.address && <p className="text-xs text-gray-600">{store.address}</p>}
        </div>

        {/* Info Transaksi */}
        <div className="border-b border-dashed border-gray-400 pb-3 mb-3 text-xs space-y-1">
          <div className="flex justify-between">
            <span>Tanggal</span>
            <span>{format(new Date(transaction.created_at), 'dd MMM yyyy HH:mm', { locale: idLocale })}</span>
          </div>
          <div className="flex justify-between">
            <span>Kasir</span>
            <span>{transaction.cashier?.name || 'Unknown'}</span>
          </div>
          <div className="flex justify-between">
            <span>ID Ref</span>
            <span>{transaction.id.split('-')[0].toUpperCase()}</span>
          </div>
        </div>

        {/* Item Belanja */}
        <div className="border-b border-dashed border-gray-400 pb-3 mb-3 space-y-2">
          {transaction.items?.map((item) => (
            <div key={item.id} className="text-xs">
              <div className="flex justify-between font-medium">
                <span>{item.product_snapshot.name}</span>
                <span>{formatRupiah(item.subtotal)}</span>
              </div>
              <div className="text-gray-500">
                {item.qty} x {formatRupiah(item.unit_price)}
              </div>
              {item.variant_snapshot && item.variant_snapshot.length > 0 && (
                <div className="text-gray-500 text-[10px]">
                  Varian: {item.variant_snapshot.map(v => v.option).join(', ')}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Ringkasan Biaya */}
        <div className="border-b border-dashed border-gray-400 pb-3 mb-3 text-xs space-y-1">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatRupiah(transaction.subtotal)}</span>
          </div>
          {transaction.discount_amount > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Diskon</span>
              <span>-{formatRupiah(transaction.discount_amount)}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-bold pt-2">
            <span>Total</span>
            <span>{formatRupiah(transaction.grand_total)}</span>
          </div>
        </div>

        {/* Pembayaran */}
        <div className="text-xs space-y-1 mb-6">
          <div className="flex justify-between">
            <span>Metode Bayar</span>
            <span>{transaction.payment_method?.name}</span>
          </div>
          <div className="flex justify-between">
            <span>Tunai / Bayar</span>
            <span>{formatRupiah(transaction.payment_amount)}</span>
          </div>
          <div className="flex justify-between">
            <span>Kembali</span>
            <span>{formatRupiah(transaction.change_amount)}</span>
          </div>
        </div>

        <div className="text-center text-xs text-gray-500">
          <p>Terima Kasih</p>
          <p>Silakan Datang Kembali</p>
        </div>
      </div>

      {/* ── Tombol Aksi (Sembunyi saat cetak) ── */}
      <div className="flex gap-3 print:hidden">
        <button
          onClick={() => router.push('/pos')}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl border bg-background px-4 py-3 text-sm font-semibold hover:bg-muted active:scale-95 transition-all"
        >
          <ArrowLeft className="h-4 w-4" />
          POS Baru
        </button>
        <button
          onClick={handlePrint}
          className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 active:scale-95 transition-all"
        >
          <Printer className="h-4 w-4" />
          Cetak Struk
        </button>
      </div>
    </div>
  )
}