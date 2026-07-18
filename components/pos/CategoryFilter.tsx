'use client'
import { useEffect, useState } from 'react'
import { usePosFilters } from '@/hooks/use-pos-filters'
import type { Category } from '@/lib/db/types'

export function CategoryFilter() {
  const [categories, setCategories] = useState<Category[]>([])
  const { categoryId, setFilter } = usePosFilters()

  // Ambil kategori dari API (dieksekusi sekali di client)
  useEffect(() => {
    fetch('/api/categories')
      .then(res => res.json())
      .then(json => {
        if (json.success) setCategories(json.data)
      })
  }, [])

  return (
    <div className="flex w-full gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button
        onClick={() => setFilter('category', null)}
        className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
          !categoryId
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground hover:bg-muted/80'
        }`}
      >
        Semua
      </button>
      
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => setFilter('category', cat.id)}
          className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            categoryId === cat.id
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  )
}