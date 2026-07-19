'use client'

import { formatRupiah, formatDate } from '@/lib/utils/format'
import { Badge } from '@/components/ui/badge' // Asumsi shadcn badge sudah ada
import { TransactionDetailModal } from '@/components/admin/TransactionDetailModal'

export function TransactionTable({ transactions }: { transactions: any[] }) {
  return (
    <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
      <table className="w-full text-sm text-left">
        <thead className="bg-muted/50 text-muted-foreground border-b">
          <tr>
            <th className="px-6 py-4 font-medium">Waktu</th>
            <th className="px-6 py-4 font-medium">Kasir</th>
            <th className="px-6 py-4 font-medium">Metode</th>
            <th className="px-6 py-4 font-medium">Total</th>
            <th className="px-6 py-4 font-medium text-center">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {transactions.map((tx) => (
            <tr key={tx.id} className="hover:bg-muted/30 transition-colors">
              <td className="px-6 py-4">{formatDate(tx.created_at)}</td>
              <td className="px-6 py-4">{tx.cashier?.name || '-'}</td>
              <td className="px-6 py-4">{tx.payment_method?.name || '-'}</td>
              <td className="px-6 py-4 font-bold">{formatRupiah(tx.grand_total)}</td>
              <td className="px-6 py-4 text-center">
                <Badge variant={tx.status === 'paid' ? 'default' : 'destructive'}>
                  {tx.status === 'paid' ? 'Lunas' : 'Void'}
                </Badge>
              </td>
              {/* Kolom tombol modal */}
              <td className="px-6 py-4 flex justify-end">
                <TransactionDetailModal transaction={tx} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}