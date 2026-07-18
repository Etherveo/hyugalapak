import { auth } from '@/lib/auth/config'
import { redirect } from 'next/navigation'

export default async function RootPage() {
  const session = await auth()
  const role = session?.user?.role

  if (role === 'super_admin') redirect('/admin/dashboard')
  if (role === 'kasir') redirect('/pos')
  if (role === 'dapur') redirect('/dapur')

  redirect('/login')
}