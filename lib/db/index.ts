import { SupabaseAdapter } from './adapters/supabase'
import type { DatabaseAdapter } from './interface'

// 🔄 GANTI DATABASE: Ganti baris berikut + hapus baris SupabaseAdapter
// import { DrizzleAdapter }  from './adapters/drizzle'    // Drizzle ORM
// import { PrismaAdapter }   from './adapters/prisma'     // Prisma
// import { MongoAdapter }    from './adapters/mongo'      // MongoDB
// import { FirebaseAdapter } from './adapters/firebase'   // Firestore

const db: DatabaseAdapter = new SupabaseAdapter()

export { db }