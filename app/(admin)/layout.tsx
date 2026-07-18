import { auth } from '@/lib/auth/config'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'
import { AdminMobileNav } from '@/components/admin/AdminMobileNav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  
  if (session?.user?.role !== 'super_admin') {
    redirect('/logout')
  }

  return (
    <div className="flex h-screen bg-muted/10 overflow-hidden">
      {/* Sidebar untuk Desktop */}
      <AdminSidebar />
      
      {/* Navigasi untuk Mobile */}
      <AdminMobileNav />

      {/* 
        Area Konten Utama 
        pt-20 pb-24 (Mobile): Memberi ruang agar konten tidak tertutup Header & Bottom Bar
        md:pt-0 md:pb-0 (Desktop): Mereset padding karena di desktop pakai Sidebar
      */}
      <main className="flex-1 overflow-y-auto pt-20 pb-24 md:pt-0 md:pb-0">
        <div className="mx-auto max-w-6xl p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  )
}