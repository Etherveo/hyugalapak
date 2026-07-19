import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  const store_id = process.env.STORE_ID as string
  const { searchParams } = new URL(req.url)
  
  // Default: rentang dari awal bulan sampai hari ini
  const today = new Date()
  const firstDay = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0]
  
  const from = searchParams.get('from') || firstDay
  const to = searchParams.get('to') || new Date(today.setHours(23, 59, 59, 999)).toISOString()

  try {
    const report = await db.getProductSalesReport(store_id, from, to)
    return ok(report)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}