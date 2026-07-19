import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function POST(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  
  // Hanya admin yang boleh void transaksi
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  try {
    const { reason } = await req.json()
    if (!reason) return err('Alasan pembatalan wajib diisi', 400)
    
    const result = await db.voidTransaction(params.id, reason)
    return ok(result)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}