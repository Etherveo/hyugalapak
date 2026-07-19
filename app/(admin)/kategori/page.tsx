import { db } from '@/lib/db'
import { CategoryFormModal } from '@/components/admin/CategoryFormModal'
import { DeleteCategoryButton } from '@/components/admin/DeleteCategoryButton'

export default async function KategoriPage() {
  const store_id = process.env.STORE_ID as string
  
  // Ambil data kategori, biasanya diurutkan berdasarkan order_index di sisi database[cite: 1]
  const categories = await db.getCategories(store_id)

  return (
    <div className="space-y-6">
      {/* Header Halaman (Mobile & Desktop) */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Kategori Produk</h1>
          <p className="text-sm md:text-base text-muted-foreground">Kelompokkan produk Anda agar kasir lebih mudah mencari.</p>
        </div>
        <div className="w-full md:w-auto [&>button]:w-full">
          <CategoryFormModal />
        </div>
      </div>

      {/* 1. TAMPILAN MOBILE: List/Card sederhana (Sembunyi di Desktop) */}
      <div className="flex flex-col gap-3 md:hidden">
        {categories.length === 0 ? (
          <div className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
            Belum ada kategori.
          </div>
        ) : (
          categories.map((category) => (
            <div key={category.id} className="flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm">
              <div>
                <h3 className="font-bold">{category.name}</h3>
                <p className="text-xs text-muted-foreground mt-1">Urutan: {category.order_index}</p>
              </div>
              <div className="flex items-center gap-1">
                <CategoryFormModal category={category} />
                <DeleteCategoryButton id={category.id} name={category.name} />
              </div>
            </div>
          ))
        )}
      </div>

      {/* 2. TAMPILAN DESKTOP: Tabel (Sembunyi di Mobile) */}
      <div className="hidden md:block rounded-xl border bg-card shadow-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground border-b">
            <tr>
              <th className="px-6 py-4 font-medium">Nama Kategori</th>
              <th className="px-6 py-4 font-medium">Urutan</th>
              <th className="px-6 py-4 font-medium text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {categories.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-muted-foreground">
                  Belum ada kategori. Silakan tambah baru.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr key={category.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-medium">{category.name}</td>
                  <td className="px-6 py-4">{category.order_index}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <CategoryFormModal category={category} />
                      <DeleteCategoryButton id={category.id} name={category.name} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}