import { auth } from '@/lib/auth/config'
import { redirect } from 'next/navigation'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  
  // Proteksi ekstra: Pastikan hanya super_admin yang bisa masuk
  if (session?.user?.role !== 'super_admin') {
    redirect('/logout')
  }

  return (
    <div className="flex h-screen bg-muted/10">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-6xl p-8">
          {children}
        </div>
      </main>
    </div>
  )
}