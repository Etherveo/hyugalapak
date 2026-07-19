'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, X, Pencil } from 'lucide-react'
import { useAction } from '@/hooks/use-action'
import type { Category } from '@/lib/db/types'

interface CategoryFormModalProps {
  category?: Category
}

export function CategoryFormModal({ category }: CategoryFormModalProps) {
  const router = useRouter()
  const run = useAction()
  
  const isEdit = !!category
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState(category?.name || '')
  const [orderIndex, setOrderIndex] = useState(category?.order_index?.toString() || '0')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const payload = {
      name,
      order_index: Number(orderIndex)
    }

    run(
      async () => {
        const url = isEdit ? `/api/categories/${category.id}` : '/api/categories'
        const res = await fetch(url, {
          method: isEdit ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || 'Gagal menyimpan kategori')
        return data.data
      },
      {
        loadingMessage: isEdit ? 'Menyimpan perubahan...' : 'Menyimpan kategori...',
        successMessage: isEdit ? 'Perubahan tersimpan!' : 'Kategori berhasil ditambahkan!',
        onSuccess: () => {
          setIsOpen(false)
          if (!isEdit) {
            setName('')
            setOrderIndex('0')
          }
          router.refresh()
        }
      }
    )
  }

  return (
    <>
      {isEdit ? (
        <button onClick={() => setIsOpen(true)} className="p-2 text-muted-foreground hover:text-primary transition-colors rounded-md hover:bg-muted">
          <Pencil className="h-4 w-4" />
        </button>
      ) : (
        <button onClick={() => setIsOpen(true)} className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-all shadow-sm">
          <Plus className="h-4 w-4" />
          Tambah Kategori
        </button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in">
          <div className="flex w-full max-w-md flex-col overflow-hidden rounded-2xl bg-background shadow-2xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-bold">{isEdit ? 'Edit Kategori' : 'Tambah Kategori'}</h2>
              <button onClick={() => setIsOpen(false)} className="rounded-full p-2 hover:bg-muted">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Nama Kategori *</label>
                <input required type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" placeholder="Contoh: Makanan, Minuman" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold">Urutan Tampil (Opsional)</label>
                <input type="number" min="0" value={orderIndex} onChange={(e) => setOrderIndex(e.target.value)} className="w-full rounded-xl border bg-background px-4 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary" placeholder="0" />
                <p className="text-[10px] text-muted-foreground">Angka lebih kecil akan tampil lebih awal di menu Kasir.</p>
              </div>

              <div className="pt-2">
                <button type="submit" className="w-full rounded-xl bg-primary py-3.5 text-sm font-bold text-primary-foreground transition-all hover:bg-primary/90">
                  {isEdit ? 'Simpan Perubahan' : 'Simpan Kategori'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}