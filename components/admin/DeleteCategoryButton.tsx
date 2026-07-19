'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAction } from '@/hooks/use-action'

export function DeleteCategoryButton({ id, name }: { id: string; name: string }) {
  const router = useRouter()
  const run = useAction()

  const handleDelete = () => {
    if (!confirm(`Yakin ingin menghapus kategori "${name}"? Pastikan tidak ada produk yang masih menggunakan kategori ini.`)) return

    run(
      async () => {
        const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || 'Gagal menghapus kategori')
      },
      {
        loadingMessage: 'Menghapus...',
        successMessage: 'Kategori dihapus',
        onSuccess: () => router.refresh()
      }
    )
  }

  return (
    <button onClick={handleDelete} className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10">
      <Trash2 className="h-4 w-4" />
    </button>
  )
}