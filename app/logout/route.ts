import { auth, signOut } from '@/lib/auth/config'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const session = await auth()
  const role = session?.user?.role

  await signOut({ redirect: false })

  const loginUrl = (role === 'kasir' || role === 'dapur')
    ? '/kasir/login'
    : '/login'

  return NextResponse.redirect(new URL(loginUrl, req.url))
}