'use client'
import { useState } from 'react'
import { ShoppingCart, LayoutGrid } from 'lucide-react'
import { CartPanel } from './CartPanel'
import { useCartStore } from '@/stores/cart.store'

export function POSLayout({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<'menu' | 'cart'>('menu')
  const totalItems = useCartStore(s => s.totalItems())

  return (
    <>
      {/* ── Desktop: side by side ── */}
      <div className="hidden lg:flex h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto">{children}</div>
        <div className="w-[380px] border-l flex flex-col">
          <CartPanel />
        </div>
      </div>

      {/* ── Mobile: tab switching ── */}
      <div className="flex flex-col h-screen lg:hidden">
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'menu' ? children : <CartPanel />}
        </div>

        {/* Bottom tab bar */}
        <div className="border-t bg-background grid grid-cols-2 safe-area-bottom">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-1 py-3 text-xs font-medium
              ${activeTab === 'menu' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <LayoutGrid className="h-5 w-5" />
            Menu
          </button>
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex flex-col items-center gap-1 py-3 text-xs font-medium relative
              ${activeTab === 'cart' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <ShoppingCart className="h-5 w-5" />
            Keranjang
            {totalItems > 0 && (
              <span className="absolute top-2 right-1/3 translate-x-1/2 bg-destructive text-destructive-foreground
                text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </>
  )
}