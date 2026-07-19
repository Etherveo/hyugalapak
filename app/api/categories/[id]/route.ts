import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  try {
    const body = await req.json()
    // Interface Anda: updateCategory(id, data)
    const result = await db.updateCategory(params.id, {
      name: body.name,
      order_index: body.order_index
    })
    return ok(result)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}

export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  try {
    await db.deleteCategory(params.id)
    return ok({ message: 'Kategori berhasil dihapus' })
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}