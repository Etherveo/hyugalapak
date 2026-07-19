'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Pencil } from 'lucide-react'
import { useAction } from '@/hooks/use-action'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import type { Category, Product } from '@/lib/db/types'

// 1. Skema Validasi Zod (Tipe Data Diperbaiki)
const productSchema = z.object({
  name: z.string().min(1, "Nama produk wajib diisi"),
  categoryId: z.string().optional(),
  // Terima string atau number, lalu validasi nilainya
  basePrice: z.union([z.string(), z.number()]).refine((val) => Number(val) >= 0, {
    message: "Harga tidak boleh minus",
  }),
  // image menerima FileList dari input type="file"
  image: z.any().optional(),
})

type ProductFormValues = z.infer<typeof productSchema>

interface ProductFormModalProps {
  product?: Product // Jika ada isinya, berarti mode EDIT
}

export function ProductFormModal({ product }: ProductFormModalProps) {
  const router = useRouter()
  const run = useAction()
  
  const isEdit = !!product
  const [isOpen, setIsOpen] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])

  // 2. Setup React Hook Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || '',
      categoryId: product?.category_id || '',
      basePrice: product?.base_price || 0,
    }
  })

  // Ambil data kategori saat modal dibuka
  useEffect(() => {
    if (isOpen && categories.length === 0) {
      fetch('/api/categories')
        .then(res => res.json())
        .then(json => {
          if (json.success) setCategories(json.data)
        })
    }
  }, [isOpen, categories.length])

  // 3. Fungsi Submit dengan FormData
  const onSubmit = (data: ProductFormValues) => {
    run(
      async () => {
        const formData = new FormData()
        formData.append('name', data.name)
        if (data.categoryId) formData.append('categoryId', data.categoryId)
        
        // Konversi basePrice ke string untuk dikirim via FormData
        formData.append('basePrice', data.basePrice.toString())

        // Jika ada file gambar yang diunggah, masukkan ke FormData
        if (data.image && data.image.length > 0) {
          formData.append('image', data.image[0])
        }

        const url = isEdit ? `/api/products/${product.id}` : '/api/products'
        const method = isEdit ? 'PUT' : 'POST'

        const res = await fetch(url, {
          method,
          body: formData, // Jangan di-stringify, langsung kirim formData
        })
        
        const result = await res.json()
        if (!result.success) throw new Error(result.error || 'Gagal menyimpan produk')
        return result.data
      },
      {
        loadingMessage: isEdit ? 'Menyimpan perubahan...' : 'Menyimpan produk...',
        successMessage: isEdit ? 'Perubahan tersimpan!' : 'Produk berhasil ditambahkan!',
        onSuccess: () => {
          setIsOpen(false)
          if (!isEdit) reset() // RHF mengosongkan form secara otomatis
          router.refresh()
        }
      }
    )
  }

  return (
    <>
      {isEdit ? (
        <button onClick={() => setIsOpen(true)} title="Edit Produk" className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-muted">
          <Pencil className="h-4 w-4" />
        </button>
      ) : (
        <button onClick={() => setIsOpen(true)} className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-sm">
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

            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">
              
              <div className="space-y-2">
                <label className="text-sm font-semibold">Nama Produk</label>
                <input {...register('name')} type="text" className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
                {errors.name && <p className="text-xs text-destructive">{errors.name.message as string}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Kategori</label>
                <select {...register('categoryId')} className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <option value="">-- Tanpa Kategori --</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Harga Dasar (Rp)</label>
                <input {...register('basePrice')} type="number" min="0" className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" />
                {errors.basePrice && <p className="text-xs text-destructive">{errors.basePrice.message as string}</p>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Gambar Produk</label>
                <input {...register('image')} type="file" accept="image/*" className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary file:mr-4 file:rounded-full file:border-0 file:bg-primary/10 file:px-4 file:py-1 file:text-sm file:font-semibold file:text-primary hover:file:bg-primary/20" />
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