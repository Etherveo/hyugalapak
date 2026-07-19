import { db } from '@/lib/db'
import { formatRupiah } from '@/lib/utils/format'
import { TopProductsChart, PaymentMethodChart } from '@/components/admin/ReportCharts'
import { Wallet, ReceiptText, ArrowUpRight, CreditCard } from 'lucide-react'

export default async function DashboardPage() {
  const store_id = process.env.STORE_ID as string
  
  // Setup Tanggal: Hari ini & Awal Bulan
  const today = new Date()
  const dateString = today.toISOString().split('T')[0] // Format YYYY-MM-DD
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
  const toDate = new Date(today.setHours(23, 59, 59, 999)).toISOString()

  // Ambil 3 Laporan sekaligus dari Database
  const [dailyReport, productSales, revenueByMethod] = await Promise.all([
    db.getDailyReport(store_id, dateString),
    db.getProductSalesReport(store_id, firstDay, toDate),
    db.getRevenueByMethod(store_id, firstDay, toDate)
  ])

  // Hitung total pendapatan bulan ini dari grafik metode bayar
  const thisMonthRevenue = revenueByMethod.reduce((acc, curr) => acc + curr.total, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-sm md:text-base text-muted-foreground">
          Ringkasan performa warung Anda hari ini.
        </p>
      </div>

      {/* Grid Kartu Ringkasan (Top Summary) */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Kartu 1: Omzet Hari Ini */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <p className="text-sm font-medium tracking-tight text-muted-foreground">Omzet Hari Ini</p>
            <Wallet className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <div className="text-2xl font-bold">{formatRupiah(dailyReport.total_revenue)}</div>
            <p className="text-xs text-muted-foreground mt-1 text-green-600 flex items-center gap-1">
              <ArrowUpRight className="h-3 w-3" /> Update Realtime
            </p>
          </div>
        </div>

        {/* Kartu 2: Transaksi Hari Ini */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <p className="text-sm font-medium tracking-tight text-muted-foreground">Transaksi Hari Ini</p>
            <ReceiptText className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <div className="text-2xl font-bold">{dailyReport.total_transactions} <span className="text-sm font-normal text-muted-foreground">struk</span></div>
            <p className="text-xs text-muted-foreground mt-1">Total pelanggan hari ini</p>
          </div>
        </div>

        {/* Kartu 3: Total Omzet Bulan Ini */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between space-y-0 pb-2">
            <p className="text-sm font-medium tracking-tight text-muted-foreground">Omzet Bulan Ini</p>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <div className="text-2xl font-bold">{formatRupiah(thisMonthRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Akumulasi sejak tanggal 1</p>
          </div>
        </div>
      </div>

      {/* Grid Grafik (Bottom Section) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Chart 1: Produk Terlaris */}
        <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="font-semibold leading-none tracking-tight">Produk Terlaris</h3>
            <p className="text-sm text-muted-foreground mt-1">Top 5 produk bulan ini</p>
          </div>
          <div className="flex-1">
            <TopProductsChart data={productSales} />
          </div>
        </div>

        {/* Chart 2: Metode Pembayaran */}
        <div className="rounded-xl border bg-card p-6 shadow-sm flex flex-col">
          <div className="mb-4">
            <h3 className="font-semibold leading-none tracking-tight">Metode Pembayaran</h3>
            <p className="text-sm text-muted-foreground mt-1">Distribusi pendapatan bulan ini</p>
          </div>
          <div className="flex-1">
            <PaymentMethodChart data={revenueByMethod} />
          </div>
        </div>
      </div>
    </div>
  )
}