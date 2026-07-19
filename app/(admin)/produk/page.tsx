import { db } from '@/lib/db'
import { formatRupiah } from '@/lib/utils/format'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { ProductFormModal } from '@/components/admin/ProductFormModal'
import { DeleteProductButton } from '@/components/admin/DeleteProductButton'

export default async function ProdukPage() {
  const store_id = process.env.STORE_ID as string
  
  // Tarik produk dan kategori secara paralel agar loading lebih cepat
  const [products, categories] = await Promise.all([
    db.getProducts({ store_id }),
    db.getCategories(store_id)
  ])

  return (
    <div className="space-y-6">
      {/* Header Halaman (Disesuaikan untuk Mobile & Desktop) */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Manajemen Produk</h1>
          <p className="text-sm md:text-base text-muted-foreground">Kelola daftar produk, harga, dan gambar toko Anda.</p>
        </div>
        {/* Tombol diregangkan penuh (w-full) di HP, dan normal (w-auto) di Desktop */}
        <div className="w-full md:w-auto [&>button]:w-full">
          <ProductFormModal />
        </div>
      </div>

      {/* 1. TAMPILAN MOBILE: Grid Card 2x2 (Sembunyi di ukuran md ke atas) */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {products.length === 0 ? (
          <div className="col-span-2 rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground shadow-sm">
            Belum ada produk. Silakan tambah produk baru.
          </div>
        ) : (
          products.map((product) => {
            return (
              <div key={product.id} className="flex flex-col overflow-hidden rounded-xl border bg-card p-3 shadow-sm">
                {/* Nama Produk (Dipotong jika terlalu panjang) */}
                <h3 className="mb-2 line-clamp-2 text-sm font-bold">{product.name}</h3>
                
                {/* Gambar (Rasio 1:1 / Kotak) */}
                <div className="relative mb-3 aspect-square w-full overflow-hidden rounded-lg border bg-muted">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[10px] font-medium text-muted-foreground">No Img</div>
                  )}
                </div>

                {/* Harga */}
                <div className="mb-3 text-sm font-semibold text-primary">
                  {formatRupiah(product.base_price)}
                </div>

                {/* Aksi (Edit & Hapus) */}
                <div className="mt-auto flex items-center justify-between gap-1 border-t pt-2">
                  <ProductFormModal product={product} />
                  <DeleteProductButton id={product.id} name={product.name} />
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* 2. TAMPILAN DESKTOP: Tabel (Sembunyi di bawah ukuran md) */}
      <div className="hidden md:block rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground border-b">
              <tr>
                <th className="px-6 py-4 font-medium">Produk</th>
                <th className="px-6 py-4 font-medium">Kategori</th>
                <th className="px-6 py-4 font-medium">Harga Dasar</th>
                <th className="px-6 py-4 font-medium text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    Belum ada produk. Silakan tambah produk baru.
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const categoryName = categories.find(c => c.id === product.category_id)?.name || '-'
                  return (
                    <tr key={product.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 overflow-hidden rounded-md border bg-muted">
                            {product.image_url ? (
                              <img src={product.image_url} alt={product.name} className="h-full w-full object-cover" />
                            ) : (
                              <div className="flex h-full items-center justify-center text-xs text-muted-foreground">No Img</div>
                            )}
                          </div>
                          <span className="font-medium">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">{categoryName}</td>
                      <td className="px-6 py-4 font-medium text-primary">{formatRupiah(product.base_price)}</td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <ProductFormModal product={product} />
                          <DeleteProductButton id={product.id} name={product.name} />
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}