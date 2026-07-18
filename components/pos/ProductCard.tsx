'use client'
import { formatRupiah } from '@/lib/utils/format'
import type { Product } from '@/lib/db/types'
import { useCartStore } from '@/stores/cart.store'
import { toast } from 'sonner'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const addItem = useCartStore(s => s.addItem)

  const handleClick = () => {
    if (product.has_variants) {
      // TODO: Buka modal varian (Dikerjakan di langkah berikutnya)
      toast.info('Pilih varian (Fitur segera hadir)')
      return
    }

    // Jika tidak ada varian, langsung masuk keranjang
    addItem({
      key: product.id, // Karena tidak ada varian, key-nya murni product ID
      product_id: product.id,
      product_snapshot: {
        name: product.name,
        base_price: product.base_price,
        image_url: product.image_url
      },
      unit_price: product.base_price
    })
    
    // Feedback ringan
    toast.success(`${product.name} ditambahkan`, {
      duration: 1000,
      position: 'top-center'
    })
  }

  return (
    <div
      onClick={handleClick}
      className="flex h-full flex-col cursor-pointer overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm transition-all hover:border-primary/50 hover:shadow-md active:scale-95"
    >
      <div className="relative aspect-square w-full bg-muted">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
            <span className="text-xs">Tidak ada foto</span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <h3 className="line-clamp-2 text-sm font-medium">{product.name}</h3>
        <div className="mt-auto pt-2">
          <p className="text-sm font-bold text-primary">
            {formatRupiah(product.base_price)}
          </p>
        </div>
      </div>
    </div>
  )
}