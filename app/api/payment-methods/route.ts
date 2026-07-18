import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'
import { requireRole } from '@/lib/api/auth-guard'

export async function GET(req: NextRequest) {
  const guard = await requireRole('super_admin', 'kasir')
  if (guard) return guard

  const storeId = process.env.STORE_ID
  if (!storeId) return err('STORE_ID belum disetting di .env.local', 500)

  try {
    const methods = await db.getPaymentMethods(storeId)
    // Filter hanya tampilkan metode yang sedang aktif
    const activeMethods = methods.filter(m => m.is_active)
    return ok(activeMethods)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}