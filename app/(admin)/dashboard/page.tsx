import { auth } from '@/lib/auth/config'

export default async function DashboardPage() {
  const session = await auth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Selamat datang kembali, {session?.user?.name || 'Admin'}. Berikut adalah ringkasan toko Anda hari ini.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Dummy Cards untuk placeholder */}
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="text-sm font-medium text-muted-foreground">Total Penjualan Hari Ini</h3>
          <p className="mt-2 text-3xl font-bold">Rp 0</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="text-sm font-medium text-muted-foreground">Total Transaksi</h3>
          <p className="mt-2 text-3xl font-bold">0</p>
        </div>
        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <h3 className="text-sm font-medium text-muted-foreground">Produk Menipis</h3>
          <p className="mt-2 text-3xl font-bold text-destructive">0</p>
        </div>
      </div>
    </div>
  )
}