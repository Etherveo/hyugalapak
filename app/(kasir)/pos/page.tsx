import { Suspense } from 'react'
import { POSLayout } from '@/components/pos/POSLayout'
import { ProductGrid } from '@/components/pos/ProductGrid'
import { ProductGridSkeleton } from '@/components/loading/skeletons/ProductGridSkeleton'
import { SearchBar } from '@/components/pos/SearchBar'
import { CategoryFilter } from '@/components/pos/CategoryFilter'

// Tambahkan Promise pada tipe
export default async function POSPage(props: {
  searchParams: Promise<{ category?: string; search?: string }>
}) {
  // Await searchParams untuk Next.js 15 compatibility
  const searchParams = await props.searchParams

  return (
    <POSLayout>
      {/* TODO: Nanti CategoryFilter & SearchBar ditaruh di sini */}
      <div className="sticky top-0 z-10 flex flex-col gap-3 bg-background p-4 border-b">
        <SearchBar />
        <CategoryFilter />
      </div>
      
      <Suspense 
        fallback={<ProductGridSkeleton count={10} />}
        key={`${searchParams.category}-${searchParams.search}`}
      >
        <ProductGrid 
          categoryId={searchParams.category} 
          search={searchParams.search} 
        />
      </Suspense>
    </POSLayout>
  )
}