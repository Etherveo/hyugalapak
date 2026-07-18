import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    // Provider 1: Admin (email + password)
    Credentials({
      id: 'admin',
      credentials: { email: { type: 'text' }, password: { type: 'password' } },
      async authorize(creds) {
        if (!creds?.email || !creds?.password) return null
        const user = await db.getUserByEmail(creds.email as string)
        if (!user?.password_hash) return null
        const valid = await bcrypt.compare(creds.password as string, user.password_hash)
        if (!valid) return null
        return { id: user.id, name: user.name, email: user.email, role: user.role }
      }
    }),
    // Provider 2: Kasir/Dapur (PIN)
    Credentials({
      id: 'pin',
      credentials: { pin: { type: 'text' } },
      async authorize(creds) {
        if (!creds?.pin) return null
        const user = await db.verifyPin(creds.pin as string)
        if (!user) return null
        return { id: user.id, name: user.name, role: user.role }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.sub = user.id // Pastikan ID tersimpan di token
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) session.user.role = token.role as string
      if (session.user) session.user.id = token.sub as string
      return session
    }
  },
  pages: {
    signIn: '/login'
  },
  session: {
    maxAge: 8 * 60 * 60  // 8 jam — auto-logout sesi tidak aktif
  }
})