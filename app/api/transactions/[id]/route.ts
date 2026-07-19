import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function GET(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  if (!session?.user) return err('Unauthorized', 401)

  try {
    const transaction = await db.getTransactionById(params.id)
    if (!transaction) return err('Transaksi tidak ditemukan', 404)
    return ok(transaction)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}