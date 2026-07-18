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
      {/* Header Halaman */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manajemen Produk</h1>
          <p className="text-muted-foreground">Kelola daftar produk, harga, dan gambar toko Anda.</p>
        </div>
        <ProductFormModal />
      </div>

      {/* Tabel Data Produk */}
      <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground border-b">
              <tr>
                <th className="px-6 py-4 font-medium">Produk</th>
                <th className="px-6 py-4 font-medium">Kategori</th>
                <th className="px-6 py-4 font-medium">Harga Dasar</th>
                {/* <th className="px-6 py-4 font-medium text-center">Varian</th> */}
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
                  // Cari nama kategori berdasarkan category_id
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
                      {/* <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${product.has_variants ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
                          {product.has_variants ? 'Ya' : 'Tidak'}
                        </span>
                      </td> */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Tombol Edit (Kirim prop product) */}
                          <ProductFormModal product={product} />

                          {/* Tombol Hapus */}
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