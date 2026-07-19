import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'
import { requireRole } from '@/lib/api/auth-guard'
// Import supabase client yang barusan kita ekspor
import { supabase } from '@/lib/db/adapters/supabase' 

export async function GET(req: NextRequest) {
  const guard = await requireRole('super_admin', 'kasir')
  if (guard) return guard

  const { searchParams } = new URL(req.url)
  const category_id = searchParams.get('category_id') || undefined
  const search = searchParams.get('search') || undefined
  const is_available = searchParams.has('is_available') ? searchParams.get('is_available') === 'true' : undefined

  try {
    const products = await db.getProducts({ category_id, search, is_available })
    return ok(products)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}

// ENDPOINT BARU UNTUK CREATE PRODUK
export async function POST(req: NextRequest) {
  const guard = await requireRole('super_admin')
  if (guard) return guard

  const store_id = process.env.STORE_ID as string
  if (!store_id) return err('STORE_ID tidak ditemukan', 500)

  try {
    const formData = await req.formData()
    const name = formData.get('name') as string
    const category_id = (formData.get('categoryId') as string) || undefined
    const base_price = formData.get('basePrice') as string
    const image = formData.get('image') as File | null

    let image_url = undefined

    // Proses upload jika ada file gambar
    if (image && image.size > 0) {
      const fileExt = image.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      
      const arrayBuffer = await image.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(`public/${fileName}`, buffer, {
          contentType: image.type,
          upsert: false
        })

      if (uploadError) throw new Error(`Upload gagal: ${uploadError.message}`)

      const { data: publicUrlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(uploadData.path)

      image_url = publicUrlData.publicUrl
    }

    const payload = {
      store_id,
      name,
      category_id,
      base_price: Number(base_price),
      image_url,
      has_variants: false
    }

    const result = await db.createProduct(payload)
    return ok(result, 201)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}