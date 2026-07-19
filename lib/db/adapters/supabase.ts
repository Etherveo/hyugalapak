import { createClient } from '@supabase/supabase-js'
import type { DatabaseAdapter } from '../interface'
import type {
  Product, ProductWithVariants, ProductFilters, CreateProductInput,
  Category, Transaction, TransactionFilters, CreateTransactionInput,
  CreateTransactionResult, KitchenOrder, KitchenStatus, Store,
  PaymentMethod, User, CreateUserInput, DailyReport,
  ProductSalesReport, RevenueByMethod
} from '../types'
import bcrypt from 'bcryptjs'

// Service role client — SERVER ONLY
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export class SupabaseAdapter implements DatabaseAdapter {

  // ── PRODUCTS ──────────────────────────────────────────────
  async getProducts(filters?: ProductFilters): Promise<Product[]> {
    let q = supabase.from('products').select('*')
    if (filters?.category_id)              q = q.eq('category_id', filters.category_id)
    if (filters?.is_available !== undefined) q = q.eq('is_available', filters.is_available)
    if (filters?.search)                   q = q.ilike('name', `%${filters.search}%`)
    const { data, error } = await q.order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as Product[]
  }

  async getProductById(id: string): Promise<Product | null> {
    const { data, error } = await supabase.from('products').select('*').eq('id', id).single()
    if (error) return null
    return data as Product
  }

  async getProductWithVariants(id: string): Promise<ProductWithVariants | null> {
    const { data, error } = await supabase
      .from('products')
      .select(`*, variant_groups:product_variant_groups(*, options:product_variant_options(*))`)
      .eq('id', id)
      .single()
    if (error) return null
    return data as ProductWithVariants
  }

  async createProduct(data: CreateProductInput): Promise<Product> {
    const { data: result, error } = await supabase
      .from('products').insert(data).select().single()
    if (error) throw new Error(error.message)
    return result as Product
  }

  async updateProduct(id: string, data: Partial<CreateProductInput>): Promise<Product> {
    const { data: result, error } = await supabase
      .from('products').update(data).eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return result as Product
  }

  async deleteProduct(id: string): Promise<void> {
    const { error } = await supabase.from('products').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  // ── CATEGORIES ────────────────────────────────────────────
  async getCategories(store_id: string): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories').select('*').eq('store_id', store_id).order('order_index', { ascending: true })
    if (error) throw new Error(error.message)
    return data as Category[]
  }

  async createCategory(store_id: string, name: string, order_index: number = 0): Promise<Category> {
    const { data, error } = await supabase
      .from('categories').insert({ store_id, name, order_index }).select().single()
    if (error) throw new Error(error.message)
    return data as Category
  }

  async updateCategory(id: string, data: { name?: string; order_index?: number }): Promise<Category> {
    const { data: result, error } = await supabase
      .from('categories').update(data).eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return result as Category
  }

  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from('categories').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  // ── TRANSACTIONS ──────────────────────────────────────────
  async getTransactions(filters?: TransactionFilters) {
    const page  = filters?.page  ?? 1
    const limit = filters?.limit ?? 20
    const from  = (page - 1) * limit
    const to    = from + limit - 1

    let q = supabase
      .from('transactions')
      .select(`*, items:transaction_items(*), cashier:users(id,name), payment_method:payment_methods(id,name,type)`, { count: 'exact' })
    
    if (filters?.from_date)         q = q.gte('created_at', filters.from_date)
    if (filters?.to_date)           q = q.lte('created_at', filters.to_date)
    if (filters?.payment_method_id) q = q.eq('payment_method_id', filters.payment_method_id)
    if (filters?.status)            q = q.eq('status', filters.status)

    const { data, count, error } = await q
      .order('created_at', { ascending: false })
      .range(from, to)
    
    if (error) throw new Error(error.message)
    return { data: data as Transaction[], count: count ?? 0 }
  }

  async getTransactionById(id: string): Promise<Transaction | null> {
    const { data, error } = await supabase
      .from('transactions')
      .select(`*, items:transaction_items(*), cashier:users(id,name), payment_method:payment_methods(id,name,type)`)
      .eq('id', id).single()
    if (error) return null
    return data as Transaction
  }

  async createTransaction(data: CreateTransactionInput): Promise<CreateTransactionResult> {
    const { data: result, error } = await supabase.rpc('create_transaction', {
      p_store_id:          data.store_id,
      p_cashier_id:        data.cashier_id,
      p_payment_method_id: data.payment_method_id,
      p_payment_amount:    data.payment_amount,
      p_discount_amount:   data.discount_amount ?? 0,
      p_notes:             data.notes ?? null,
      p_items:             data.items
    })
    if (error) throw new Error(error.message)
    return result as CreateTransactionResult
  }

  async voidTransaction(id: string, reason: string): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .update({ status: 'voided', void_reason: reason })
      .eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return data as Transaction
  }

  // ── KITCHEN ───────────────────────────────────────────────
  async getKitchenOrders(status?: KitchenStatus[]): Promise<KitchenOrder[]> {
    let q = supabase.from('kitchen_orders').select(`*, transaction:transactions(id, created_at, items:transaction_items(*))`)
    if (status && status.length > 0) q = q.in('status', status)
    
    const { data, error } = await q.order('created_at', { ascending: true })
    if (error) throw new Error(error.message)
    return data as KitchenOrder[]
  }

  async updateKitchenStatus(id: string, status: KitchenStatus): Promise<KitchenOrder> {
    const { data, error } = await supabase
      .from('kitchen_orders').update({ status }).eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return data as KitchenOrder
  }

  // ── STORE ─────────────────────────────────────────────────
  async getStore(id: string): Promise<Store | null> {
    const { data, error } = await supabase.from('stores').select('*').eq('id', id).single()
    if (error) return null
    return data as Store
  }

  async updateStore(id: string, data: Partial<Store>): Promise<Store> {
    const { data: result, error } = await supabase
      .from('stores').update(data).eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return result as Store
  }

  // ── PAYMENT METHODS ───────────────────────────────────────
  async getPaymentMethods(store_id: string): Promise<PaymentMethod[]> {
    const { data, error } = await supabase
      .from('payment_methods').select('*').eq('store_id', store_id)
    if (error) throw new Error(error.message)
    return data as PaymentMethod[]
  }

  async togglePaymentMethod(id: string, is_active: boolean): Promise<PaymentMethod> {
    const { data, error } = await supabase
      .from('payment_methods').update({ is_active }).eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return data as PaymentMethod
  }

  // ── USERS ─────────────────────────────────────────────────
  async getUsers(store_id: string): Promise<User[]> {
    // Di aplikasi ini, karena single warung, kita bisa langsung get semua user aktif/nonaktif
    const { data, error } = await supabase
      .from('users').select('*').order('created_at', { ascending: false })
    if (error) throw new Error(error.message)
    return data as User[]
  }

  async createUser(data: CreateUserInput): Promise<User> {
    const insertData: any = { name: data.name, role: data.role }
    
    if (data.email) insertData.email = data.email
    if (data.password) insertData.password_hash = await bcrypt.hash(data.password, 10)
    if (data.pin) insertData.pin_hash = await bcrypt.hash(data.pin, 10)

    const { data: result, error } = await supabase.from('users').insert(insertData).select().single()
    if (error) throw new Error(error.message)
    return result as User
  }

  async updateUser(id: string, data: Partial<CreateUserInput>): Promise<User> {
    const updateData: any = { ...data }
    // Hapus field raw sebelum di update ke Supabase
    delete updateData.password
    delete updateData.pin
    delete updateData.store_id

    if (data.password) updateData.password_hash = await bcrypt.hash(data.password, 10)
    if (data.pin) updateData.pin_hash = await bcrypt.hash(data.pin, 10)

    const { data: result, error } = await supabase.from('users').update(updateData).eq('id', id).select().single()
    if (error) throw new Error(error.message)
    return result as User
  }

  async deleteUser(id: string): Promise<void> {
    const { error } = await supabase.from('users').delete().eq('id', id)
    if (error) throw new Error(error.message)
  }

  async getUserByEmail(email: string) {
    const { data } = await supabase
      .from('users').select('*, password_hash').eq('email', email).single()
    return data as (User & { password_hash: string }) | null
  }

  async verifyPin(pin: string): Promise<User | null> {
    const { data } = await supabase
      .from('users').select('*, pin_hash').in('role', ['kasir', 'dapur']).eq('is_active', true)
    if (!data) return null
    
    for (const u of data) {
      if (u.pin_hash && await bcrypt.compare(pin, u.pin_hash)) return u as User
    }
    return null
  }

  // ── REPORTS ───────────────────────────────────────────────
  async getDailyReport(store_id: string, date: string): Promise<DailyReport> {
    const nextDay = new Date(date)
    nextDay.setDate(nextDay.getDate() + 1)
    const nextDayStr = nextDay.toISOString().split('T')[0]

    const { data, error } = await supabase.from('transactions')
      .select(`grand_total, payment_method:payment_methods(id, name, type)`)
      .eq('store_id', store_id)
      .eq('status', 'paid')
      .gte('created_at', date)
      .lt('created_at', nextDayStr)

    if (error) throw new Error(error.message)

    let total_transactions = 0
    let total_revenue = 0
    const methodMap = new Map<string, RevenueByMethod>()

    data.forEach((tx: any) => {
      total_transactions++
      total_revenue += tx.grand_total

      const methodId = tx.payment_method?.id
      if (methodId) {
        const existing = methodMap.get(methodId)
        if (existing) {
          existing.total += tx.grand_total
          existing.count += 1
        } else {
          methodMap.set(methodId, {
            method: tx.payment_method.name,
            type: tx.payment_method.type,
            total: tx.grand_total,
            count: 1
          })
        }
      }
    })

    return {
      date,
      total_transactions,
      total_revenue,
      by_payment: Array.from(methodMap.values()).map(item => ({
        method: item.method,
        type: item.type,
        amount: item.total, // <-- Kita ubah 'total' jadi 'amount' di sini
        count: item.count
      }))
    }
  }

  async getProductSalesReport(store_id: string, from: string, to: string): Promise<ProductSalesReport[]> {
    const { data, error } = await supabase.from('transactions')
      .select(`items:transaction_items(product_id, qty, subtotal, product_snapshot)`)
      .eq('store_id', store_id)
      .eq('status', 'paid')
      .gte('created_at', from)
      .lte('created_at', to)

    if (error) throw new Error(error.message)

    const productMap = new Map<string, ProductSalesReport>()

    data.forEach((tx: any) => {
      tx.items.forEach((item: any) => {
        const pId = item.product_id || 'unknown'
        const pName = item.product_snapshot?.name || 'Unknown Product'
        
        const existing = productMap.get(pId)
        if (existing) {
          existing.total_qty += item.qty
          existing.total_revenue += item.subtotal
        } else {
          productMap.set(pId, {
            product_id: pId,
            product_name: pName,
            total_qty: item.qty,
            total_revenue: item.subtotal
          })
        }
      })
    })

    // Urutkan dari produk paling laris (kuantitas terbanyak)
    return Array.from(productMap.values()).sort((a, b) => b.total_qty - a.total_qty)
  }

  async getRevenueByMethod(store_id: string, from: string, to: string): Promise<RevenueByMethod[]> {
    const { data, error } = await supabase.from('transactions')
      .select(`grand_total, payment_method:payment_methods(id, name, type)`)
      .eq('store_id', store_id)
      .eq('status', 'paid')
      .gte('created_at', from)
      .lte('created_at', to)

    if (error) throw new Error(error.message)

    const methodMap = new Map<string, RevenueByMethod>()
    
    data.forEach((tx: any) => {
      const methodId = tx.payment_method?.id
      if (methodId) {
        const existing = methodMap.get(methodId)
        if (existing) {
          existing.total += tx.grand_total
          existing.count += 1
        } else {
          methodMap.set(methodId, {
            method: tx.payment_method.name,
            type: tx.payment_method.type,
            total: tx.grand_total,
            count: 1
          })
        }
      }
    })
    
    return Array.from(methodMap.values())
  }
}