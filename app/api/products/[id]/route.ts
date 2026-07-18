import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

// Endpoint untuk MENGHAPUS produk
export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  try {
    await db.deleteProduct(params.id)
    return ok({ message: 'Produk berhasil dihapus' })
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}

// Endpoint untuk MENGEDIT produk
export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  try {
    const body = await req.json()
    const result = await db.updateProduct(params.id, body)
    return ok(result)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}