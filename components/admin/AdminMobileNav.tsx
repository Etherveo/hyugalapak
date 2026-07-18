'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { LayoutDashboard, Package, Tags, ReceiptText, Users, LogOut, Store, ChevronDown } from 'lucide-react'

// Array menu yang sama persis dengan sidebar Anda
const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Produk', href: '/produk', icon: Package },
  { name: 'Kategori', href: '/kategori', icon: Tags },
  { name: 'Transaksi', href: '/transaksi', icon: ReceiptText },
  { name: 'Karyawan', href: '/karyawan', icon: Users },
]

export function AdminMobileNav() {
  const pathname = usePathname()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)

  return (
    <div className="md:hidden">
      {/* 1. TOP BAR */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between border-b bg-background px-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Store className="h-6 w-6 text-primary" />
          <span className="text-lg font-bold">POS Admin</span>
        </div>

        {/* Dropdown Menu (Segitiga Terbalik) */}
        <div className="relative">
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted active:scale-95 transition-all"
          >
            <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {/* Isi Dropdown */}
          {isDropdownOpen && (
            <>
              {/* Overlay transparan untuk menutup dropdown jika user klik area luar */}
              <div className="fixed inset-0 z-40" onClick={() => setIsDropdownOpen(false)} />
              
              <div className="absolute right-0 top-full z-50 mt-2 w-48 rounded-xl border bg-background p-1.5 shadow-lg animate-in fade-in zoom-in-95">
                <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground mb-1 border-b">
                  Menu Profil
                </div>
                <Link
                  href="/logout"
                  className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar
                </Link>
              </div>
            </>
          )}
        </div>
      </header>

      {/* 2. BOTTOM BAR NAVIGATOR */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-center justify-around border-t bg-background px-2 pb-safe">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          const Icon = item.icon
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-[10px] font-medium">{item.name}</span>
            </Link>
          )
        })}
      </nav>
    </div>
  )
}