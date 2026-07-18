'use client'

import { Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useAction } from '@/hooks/use-action'

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const router = useRouter()
  const run = useAction()

  const handleDelete = () => {
    if (!confirm(`Yakin ingin menghapus produk "${name}"?`)) return

    run(
      async () => {
        const res = await fetch(`/api/products/${id}`, { method: 'DELETE' })
        const data = await res.json()
        if (!data.success) throw new Error(data.error || 'Gagal menghapus produk')
      },
      {
        loadingMessage: 'Menghapus produk...',
        successMessage: 'Produk berhasil dihapus',
        onSuccess: () => router.refresh() // Otomatis perbarui tabel
      }
    )
  }

  return (
    <button
      onClick={handleDelete}
      title="Hapus Produk"
      className="p-2 text-muted-foreground hover:text-destructive transition-colors rounded-md hover:bg-destructive/10"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  )
}