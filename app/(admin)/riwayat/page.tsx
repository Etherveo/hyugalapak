import { db } from '@/lib/db'
import { TransactionTable } from '@/components/admin/TransactionTable'

export default async function RiwayatTransaksiPage(
  props: { searchParams: Promise<{ [key: string]: string | undefined }> }
) {
  // Next.js 15 mengharuskan searchParams di-await
  const searchParams = await props.searchParams
  
  // Tangkap parameter query di URL (misal: /riwayat?page=1&status=paid)
  const page = searchParams.page ? parseInt(searchParams.page) : 1
  const status = (searchParams.status as 'paid' | 'voided') || undefined

  // Tarik data dari database[cite: 4]
  const { data: transactions, count } = await db.getTransactions({
    page,
    limit: 20,
    status
  })

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Riwayat Transaksi</h1>
          <p className="text-sm md:text-base text-muted-foreground">
            Pantau semua pemasukan kasir dan kelola pembatalan (void) pesanan.
          </p>
        </div>
        
        {/* Placeholder untuk tombol Export laporan atau Filter Date nantinya */}
        <div className="flex gap-2">
          {/* Nanti kita tambah filter di sini */}
        </div>
      </div>

      {/* Konten Utama (Tabel) */}
      {transactions.length === 0 ? (
        <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
          Belum ada transaksi ditemukan.
        </div>
      ) : (
        <TransactionTable transactions={transactions} />
      )}
    </div>
  )
}