import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return err('Unauthorized', 401)
  
  // Hanya kasir dan super_admin yang boleh membuat transaksi
  if (!['kasir', 'super_admin'].includes(session.user.role)) {
    return err('Forbidden', 403)
  }

  const store_id = process.env.STORE_ID
  if (!store_id) return err('STORE_ID tidak ditemukan', 500)

  try {
    const body = await req.json()
    
    // Menyuntikkan store_id dari environment dan cashier_id dari session NextAuth
    const payload = {
      ...body,
      store_id,
      cashier_id: session.user.id
    }

    const result = await db.createTransaction(payload)
    return ok(result, 201)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}