import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'
import { requireRole } from '@/lib/api/auth-guard'

export async function GET(req: NextRequest) {
  const guard = await requireRole('super_admin', 'kasir')
  if (guard) return guard

  const { searchParams } = new URL(req.url)
  const category_id = searchParams.get('category_id') || undefined
  const search = searchParams.get('search') || undefined
  const is_available = searchParams.has('is_available') ? searchParams.get('is_available') === 'true' : undefined

  try {
    const products = await db.getProducts({ category_id, search, is_available })
    return ok(products)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}