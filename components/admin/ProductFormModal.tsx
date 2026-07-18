'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Pencil } from 'lucide-react'
import { useAction } from '@/hooks/use-action'
import type { Category, Product } from '@/lib/db/types'

interface ProductFormModalProps {
  product?: Product // Jika ada isinya, berarti mode EDIT
}

export function ProductFormModal({ product }: ProductFormModalProps) {
  const router = useRouter()
  const run = useAction()
  
  const isEdit = !!product
  const [isOpen, setIsOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  // Inisialisasi state form dengan data produk jika dalam mode edit
  const [name, setName] = useState(product?.name || '')
  const [categoryId, setCategoryId] = useState(product?.category_id || '')
  const [basePrice, setBasePrice] = useState(product?.base_price?.toString() || '')
  const [imageUrl, setImageUrl] = useState(product?.image_url || '')

  useEffect(() => {
    if (isOpen && categories.length === 0) {
      fetch('/api/categories')
        .then(res => res.json())
        .then(json => {
          if (json.success) setCategories(json.data)
        })
    }
  }, [isOpen, categories.length])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      name,
      category_id: categoryId || undefined,
      base_price: Number(basePrice),
      image_url: imageUrl || undefined,
      has_variants: product?.has_variants || false, // Pertahankan nilai varian saat edit
    }

    run(
      async () => {
        // Tentukan URL dan Method berdasarkan mode (Edit / Create)
        const url = isEdit ? `/api/products/${product.id}` : '/api/products'
        const method = isEdit ? 'PUT' : 'POST'

        const res = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || 'Gagal menyimpan produk')
        return data.data
      },
      {
        loadingMessage: isEdit ? 'Menyimpan perubahan...' : 'Menyimpan produk...',
        successMessage: isEdit ? 'Perubahan tersimpan!' : 'Produk berhasil ditambahkan!',
        onSuccess: () => {
          setIsOpen(false)
          // Kosongkan form jika ini mode create
          if (!isEdit) {
            setName('')
            setCategoryId('')
            setBasePrice('')
            setImageUrl('')
          }
          router.refresh()
        }
      }
    )
  }

  return (
    <>
      {isEdit ? (
        <button
          onClick={() => setIsOpen(true)}
          title="Edit Produk"
          className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-muted"
        >
          <Pencil className="h-4 w-4" />
        </button>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Tambah Produk
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-background shadow-2xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-bold">{isEdit ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
              <button onClick={() => setIsOpen(false)} className="rounded-full p-2 hover:bg-muted active:scale-95 transition-all">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Nama Produk</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Kategori</label>
                <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <option value="">-- Tanpa Kategori --</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Harga Dasar (Rp)</label>
                <input required type="number" min="0" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">URL Gambar (Opsional)</label>
                <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" placeholder="https://..." />
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90 active:scale-[0.98]">
                  {isEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}