export type UserRole        = 'super_admin' | 'kasir' | 'dapur'
export type PaymentType     = 'cash' | 'qris' | 'bank' | 'transfer' | 'ewallet'
export type TransactionStatus = 'paid' | 'voided'
export type KitchenStatus   = 'pending' | 'in_progress' | 'done'
export type DiscountType    = 'percentage' | 'fixed' | 'bundle'

// ---- Domain entities ----
export interface User {
  id: string; name: string; email?: string
  role: UserRole; is_active: boolean; created_at: string
}
export interface Store {
  id: string; name: string; logo_url?: string; address?: string
  qris_image_url?: string; bank_account_no?: string; bank_name?: string
}
export interface PaymentMethod {
  id: string; store_id: string; name: string
  type: PaymentType; is_active: boolean
  image_url?: string | null; provider_details?: string | null;  // <-- Tambahan baru
}
export interface Category {
  id: string; store_id: string; name: string; order_index: number
}
export interface VariantOption {
  id: string; variant_group_id: string; label: string
  price_adjustment: number; stock_qty?: number; is_available: boolean
}
export interface VariantGroup {
  id: string; product_id: string; name: string
  is_required: boolean; is_multiple: boolean
  options: VariantOption[]
}
export interface Product {
  id: string; store_id: string; category_id?: string
  name: string; description?: string; image_url?: string
  base_price: number; is_available: boolean; has_variants: boolean; created_at: string
}
export interface ProductWithVariants extends Product {
  variant_groups: VariantGroup[]
}
export interface ProductSnapshot { name: string; image_url?: string; base_price: number }
export interface VariantSnapshot { group: string; option: string; price_adjustment: number }
export interface TransactionItem {
  id: string; transaction_id: string; product_id?: string
  product_snapshot: ProductSnapshot; variant_snapshot?: VariantSnapshot[]
  qty: number; unit_price: number; discount_amount: number; subtotal: number
}
export interface Transaction {
  id: string; store_id: string; cashier_id: string
  subtotal: number; discount_amount: number; grand_total: number
  payment_method_id: string; payment_amount: number; change_amount: number
  status: TransactionStatus; void_reason?: string; notes?: string; created_at: string
  items?: TransactionItem[]
  cashier?: Pick<User, 'id' | 'name'>
  payment_method?: Pick<PaymentMethod, 'id' | 'name' | 'type'>
}
export interface KitchenOrder {
  id: string; transaction_id: string; status: KitchenStatus
  notes?: string; created_at: string; updated_at: string
  transaction?: Pick<Transaction, 'id' | 'created_at'> & { items: TransactionItem[] }
}
export interface DailyReport {
  date: string; total_transactions: number; total_revenue: number
  by_payment: Array<{ method: string; type: PaymentType; amount: number; count: number }>
}
export interface ProductSalesReport {
  product_id: string; product_name: string; total_qty: number; total_revenue: number
}
export interface RevenueByMethod {
  method: string; type: PaymentType; total: number; count: number
}

// ---- Input types ----
export interface CreateProductInput {
  store_id: string; category_id?: string; name: string
  description?: string; image_url?: string; base_price: number; has_variants?: boolean
}
export interface CreateUserInput {
  name: string; email?: string; password?: string; pin?: string
  role: UserRole; store_id: string
}
export interface CartItem {
  product_id: string; product_snapshot: ProductSnapshot
  variant_snapshot?: VariantSnapshot[]
  variant_option_ids?: string[]   // untuk update stok
  qty: number; unit_price: number; discount_amount: number; subtotal: number
}
export interface CreateTransactionInput {
  store_id: string; cashier_id: string; payment_method_id: string
  payment_amount: number; discount_amount?: number; notes?: string
  items: CartItem[]
}
export interface CreateTransactionResult {
  transaction_id: string; grand_total: number; change: number
}

// ---- Filters ----
export interface TransactionFilters {
  from_date?: string; to_date?: string
  payment_method_id?: string; status?: TransactionStatus
  page?: number; limit?: number
}
export interface ProductFilters {
  store_id?: string; category_id?: string; is_available?: boolean; search?: string;
}