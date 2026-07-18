import type {
  User, Store, PaymentMethod, Category, Product, ProductWithVariants,
  VariantGroup, Transaction, KitchenOrder, DailyReport, ProductSalesReport,
  RevenueByMethod, CreateProductInput, CreateUserInput, CreateTransactionInput,
  CreateTransactionResult, TransactionFilters, ProductFilters, KitchenStatus
} from './types'

export interface DatabaseAdapter {

  // ── PRODUCTS ──────────────────────────────────────────────
  getProducts(filters?: ProductFilters): Promise<Product[]>
  getProductById(id: string): Promise<Product | null>
  getProductWithVariants(id: string): Promise<ProductWithVariants | null>
  createProduct(data: CreateProductInput): Promise<Product>
  updateProduct(id: string, data: Partial<CreateProductInput>): Promise<Product>
  deleteProduct(id: string): Promise<void>

  // ── CATEGORIES ────────────────────────────────────────────
  getCategories(store_id: string): Promise<Category[]>
  createCategory(store_id: string, name: string, order_index?: number): Promise<Category>
  updateCategory(id: string, data: { name?: string; order_index?: number }): Promise<Category>
  deleteCategory(id: string): Promise<void>

  // ── TRANSACTIONS ──────────────────────────────────────────
  getTransactions(filters?: TransactionFilters): Promise<{ data: Transaction[]; count: number }>
  getTransactionById(id: string): Promise<Transaction | null>
  createTransaction(data: CreateTransactionInput): Promise<CreateTransactionResult>
  voidTransaction(id: string, reason: string): Promise<Transaction>

  // ── KITCHEN ───────────────────────────────────────────────
  getKitchenOrders(status?: KitchenStatus[]): Promise<KitchenOrder[]>
  updateKitchenStatus(id: string, status: KitchenStatus): Promise<KitchenOrder>

  // ── STORE ─────────────────────────────────────────────────
  getStore(id: string): Promise<Store | null>
  updateStore(id: string, data: Partial<Store>): Promise<Store>

  // ── PAYMENT METHODS ───────────────────────────────────────
  getPaymentMethods(store_id: string): Promise<PaymentMethod[]>
  togglePaymentMethod(id: string, is_active: boolean): Promise<PaymentMethod>

  // ── USERS ─────────────────────────────────────────────────
  getUsers(store_id: string): Promise<User[]>
  createUser(data: CreateUserInput): Promise<User>
  updateUser(id: string, data: Partial<CreateUserInput>): Promise<User>
  deleteUser(id: string): Promise<void>
  getUserByEmail(email: string): Promise<(User & { password_hash: string }) | null>
  verifyPin(pin: string): Promise<User | null>

  // ── REPORTS ───────────────────────────────────────────────
  getDailyReport(store_id: string, date: string): Promise<DailyReport>
  getProductSalesReport(store_id: string, from: string, to: string): Promise<ProductSalesReport[]>
  getRevenueByMethod(store_id: string, from: string, to: string): Promise<RevenueByMethod[]>
}