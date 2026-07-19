import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { auth } from '@/lib/auth/config'
import { ok, err } from '@/lib/api/response'
import { requireRole } from '@/lib/api/auth-guard'

export async function GET(req: NextRequest) {
  // Hanya admin dan kasir yang boleh akses
  const guard = await requireRole('super_admin', 'kasir')
  if (guard) return guard

  const storeId = process.env.STORE_ID
  if (!storeId) return err('STORE_ID belum disetting di .env.local', 500)

  try {
    const categories = await db.getCategories(storeId)
    return ok(categories)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)
  
  const store_id = process.env.STORE_ID as string

  try {
    const body = await req.json()
    // Interface Anda: createCategory(store_id, name, order_index)
    const result = await db.createCategory(store_id, body.name, body.order_index)
    return ok(result, 201)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}