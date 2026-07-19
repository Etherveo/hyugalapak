import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'
import type { CreateProductInput } from '@/lib/db/types'
// Import supabase client
import { supabase } from '@/lib/db/adapters/supabase' 

// Endpoint untuk MENGHAPUS produk beserta gambarnya di Storage
export async function DELETE(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  try {
    // 1. Ambil data produknya dulu untuk mendapatkan URL gambar
    const product = await db.getProductById(params.id)

    // 2. Jika produk punya image_url, hapus file tersebut dari Supabase Storage
    if (product?.image_url) {
      // Supabase public URL biasanya memiliki format:
      // https://[project_ref].supabase.co/storage/v1/object/public/product-images/public/[nama-file]
      // Kita perlu mengambil bagian "public/[nama-file]" untuk dihapus.
      const urlParts = product.image_url.split('/product-images/')
      
      if (urlParts.length > 1) {
        // Decode URI untuk berjaga-jaga jika ada karakter aneh/spasi di nama file
        const pathToRemove = decodeURIComponent(urlParts[1]) 
        
        const { error: storageError } = await supabase.storage
          .from('product-images')
          .remove([pathToRemove])

        // Kita cuma console.error kalau gagal hapus gambar, supaya proses hapus database tetap jalan
        if (storageError) {
          console.error('Gagal menghapus gambar dari storage:', storageError.message)
        }
      }
    }

    // 3. Setelah gambar aman, baru hapus data produk dari database
    await db.deleteProduct(params.id)
    
    return ok({ message: 'Produk beserta gambar berhasil dihapus' })
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}

// Endpoint untuk MENGEDIT produk (Diubah pakai FormData)
export async function PUT(
  req: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  const session = await auth()
  
  if (session?.user?.role !== 'super_admin') return err('Forbidden', 403)

  try {
    const formData = await req.formData()
    const name = formData.get('name') as string
    const category_id = (formData.get('categoryId') as string) || undefined
    const base_price = formData.get('basePrice') as string
    const image = formData.get('image') as File | null

    const payload: Partial<CreateProductInput> = {
      name,
      category_id,
      base_price: Number(base_price),
    }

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

      payload.image_url = publicUrlData.publicUrl
    }

    const result = await db.updateProduct(params.id, payload)
    return ok(result)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}