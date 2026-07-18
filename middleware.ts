import { auth } from '@/lib/auth/config'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { pathname } = req.nextUrl
  const role = req.auth?.user?.role
  const isLoggedIn = !!req.auth

  // 1. Rute public — tidak butuh auth sama sekali (Struk & API NextAuth)
  if (pathname.startsWith('/struk/') || pathname.startsWith('/api/auth')) {
    return NextResponse.next()
  }

  const isLoginPage = pathname === '/login' || pathname === '/kasir/login'

  // 2. Kalau BELUM login, dan BUKAN sedang di halaman login -> Lempar ke halaman login
  if (!isLoggedIn && !isLoginPage) {
    const loginUrl = pathname.startsWith('/kasir') || pathname.startsWith('/dapur')
      ? '/kasir/login'
      : '/login'
    return NextResponse.redirect(new URL(loginUrl, req.url))
  }

  // 3. Kalau SUDAH login, tapi malah nyasar buka halaman login -> Lempar ke area kerja masing-masing
  if (isLoggedIn && isLoginPage) {
    if (role === 'super_admin') return NextResponse.redirect(new URL('/admin/dashboard', req.url))
    if (role === 'kasir') return NextResponse.redirect(new URL('/pos', req.url))
    if (role === 'dapur') return NextResponse.redirect(new URL('/dapur', req.url))
    return NextResponse.redirect(new URL('/', req.url))
  }

  // 4. Guard berdasarkan role (Hak Akses)
  if (pathname.startsWith('/admin') && role !== 'super_admin') {
    return NextResponse.redirect(new URL('/pos', req.url))
  }
  if (pathname.startsWith('/pos') && !['kasir', 'super_admin'].includes(role!)) {
    return NextResponse.redirect(new URL('/dapur', req.url))
  }
  if (pathname.startsWith('/dapur') && role !== 'dapur') {
    return NextResponse.redirect(new URL('/pos', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png|.*\\.jpg).*)']
}