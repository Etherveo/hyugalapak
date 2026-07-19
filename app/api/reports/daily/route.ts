import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  const store_id = process.env.STORE_ID as string
  if (!store_id) return err('STORE_ID tidak ditemukan', 500)

  const { searchParams } = new URL(req.url)
  // Ambil tanggal dari query params, atau gunakan hari ini sebagai default
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0]

  try {
    const report = await db.getDailyReport(store_id, date)
    return ok(report)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}