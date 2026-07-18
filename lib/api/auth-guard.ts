import { auth } from '@/lib/auth/config'
import { ok, err } from './response'

export async function requireRole(...roles: string[]) {
  const session = await auth()
  if (!session?.user) return err('Unauthorized', 401)
  if (!roles.includes(session.user.role)) return err('Forbidden', 403)
  return null  // null = boleh lanjut
}