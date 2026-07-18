'use client'
import { Search } from 'lucide-react'
import { usePosFilters } from '@/hooks/use-pos-filters'
import { useEffect, useState } from 'react'

export function SearchBar() {
  const { searchQuery, setFilter } = usePosFilters()
  const [localValue, setLocalValue] = useState(searchQuery)

  // Efek Debounce: Tunda fetch 300ms saat ngetik agar tidak spam database
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localValue !== searchQuery) {
        setFilter('search', localValue || null)
      }
    }, 300)
    return () => clearTimeout(timer)
  }, [localValue, searchQuery, setFilter])

  return (
    <div className="relative w-full max-w-sm">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="text"
        placeholder="Cari produk..."
        className="h-10 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
      />
    </div>
  )
}