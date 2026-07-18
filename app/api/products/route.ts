import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function POST(req: NextRequest) {
  const session = await auth()
  
  // Hanya super_admin yang boleh menambah/mengedit produk
  if (session?.user?.role !== 'super_admin') {
    return err('Forbidden', 403)
  }

  const store_id = process.env.STORE_ID
  if (!store_id) return err('STORE_ID tidak ditemukan', 500)

  try {
    const body = await req.json()
    
    // Gabungkan data dari form dengan store_id
    const payload = {
      ...body,
      store_id,
    }

    const result = await db.createProduct(payload)
    return ok(result, 201)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}