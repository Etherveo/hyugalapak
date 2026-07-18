import { db } from '@/lib/db'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  categoryId?: string
  search?: string
}

export async function ProductGrid({ categoryId, search }: ProductGridProps) {
  // Langsung query ke DB Wrapper karena ini Server Component
  const products = await db.getProducts({
    category_id: categoryId,
    search: search,
    is_available: true // POS hanya menampilkan produk yang tersedia
  })

  if (products.length === 0) {
    return (
      <div className="flex h-[40vh] flex-col items-center justify-center text-muted-foreground">
        <p>Tidak ada produk yang ditemukan.</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}