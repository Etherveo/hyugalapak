'use client'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useCartStore, type CartItemType } from '@/stores/cart.store'
import { formatRupiah } from '@/lib/utils/format'

export function CartItem({ item }: { item: CartItemType }) {
  const updateQty = useCartStore(s => s.updateQty)
  const removeItem = useCartStore(s => s.removeItem)

  return (
    <div className="flex items-start justify-between gap-2 py-3 border-b">
      <div className="flex-1">
        <h4 className="text-sm font-medium leading-none">{item.product_snapshot.name}</h4>
        
        {/* Render varian jika ada (ukuran, topping, dll) */}
        {item.variant_snapshot && item.variant_snapshot.length > 0 && (
          <p className="text-xs text-muted-foreground mt-1">
            {item.variant_snapshot.map(v => v.option).join(', ')}
          </p>
        )}
        
        <p className="text-sm font-semibold text-primary mt-2">
          {formatRupiah(item.unit_price)}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => item.qty === 1 ? removeItem(item.key) : updateQty(item.key, item.qty - 1)}
          className="flex h-8 w-8 items-center justify-center rounded-md border bg-background hover:bg-muted active:scale-95 transition-all"
        >
          {item.qty === 1 ? <Trash2 className="h-4 w-4 text-destructive" /> : <Minus className="h-4 w-4" />}
        </button>
        <span className="w-4 text-center text-sm font-medium">{item.qty}</span>
        <button
          onClick={() => updateQty(item.key, item.qty + 1)}
          className="flex h-8 w-8 items-center justify-center rounded-md border bg-background hover:bg-muted active:scale-95 transition-all"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}