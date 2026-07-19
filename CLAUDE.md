# Blueprint: Web Kasir (POS System)

**Stack:** Next.js 14 (App Router) · TypeScript Strict · Supabase (DB only) · NextAuth.js v5 · shadcn/ui · Tailwind CSS · Vercel  
**Skala:** 1 toko · Role: Super Admin, Kasir, Dapur (KDS) · Mode: Online only · Tema: Dark/Light toggle

---

## 1. Tech Stack Lengkap

| Layer | Teknologi | Versi |
|---|---|---|
| Framework | Next.js (App Router) | 14.x |
| Language | TypeScript (strict) | 5.x |
| UI Components | shadcn/ui | latest |
| Styling | Tailwind CSS | 3.x |
| Database | Supabase (PostgreSQL) | latest |
| Auth | NextAuth.js | 5.x (beta) |
| Storage (gambar) | Supabase Storage | - |
| Charts | Recharts | 2.x |
| PDF/Struk | jsPDF | 2.x |
| Icons | Lucide React | latest |
| Form + Validasi | React Hook Form + Zod | - |
| Date | date-fns | 3.x |
| State (cart) | Zustand | 4.x |
| Toast | Sonner (shadcn) | - |
| Hosting | Vercel | - |

---

## 2. Arsitektur Sistem

```
┌──────────────────────────────────────────────────────────┐
│                       BROWSER                            │
│                                                          │
│  ┌────────────────────┐   ┌──────────────────────────┐  │
│  │  Server Components │   │   Client Components      │  │
│  │  (RSC / SSR)       │   │   'use client'           │  │
│  │  - page.tsx        │   │   - ProductGrid.tsx      │  │
│  │  - layout.tsx      │   │   - CartPanel.tsx        │  │
│  │  - Data fetch awal │   │   - PaymentModal.tsx     │  │
│  │  - SEO metadata    │   │   - KDS realtime         │  │
│  └────────┬───────────┘   └────────────┬─────────────┘  │
│           └──────────────┬─────────────┘                │
│                          │  fetch() / API calls         │
└──────────────────────────┼───────────────────────────────┘
                           │
                           ▼
┌──────────────────────────────────────────────────────────┐
│              Next.js API Routes  /api/*                  │
│         (100% server-side — semua logic bisnis)          │
│                          │                               │
│                          ▼                               │
│              ┌───────────────────────┐                   │
│              │   Database Wrapper    │                   │
│              │   lib/db/index.ts     │                   │
│              │   → SupabaseAdapter   │                   │
│              └───────────┬───────────┘                   │
│                          │                               │
│                          ▼                               │
│              Supabase PostgreSQL + Storage               │
└──────────────────────────────────────────────────────────┘
```

### Prinsip Keras Arsitektur

1. **Zero direct DB call di luar `lib/db/`** — komponen dan API routes hanya pakai `db.method()`
2. **Semua mutasi via API Routes** — `'use client'` components tidak boleh import `lib/db/`
3. **`SUPABASE_SERVICE_ROLE_KEY` server-only** — tidak pernah pakai `NEXT_PUBLIC_` untuk ini
4. **`createTransaction` via Supabase RPC** — stored procedure untuk atomicity stok + transaksi
5. **Client/Server dibedakan eksplisit** — setiap file wajib jelas mana yang RSC mana yang client

---

## 3. Struktur Proyek Lengkap

```
warung-pos/
│
├── app/
│   ├── (auth)/                          # Route group — no shared layout
│   │   ├── login/
│   │   │   └── page.tsx                 # Admin login (email + password)
│   │   └── kasir/login/
│   │       └── page.tsx                 # PIN pad — kasir & dapur
│   │
│   ├── (admin)/                         # Route group — admin layout
│   │   ├── layout.tsx                   # Sidebar (desktop) + bottom nav (mobile)
│   │   ├── dashboard/
│   │   │   └── page.tsx                 # Overview: omzet hari ini, produk terlaris
│   │   ├── produk/
│   │   │   ├── page.tsx                 # List produk + search + filter kategori
│   │   │   ├── baru/
│   │   │   │   └── page.tsx             # Form tambah produk + upload foto
│   │   │   └── [id]/
│   │   │       └── edit/
│   │   │           └── page.tsx         # Form edit produk
│   │   ├── riwayat/
│   │   │   └── page.tsx                 # Tabel transaksi + filter + pagination
│   │   ├── laporan/
│   │   │   └── page.tsx                 # Charts: pendapatan, produk, per metode
│   │   └── pengaturan/
│   │       └── page.tsx                 # Tabs: Toko | Metode Bayar | Akun Kasir
│   │
│   ├── (kasir)/                         # Route group — kasir layout
│   │   ├── layout.tsx                   # Header kasir minimal
│   │   └── pos/
│   │       └── page.tsx                 # POS utama
│   │
│   ├── dapur/                           # Kitchen Display System
│   │   └── page.tsx                     # Card order, update status
│   │
│   ├── struk/
│   │   └── [id]/
│   │       └── page.tsx                 # Halaman struk digital (PUBLIC — tanpa auth)
│   │
│   ├── api/
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts
│   │   ├── products/
│   │   │   ├── route.ts                 # GET (list + filter), POST (create)
│   │   │   └── [id]/
│   │   │       └── route.ts             # GET (detail+varian), PUT, DELETE
│   │   ├── categories/
│   │   │   ├── route.ts                 # GET, POST
│   │   │   └── [id]/
│   │   │       └── route.ts             # PUT, DELETE
│   │   ├── transactions/
│   │   │   ├── route.ts                 # GET (list+filter+paginasi), POST (create)
│   │   │   └── [id]/
│   │   │       ├── route.ts             # GET (detail + items)
│   │   │       └── void/
│   │   │           └── route.ts         # POST (void/batalkan)
│   │   ├── kitchen/
│   │   │   ├── route.ts                 # GET (order pending+in_progress)
│   │   │   └── [id]/
│   │   │       └── status/
│   │   │           └── route.ts         # PUT (update status)
│   │   ├── reports/
│   │   │   ├── daily/route.ts           # GET ?date=YYYY-MM-DD
│   │   │   ├── products/route.ts        # GET ?from=&to= (produk terlaris)
│   │   │   └── revenue/route.ts         # GET ?from=&to= (per metode bayar)
│   │   ├── store/
│   │   │   └── route.ts                 # GET, PUT (update info toko)
│   │   ├── payment-methods/
│   │   │   ├── route.ts                 # GET
│   │   │   └── [id]/
│   │   │       └── route.ts             # PUT (toggle aktif)
│   │   └── users/
│   │       ├── route.ts                 # GET (list), POST (create)
│   │       └── [id]/
│   │           └── route.ts             # PUT, DELETE
│   │
│   ├── layout.tsx                       # Root layout: ThemeProvider + LoadingProvider + Toaster
│   ├── page.tsx                         # / → redirect berdasarkan role
│   └── globals.css
│
├── components/
│   ├── ui/                              # shadcn/ui (auto-generated, jangan edit manual)
│   │
│   ├── loading/
│   │   ├── LoadingOverlay.tsx           # Popup overlay (backdrop + spinner + pesan)
│   │   ├── LoadingProvider.tsx          # Context: showLoading / hideLoading
│   │   └── skeletons/
│   │       ├── ProductCardSkeleton.tsx
│   │       ├── ProductGridSkeleton.tsx
│   │       ├── TransactionRowSkeleton.tsx
│   │       ├── ReportCardSkeleton.tsx
│   │       └── KitchenCardSkeleton.tsx
│   │
│   ├── pos/
│   │   ├── POSLayout.tsx               # 'use client' — mobile/desktop split
│   │   ├── ProductGrid.tsx             # Server Component — fetch & render grid
│   │   ├── ProductCard.tsx             # 'use client' — add to cart on click
│   │   ├── CategoryFilter.tsx          # 'use client' — filter tab
│   │   ├── CartPanel.tsx               # 'use client' — cart sidebar/sheet
│   │   ├── CartItem.tsx
│   │   ├── PaymentModal.tsx            # 'use client' — modal bayar
│   │   ├── VariantPicker.tsx           # 'use client' — modal pilih varian
│   │   └── SearchBar.tsx               # 'use client'
│   │
│   ├── kitchen/
│   │   ├── KDSBoard.tsx               # 'use client' — polling realtime
│   │   └── KitchenOrderCard.tsx
│   │
│   ├── admin/
│   │   ├── layout/
│   │   │   ├── Sidebar.tsx
│   │   │   └── BottomNav.tsx          # 'use client' — mobile nav
│   │   ├── ProductForm.tsx            # 'use client' — RHF + Zod
│   │   ├── ProductTable.tsx           # 'use client'
│   │   ├── TransactionTable.tsx       # 'use client'
│   │   ├── TransactionDetail.tsx
│   │   ├── ReportCharts.tsx           # 'use client' — Recharts
│   │   ├── UserForm.tsx               # 'use client'
│   │   └── StoreSettingsForm.tsx      # 'use client'
│   │
│   └── shared/
│       ├── ThemeToggle.tsx            # 'use client'
│       ├── ConfirmDialog.tsx          # 'use client' — reusable confirm modal
│       ├── ImageUpload.tsx            # 'use client' — upload ke Supabase Storage
│       └── ReceiptView.tsx            # Komponen struk (juga dipakai untuk PDF)
│
├── lib/
│   │
│   ├── db/                            ◄── DATABASE WRAPPER (inti migrasi)
│   │   ├── types.ts                   # Semua interface domain
│   │   ├── interface.ts               # DatabaseAdapter contract
│   │   ├── adapters/
│   │   │   └── supabase.ts            # Implementasi Supabase
│   │   └── index.ts                   # export const db = new SupabaseAdapter()
│   │
│   ├── auth/
│   │   └── config.ts                  # NextAuth config (admin + PIN providers)
│   │
│   ├── api/
│   │   ├── response.ts                # ok() / err() helper
│   │   └── auth-guard.ts              # requireRole() middleware helper
│   │
│   └── utils/
│       ├── format.ts                  # formatRupiah(), formatDate()
│       ├── receipt.ts                 # generateReceiptPDF()
│       └── hash.ts                    # bcrypt wrapper
│
├── hooks/
│   ├── use-loading.ts                 # useLoadingOverlay()
│   ├── use-action.ts                  # useAction() — wrapper loading untuk semua aksi
│   ├── use-cart.ts                    # re-export dari Zustand store
│   └── use-pos-filters.ts             # search + category filter state
│
├── stores/
│   └── cart.store.ts                  # Zustand cart state
│
├── types/
│   ├── next-auth.d.ts                 # Session type augmentation
│   └── api.ts                         # Response types untuk fetch
│
├── middleware.ts                       # Route protection berdasarkan role
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json                       # "strict": true
```

---

## 4. Database Schema (Supabase SQL)

```sql
-- ============================================================
-- USERS
-- ============================================================
create table users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  email         text unique,                  -- null untuk kasir/dapur (pakai PIN)
  password_hash text,                         -- null untuk kasir/dapur
  pin_hash      text,                         -- null untuk admin
  role          text not null check (role in ('super_admin', 'kasir', 'dapur')),
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- STORE (single row untuk 1 warung)
-- ============================================================
create table stores (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  logo_url          text,
  address           text,
  qris_image_url    text,
  bank_account_no   text,
  bank_name         text,
  created_at        timestamptz not null default now()
);

-- ============================================================
-- PAYMENT METHODS
-- ============================================================
create table payment_methods (
  id        uuid primary key default gen_random_uuid(),
  store_id  uuid not null references stores(id),
  name      text not null,   -- 'Tunai', 'QRIS', 'Transfer BCA', 'GoPay', dll
  type      text not null check (type in ('cash', 'qris', 'transfer', 'ewallet')),
  is_active boolean not null default true
);

-- ============================================================
-- CATEGORIES
-- ============================================================
create table categories (
  id          uuid primary key default gen_random_uuid(),
  store_id    uuid not null references stores(id),
  name        text not null,
  order_index integer not null default 0,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- PRODUCTS
-- ============================================================
create table products (
  id           uuid primary key default gen_random_uuid(),
  store_id     uuid not null references stores(id),
  category_id  uuid references categories(id) on delete set null,
  name         text not null,
  description  text,
  image_url    text,
  base_price   integer not null,       -- rupiah, integer (bukan decimal)
  is_available boolean not null default true,
  has_variants boolean not null default false,
  created_at   timestamptz not null default now()
);

-- ============================================================
-- PRODUCT VARIANT GROUPS  (contoh: "Ukuran", "Level Pedas", "Topping")
-- ============================================================
create table product_variant_groups (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  name        text not null,
  is_required boolean not null default true,
  is_multiple boolean not null default false  -- true untuk topping (pilih banyak)
);

-- ============================================================
-- PRODUCT VARIANT OPTIONS  (contoh: "S / 0", "M / +2000", "L / +5000")
-- ============================================================
create table product_variant_options (
  id               uuid primary key default gen_random_uuid(),
  variant_group_id uuid not null references product_variant_groups(id) on delete cascade,
  label            text not null,
  price_adjustment integer not null default 0,    -- bisa negatif
  stock_qty        integer,                        -- null = unlimited
  is_available     boolean not null default true
);

-- ============================================================
-- DISCOUNTS
-- ============================================================
create table discounts (
  id            uuid primary key default gen_random_uuid(),
  store_id      uuid not null references stores(id),
  name          text not null,
  type          text not null check (type in ('percentage', 'fixed', 'bundle')),
  value         integer,                           -- % atau rupiah
  min_qty       integer,                           -- untuk bundle
  bundle_config jsonb,                             -- {"buy": 2, "get": 1, "free_product_id": "..."}
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

-- ============================================================
-- TRANSACTIONS
-- ============================================================
create table transactions (
  id                uuid primary key default gen_random_uuid(),
  store_id          uuid not null references stores(id),
  cashier_id        uuid not null references users(id),
  subtotal          integer not null,
  discount_amount   integer not null default 0,
  tax_amount        integer not null default 0,
  grand_total       integer not null,
  payment_method_id uuid not null references payment_methods(id),
  payment_amount    integer not null,
  change_amount     integer not null default 0,
  status            text not null default 'paid' check (status in ('paid', 'voided')),
  void_reason       text,
  notes             text,
  created_at        timestamptz not null default now()
);

-- ============================================================
-- TRANSACTION ITEMS
-- Snapshot wajib agar data tidak berubah jika produk diedit
-- ============================================================
create table transaction_items (
  id               uuid primary key default gen_random_uuid(),
  transaction_id   uuid not null references transactions(id) on delete cascade,
  product_id       uuid references products(id) on delete set null,
  product_snapshot jsonb not null,
  -- { "name": "...", "image_url": "...", "base_price": 15000 }
  variant_snapshot jsonb,
  -- [{ "group": "Ukuran", "option": "L", "price_adjustment": 5000 }]
  qty              integer not null,
  unit_price       integer not null,          -- harga final sudah termasuk varian
  discount_amount  integer not null default 0,
  subtotal         integer not null
);

-- ============================================================
-- KITCHEN ORDERS
-- ============================================================
create table kitchen_orders (
  id             uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references transactions(id),
  status         text not null default 'pending' check (status in ('pending', 'in_progress', 'done')),
  notes          text,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;
create trigger kitchen_orders_updated_at
  before update on kitchen_orders
  for each row execute procedure update_updated_at();

-- ============================================================
-- RPC: create_transaction (atomic — stok + transaksi sekaligus)
-- ============================================================
create or replace function create_transaction(
  p_store_id          uuid,
  p_cashier_id        uuid,
  p_payment_method_id uuid,
  p_payment_amount    integer,
  p_discount_amount   integer,
  p_notes             text,
  p_items             jsonb
  -- item shape: [{ product_id, product_snapshot, variant_snapshot,
  --               qty, unit_price, discount_amount, subtotal }]
)
returns json language plpgsql as $$
declare
  v_subtotal    integer := 0;
  v_grand_total integer;
  v_change      integer;
  v_tx_id       uuid;
  v_item        jsonb;
begin
  -- Hitung subtotal
  select sum((item->>'subtotal')::integer)
  into v_subtotal from jsonb_array_elements(p_items) as item;

  v_grand_total := v_subtotal - p_discount_amount;
  v_change      := p_payment_amount - v_grand_total;

  -- Insert transaksi
  insert into transactions(store_id, cashier_id, subtotal, discount_amount,
    grand_total, payment_method_id, payment_amount, change_amount, notes)
  values(p_store_id, p_cashier_id, v_subtotal, p_discount_amount,
    v_grand_total, p_payment_method_id, p_payment_amount, v_change, p_notes)
  returning id into v_tx_id;

  -- Insert item + kurangi stok (jika ada)
  for v_item in select * from jsonb_array_elements(p_items) loop
    insert into transaction_items(transaction_id, product_id, product_snapshot,
      variant_snapshot, qty, unit_price, discount_amount, subtotal)
    values(v_tx_id,
      (v_item->>'product_id')::uuid,
      v_item->'product_snapshot',
      v_item->'variant_snapshot',
      (v_item->>'qty')::integer,
      (v_item->>'unit_price')::integer,
      (v_item->>'discount_amount')::integer,
      (v_item->>'subtotal')::integer);

    -- Kurangi stok per varian option (jika ada)
    if v_item->'variant_option_ids' is not null then
      update product_variant_options
      set stock_qty = stock_qty - (v_item->>'qty')::integer
      where id = any(
        array(select jsonb_array_elements_text(v_item->'variant_option_ids'))::uuid[]
      ) and stock_qty is not null;
    end if;
  end loop;

  -- Buat kitchen order
  insert into kitchen_orders(transaction_id, notes)
  values(v_tx_id, p_notes);

  return json_build_object('transaction_id', v_tx_id, 'grand_total', v_grand_total, 'change', v_change);
end; $$;
```

---

## 5. Database Wrapper (Mekanisme Migrasi)

> **Cara migrasi database:** Kirim `lib/db/types.ts` + `lib/db/interface.ts` ke AI → AI bangun adapter baru → ganti 1 baris di `lib/db/index.ts`. **Nol perubahan di API routes, komponen, atau logika bisnis lain.**

### `lib/db/types.ts` — Domain Types

```typescript
export type UserRole        = 'super_admin' | 'kasir' | 'dapur'
export type PaymentType     = 'cash' | 'qris' | 'transfer' | 'ewallet'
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
```

---

### `lib/db/interface.ts` — Kontrak Adapter

```typescript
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
```

---

### `lib/db/adapters/supabase.ts` — Implementasi

```typescript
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
```

---

### `lib/db/index.ts` — Entry Point Tunggal

```typescript
import { SupabaseAdapter } from './adapters/supabase'
import type { DatabaseAdapter } from './interface'

// 🔄 GANTI DATABASE: Ganti baris berikut + hapus baris SupabaseAdapter
// import { DrizzleAdapter }  from './adapters/drizzle'    // Drizzle ORM
// import { PrismaAdapter }   from './adapters/prisma'     // Prisma
// import { MongoAdapter }    from './adapters/mongo'      // MongoDB
// import { FirebaseAdapter } from './adapters/firebase'   // Firestore

const db: DatabaseAdapter = new SupabaseAdapter()

export { db }
```

---

## 6. Autentikasi (NextAuth.js v5)

### Flow Login

```
Super Admin  →  /login           →  email + password  →  role: 'super_admin'  →  /dashboard
Kasir        →  /kasir/login     →  PIN 4–6 digit     →  role: 'kasir'        →  /pos
Dapur        →  /kasir/login     →  PIN 4–6 digit     →  role: 'dapur'        →  /dapur
```

### `lib/auth/config.ts`

```typescript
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
```

### `types/next-auth.d.ts`

```typescript
import type { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      role: string;
      id: string;
     } & DefaultSession['user']
  }
}
declare module 'next-auth/jwt' {
  interface JWT { role: string }
}
```

### `middleware.ts`

```typescript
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
```

---

## 7. API Routes — Spesifikasi Lengkap

### Helper Standard Response

```typescript
// lib/api/response.ts
export const ok = <T>(data: T, status = 200) =>
  Response.json({ success: true, data }, { status })

export const err = (message: string, status = 400) =>
  Response.json({ success: false, error: message }, { status })

// lib/api/auth-guard.ts
import { auth } from '@/lib/auth/config'
import { ok, err } from './response'

export async function requireRole(...roles: string[]) {
  const session = await auth()
  if (!session?.user) return err('Unauthorized', 401)
  if (!roles.includes(session.user.role)) return err('Forbidden', 403)
  return null  // null = boleh lanjut
}
```

### Semua Endpoints

| Method | Path | Role | Keterangan |
|---|---|---|---|
| GET | `/api/products` | kasir, admin | List + filter (category_id, search, is_available) |
| POST | `/api/products` | admin | Buat produk baru |
| GET | `/api/products/:id` | kasir, admin | Detail + varian lengkap |
| PUT | `/api/products/:id` | admin | Update produk (termasuk toggle is_available) |
| DELETE | `/api/products/:id` | admin | Hapus produk |
| GET | `/api/categories` | kasir, admin | List kategori per store |
| POST | `/api/categories` | admin | Buat kategori |
| PUT | `/api/categories/:id` | admin | Rename / reorder |
| DELETE | `/api/categories/:id` | admin | Hapus (produk jadi uncategorized) |
| GET | `/api/transactions` | admin | List + filter (date, metode, status) + pagination |
| POST | `/api/transactions` | kasir, admin | Buat transaksi baru (via RPC) |
| GET | `/api/transactions/:id` | kasir, admin | Detail + items |
| POST | `/api/transactions/:id/void` | admin | Void transaksi |
| GET | `/api/kitchen` | dapur, admin | Order pending + in_progress |
| PUT | `/api/kitchen/:id/status` | dapur | Update status order dapur |
| GET | `/api/reports/daily` | admin | `?date=YYYY-MM-DD` |
| GET | `/api/reports/products` | admin | `?from=&to=` — produk terlaris |
| GET | `/api/reports/revenue` | admin | `?from=&to=` — per metode bayar |
| GET | `/api/store` | admin | Data toko aktif |
| PUT | `/api/store` | admin | Update info toko |
| GET | `/api/payment-methods` | kasir, admin | List metode bayar |
| PUT | `/api/payment-methods/:id` | admin | Toggle aktif/nonaktif |
| GET | `/api/users` | admin | List kasir + dapur |
| POST | `/api/users` | admin | Buat akun kasir/dapur |
| PUT | `/api/users/:id` | admin | Edit akun |
| DELETE | `/api/users/:id` | admin | Hapus akun |

### Contoh API Route

```typescript
// app/api/transactions/route.ts
// diambil dari source code saat ini yang sudah reliabel
import { NextRequest } from 'next/server'
import { auth } from '@/lib/auth/config'
import { db } from '@/lib/db'
import { ok, err } from '@/lib/api/response'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return err('Unauthorized', 401)
  
  // Hanya kasir dan super_admin yang boleh membuat transaksi
  if (!['kasir', 'super_admin'].includes(session.user.role)) {
    return err('Forbidden', 403)
  }

  const store_id = process.env.STORE_ID
  if (!store_id) return err('STORE_ID tidak ditemukan', 500)

  try {
    const body = await req.json()
    
    // Menyuntikkan store_id dari environment dan cashier_id dari session NextAuth
    const payload = {
      ...body,
      store_id,
      cashier_id: session.user.id
    }

    const result = await db.createTransaction(payload)
    return ok(result, 201)
  } catch (e) {
    return err(e instanceof Error ? e.message : 'Server error', 500)
  }
}
```

---

## 8. Strategi Loading States

### Dua Jenis Loading — Wajib Dibedakan

| Situasi | Jenis Loading | Komponen |
|---|---|---|
| Page/list pertama kali dimuat | **Skeleton** | `*Skeleton.tsx` + Suspense |
| Klik tombol → DB action | **Loading Popup** | `LoadingOverlay` + `useAction` |
| Navigasi antar halaman | **Loading Popup** | `useAction` sebelum `router.push` |
| Real-time polling (KDS) | **Subtle spinner** | Di header KDS board |

---

### A) Loading Popup — `components/loading/LoadingProvider.tsx`

```typescript
// diambil dari source code saat ini yang sudah reliabel
'use client'
import { createContext, useContext, useState, useCallback } from 'react'
import { Loader2 } from 'lucide-react'

interface LoadingState { isLoading: boolean; message: string }
interface LoadingContextType extends LoadingState {
  showLoading: (message?: string) => void
  hideLoading: () => void
}

const LoadingContext = createContext<LoadingContextType | null>(null)

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LoadingState>({ isLoading: false, message: '' })

  const showLoading = useCallback((message = 'Memproses...') =>
    setState({ isLoading: true, message }), [])
  const hideLoading = useCallback(() =>
    setState({ isLoading: false, message: '' }), [])

  return (
    <LoadingContext.Provider value={{ ...state, showLoading, hideLoading }}>
      {children}
      {/* Popup Overlay */}
      {state.isLoading && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-background px-8 py-6 shadow-2xl">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm font-medium text-foreground">{state.message}</p>
          </div>
        </div>
      )}
    </LoadingContext.Provider>
  )
}

export function useLoadingOverlay() {
  const ctx = useContext(LoadingContext)
  if (!ctx) throw new Error('useLoadingOverlay must be used inside LoadingProvider')
  return ctx
}
```

---

### B) `hooks/use-action.ts` — Wrapper Semua Aksi Tombol

```typescript
// diambil dari source code saat ini yang sudah reliabel
'use client'
import { useCallback } from 'react'
import { useLoadingOverlay } from '@/components/loading/LoadingProvider'
import { toast } from 'sonner'

interface ActionOptions<T> {
  loadingMessage?: string
  successMessage?: string
  onSuccess?: (result: T) => void
  onError?: (error: Error) => void
}

export function useAction() {
  const { showLoading, hideLoading } = useLoadingOverlay()

  return useCallback(async function run<T>(
    action: () => Promise<T>,
    options?: ActionOptions<T>
  ): Promise<T | null> {
    showLoading(options?.loadingMessage)
    try {
      const result = await action()
      if (options?.successMessage) toast.success(options.successMessage)
      options?.onSuccess?.(result)
      return result
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Terjadi kesalahan'
      toast.error(message)
      options?.onError?.(error as Error)
      return null
    } finally {
      hideLoading()
    }
  }, [showLoading, hideLoading])
}
```

**Contoh penggunaan di komponen:**

```typescript
// Simpan transaksi
const run = useAction()
const router = useRouter()

const handleCheckout = () => run(
  async () => {
    const res = await fetch('/api/transactions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    if (!res.ok) throw new Error('Transaksi gagal')
    return res.json()
  },
  {
    loadingMessage: 'Memproses pembayaran...',
    successMessage: 'Transaksi berhasil!',
    onSuccess: (data) => {
      clearCart()
      router.push(`/struk/${data.data.transaction_id}`)
    }
  }
)

// Tidak tahu apakah benar begitu cara penggunaan di kode saat ini. silakan telusuri percakapan sebelumnya untuk memastikannya.
```

---

### C) Skeleton Components

```typescript
// components/loading/skeletons/ProductGridSkeleton.tsx
// diambil dari source code saat ini yang sudah reliabel
import { cn } from '@/lib/utils'

function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card animate-pulse overflow-hidden">
      <div className="aspect-square bg-muted" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-muted rounded-md w-3/4" />
        <div className="h-3 bg-muted rounded-md w-1/3" />
        <div className="h-5 bg-muted rounded-md w-1/2 mt-1" />
      </div>
    </div>
  )
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 p-4">
      {Array.from({ length: count }).map((_, i) => <ProductCardSkeleton key={i} />)}
    </div>
  )
}
```

**Penggunaan dengan Suspense (Server Component):**

```typescript
// app/(kasir)/pos/page.tsx  ← Server Component
// diambil dari source code saat ini yang sudah reliabel
import { Suspense } from 'react'
import { POSLayout } from '@/components/pos/POSLayout'
import { ProductGrid } from '@/components/pos/ProductGrid'
import { ProductGridSkeleton } from '@/components/loading/skeletons/ProductGridSkeleton'
import { SearchBar } from '@/components/pos/SearchBar'
import { CategoryFilter } from '@/components/pos/CategoryFilter'

// Tambahkan Promise pada tipe
export default async function POSPage(props: {
  searchParams: Promise<{ category?: string; search?: string }>
}) {
  // Await searchParams untuk Next.js 15 compatibility
  const searchParams = await props.searchParams

  return (
    <POSLayout>
      {/* TODO: Nanti CategoryFilter & SearchBar ditaruh di sini */}
      <div className="sticky top-0 z-10 flex flex-col gap-3 bg-background p-4 border-b">
        <SearchBar />
        <CategoryFilter />
      </div>
      
      <Suspense 
        fallback={<ProductGridSkeleton count={10} />}
        key={`${searchParams.category}-${searchParams.search}`}
      >
        <ProductGrid 
          categoryId={searchParams.category} 
          search={searchParams.search} 
        />
      </Suspense>
    </POSLayout>
  )
}
```

---

## 9. State Management — Cart (Zustand)

```typescript
// stores/cart.store.ts
// diambil dari source code saat ini yang sudah reliabel
import { create } from 'zustand'
import type { ProductSnapshot, VariantSnapshot } from '@/lib/db/types'

export interface CartItemType {
  key: string             // `${product_id}-${variant_key}` untuk keunikan
  product_id: string
  product_snapshot: ProductSnapshot
  variant_snapshot?: VariantSnapshot[]
  variant_option_ids?: string[]
  qty: number
  unit_price: number      // base_price + sum(price_adjustments)
}

interface CartStore {
  items: CartItemType[]
  discount_amount: number
  addItem: (item: Omit<CartItemType, 'qty'>) => void
  updateQty: (key: string, qty: number) => void
  removeItem: (key: string) => void
  setDiscount: (amount: number) => void
  clearCart: () => void
  // Computed
  subtotal: () => number
  grandTotal: () => number
  totalItems: () => number
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
  discount_amount: 0,

  addItem: (item) => set((state) => {
    const existing = state.items.find(i => i.key === item.key)
    if (existing) {
      return { items: state.items.map(i => i.key === item.key ? { ...i, qty: i.qty + 1 } : i) }
    }
    return { items: [...state.items, { ...item, qty: 1 }] }
  }),

  updateQty: (key, qty) => set((state) => ({
    items: qty <= 0
      ? state.items.filter(i => i.key !== key)
      : state.items.map(i => i.key === key ? { ...i, qty } : i)
  })),

  removeItem: (key) => set(state => ({ items: state.items.filter(i => i.key !== key) })),
  setDiscount: (amount) => set({ discount_amount: amount }),
  clearCart: () => set({ items: [], discount_amount: 0 }),

  subtotal: () => get().items.reduce((sum, i) => sum + i.unit_price * i.qty, 0),
  grandTotal: () => get().subtotal() - get().discount_amount,
  totalItems: () => get().items.reduce((sum, i) => sum + i.qty, 0),
}))
```

---

## 10. Layout Mobile — POS Screen

```typescript
// components/pos/POSLayout.tsx
// diambil dari source code saat ini yang sudah reliabel
'use client'
import { useState } from 'react'
import { ShoppingCart, LayoutGrid } from 'lucide-react'
import { CartPanel } from './CartPanel'
import { useCartStore } from '@/stores/cart.store'

export function POSLayout({ children }: { children: React.ReactNode }) {
  const [activeTab, setActiveTab] = useState<'menu' | 'cart'>('menu')
  const totalItems = useCartStore(s => s.totalItems())

  return (
    <>
      {/* ── Desktop: side by side ── */}
      <div className="hidden lg:flex h-screen overflow-hidden">
        <div className="flex-1 overflow-y-auto">{children}</div>
        <div className="w-[380px] border-l flex flex-col">
          <CartPanel />
        </div>
      </div>

      {/* ── Mobile: tab switching ── */}
      <div className="flex flex-col h-screen lg:hidden">
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'menu' ? children : <CartPanel />}
        </div>

        {/* Bottom tab bar */}
        <div className="border-t bg-background grid grid-cols-2 safe-area-bottom">
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-1 py-3 text-xs font-medium
              ${activeTab === 'menu' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <LayoutGrid className="h-5 w-5" />
            Menu
          </button>
          <button
            onClick={() => setActiveTab('cart')}
            className={`flex flex-col items-center gap-1 py-3 text-xs font-medium relative
              ${activeTab === 'cart' ? 'text-primary' : 'text-muted-foreground'}`}
          >
            <ShoppingCart className="h-5 w-5" />
            Keranjang
            {totalItems > 0 && (
              <span className="absolute top-2 right-1/3 translate-x-1/2 bg-destructive text-destructive-foreground
                text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                {totalItems}
              </span>
            )}
          </button>
        </div>
      </div>
    </>
  )
}
```

### Mobile Rules Seluruh Aplikasi

- Semua tombol aksi: minimum `min-h-[44px]` (standar tap target iOS/Android)
- PIN pad: grid 3 kolom, angka `text-3xl`, padding `p-5`
- Admin table di mobile: scroll horizontal atau card view
- KDS cards: `text-xl` untuk nama produk, visible dari jarak 1 meter
- Safe area: `pb-safe` untuk notch/home indicator

---

## 11. Halaman & Routing Lengkap

| Route | Auth | Deskripsi |
|---|---|---|
| `/` | - | Redirect berdasarkan role (admin → /admin/dashboard, kasir → /pos, dapur → /dapur) |
| `/login` | Public | Form email + password admin |
| `/kasir/login` | Public | PIN pad numerik untuk kasir & dapur |
| `/pos` | kasir, admin | POS utama: grid produk + cart |
| `/dapur` | dapur | KDS: antrian order dengan status |
| `/admin/dashboard` | admin | Ringkasan: omzet hari ini, jumlah transaksi, chart mini |
| `/admin/produk` | admin | Tabel produk + filter + search |
| `/admin/produk/baru` | admin | Form tambah produk + varian + upload foto |
| `/admin/produk/:id/edit` | admin | Form edit produk |
| `/admin/riwayat` | admin | Tabel transaksi + filter tanggal/metode + void |
| `/admin/laporan` | admin | Charts: pendapatan, produk terlaris, per metode bayar, export |
| `/admin/pengaturan` | admin | Tabs: Profil Toko \| Metode Bayar \| Akun Kasir |
| `/struk/:id` | Public | Halaman struk digital (share via link) |

> WARNGING: Karena penggunaan grouping, "admin" menjadi "(admin)" sehingga seluruh path URL admin langsung diakses tanpa prefix "admin/". Berlaku di seluruh blueprint ini.

---

## 12. Pengaturan Environment Variables

```env
# .env.local

# Supabase — WAJIB
NEXT_PUBLIC_SUPABASE_URL=https://....supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_y...
SUPABASE_SECRET_KEY=sb_secret_h...
SUPABASE_JWKS_URL=https://....supabase.co/auth/v1/.well-known/jwks.json

NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
# Untuk upload gambar (Supabase Storage, client-side)
SUPABASE_SERVICE_ROLE_KEY=eyJ...
# DB queries (SERVER ONLY — jangan pakai NEXT_PUBLIC_)
SUPABASE_STORAGE_BUCKET=product-images         # Nama bucket gambar produk

# NextAuth
NEXTAUTH_SECRET=tQ...
# openssl rand -base64 32
NEXTAUTH_URL="http://localhost:3000"

# App
STORE_ID=bcfe6cae-2f54-4a35-a75c-0b911fc94e6d
# UUID store dari tabel stores (single store)
```

---

## 13. Konfigurasi Vercel

```json
// vercel.json
// diambil dari source code saat ini yang sudah reliabel
{
  "functions": {
    "app/api/**": {
      "maxDuration": 30
    }
  },
  "regions": ["sin1"]
}
```

> **Gunakan region `sin1` (Singapore)** — paling dekat dengan Supabase Singapore, mengurangi latensi query.

---

## 14. Checklist Pengembangan (Urutan yang Disarankan)

### ✅ Fase 0 — Setup Proyek

- [✅] `npx create-next-app@latest hyuga --typescript --tailwind --app`
- [✅] `npx shadcn@latest init` + install komponen yang dibutuhkan
- [✅] Install: `next-auth@beta @supabase/supabase-js zustand bcryptjs recharts jspdf date-fns sonner zod react-hook-form lucide-react`
- [✅] `tsconfig.json`: aktifkan `"strict": true`
- [✅] Buat project di Supabase, jalankan seluruh SQL schema
- [✅] Setup `.env.local` dengan semua variabel
- [✅] Buat seluruh `lib/db/` layer: `types.ts`, `interface.ts`, `adapters/supabase.ts`, `index.ts`
- [✅] Setup Supabase Storage bucket `product-images` (public read)

### ✅ Fase 1 — Auth & Routing

- [✅] `lib/auth/config.ts` dengan dua provider (admin + PIN)
- [✅] `types/next-auth.d.ts` — augmentasi session
- [✅] `middleware.ts` — route guard berdasarkan role
- [✅] Halaman `/login` — form email/password
- [✅] Halaman `/kasir/login` — PIN pad mobile-first
- [✅] `LoadingProvider` + `useAction` hook
- [✅] Root layout dengan `ThemeProvider` + `LoadingProvider` + `Toaster`

### ✅ Fase 2 — POS (Core)

- [✅] API: `GET /api/products`, `GET /api/categories`, `GET /api/payment-methods`
- [✅] `ProductGridSkeleton` + `ProductGrid` + `ProductCard`
- [✅] `CategoryFilter` (tab scroll horizontal di mobile)
- [✅] `SearchBar` (debounce 300ms)
- [ ] `VariantPicker` modal — wajib sebelum add to cart jika has_variants (nanti)
- [✅] Zustand cart store + `CartPanel` + `CartItem`
- [✅] `PaymentModal` — pilih metode, input nominal, hitung kembalian, tampil QR (belum ada opsi selain tunai; baca [F2C7](#f2c7))
- [✅] API: `POST /api/transactions`
- [✅] Redirect ke `/struk/:id` setelah transaksi berhasil
- [✅] `POSLayout` — mobile tab + desktop split

### ✅ Fase 3 — Admin (CRUD)

- [✅] Admin layout — sidebar desktop + bottom nav mobile
- [✅] API: `GET/POST /api/products`, `GET/PUT/DELETE /api/products/:id`
- [ ] Halaman produk: tabel + search + filter kategori (baca [F3C3](#f3c3))
- [✅] Form produk: RHF + Zod validasi + upload gambar ke Supabase Storage
- [✅] CRUD kategori (inline edit atau modal) (baca [F3C5](#f3c5))
- [ ] CRUD varian (drag-drop reorder opsional) (entah apa, tapi kalo berkaitan dengan varian maka nanti aja)
- [ ] API + halaman riwayat transaksi: filter, pagination, detail, void
- [ ] `ConfirmDialog` untuk aksi berbahaya (void, hapus) (baca [F3C8](#f3c8))

### ✅ Fase 4 — Laporan & Ekspor

- [ ] API: `GET /api/reports/daily`, `/products`, `/revenue`
- [ ] Chart pendapatan harian (Line/Bar — Recharts)
- [ ] Chart produk terlaris (Bar chart horizontal)
- [ ] Chart per metode bayar (Pie/Donut)
- [ ] Export PDF laporan (jsPDF)
- [ ] Date range picker untuk filter laporan

### ✅ Fase 5 — Fitur Pendukung

- [ ] KDS (`/dapur`): polling setiap 5 detik atau Supabase Realtime
- [✅] Halaman struk digital `/struk/:id` — tampilan printer-friendly
- [✅] `ReceiptView` komponen (share via link, download PDF) (baca [F5C3](#f5c3))
- [ ] Halaman pengaturan: upload logo toko, QR QRIS image, toggle metode bayar (baca [F5C4](#f5c4))
- [ ] Manajemen akun kasir: buat, edit PIN, nonaktifkan [F5C5](#f5c5)

### ✅ Fase 6 — Polish & Deploy

- [ ] Semua skeleton loading terpasang di setiap page
- [ ] Loading popup terpasang di semua tombol aksi
- [ ] Error boundary di layout utama
- [ ] Uji di Chrome DevTools mobile (iPhone SE, Pixel 5)
- [ ] Uji di device fisik Android/iOS
- [ ] Push ke GitHub → connect Vercel → set semua env vars (sudah, untuk testing progress saat ini)
- [ ] Set Vercel region: `sin1`
- [ ] Smoke test seluruh flow: login → POS → bayar → struk → laporan → logout

---

> **Catatan Akhir untuk Developer:**
> 1. Jangan pernah import `lib/db/` di dalam komponen client — selalu lewat API routes
> 2. Setiap file baru: eksplisit tambahkan `'use client'` atau biarkan jadi RSC
> 3. Semua harga dalam **integer Rupiah** (bukan float/decimal) — hindari floating point error
> 4. RPC `create_transaction` di Supabase adalah satu-satunya cara buat transaksi — jangan bypass
> 5. Untuk migrasi DB: `lib/db/interface.ts` + `lib/db/types.ts` adalah dokumen kontrak — jaga konsistensinya

## Keterangan

# F2C7
> Untuk "tampil QR" sediakan placeholder "warung ini belum memiliki QRIS."
> Juga, sediakan modul (agar bisa dipanggil di dashboard dan halaman "toko") berisi checklist button untuk on/off metode pembayaran.
> Konsepnya: Seluruh metode pembayaran akan disediakan secara hardcoded (di database juga ada) alih-alih dibuatkan CRUD-nya, admin/owner hanya memilih ingin menampilkan opsi payment method apa saja di transaksi nanti, dengan default-nya "Tunai" & "QRIS" yang selalu tersedia, tapi hanya Tunai yang tidak bisa dimatikan, kecuali ada opsi lain YANG DATANYA VALID (maksudnya, ada opsi lain menyala dan opsi tersebut punya data di database)
> Saat ini, ada 6 opsi:
- Tunai
- QRIS (wajib input gambar QR)
- Bank (wajib input nomor rekening)
- E-Wallet (wajib input nomor Dana/GoPay/OVO)
- Voucher (tidak perlu input apa-apa; jika pelanggan pakai voucher, voucher-nya difoto dan otomatis menyimpan hari, tanggal & waktu, minta input nominal voucher (nullable), dan keterangan opsional)
- Hybrid Payment (misal tunai + qris, dsb): hanya minta input gdrid dengan format begini:
(contoh)
| Method | Amount |
|---|---|
| Dana | 2000 |
| Tunai | 13000 |
(buat agar input integer otomatis ditampilkan dengan format Rupiah)
> Saya juga harus buat bucket qris untuk toko dan bucket tmp untuk keperluan lainnya

# F3C3
Halaman produk di admin masih belum ada, baru path /pos/ yang memilikinya.

# F3C5
Yang dipilih adalah modal.

# F3C8
Saat ini baru sekadar alert() bawaan browser.

# F5C3
Belum ada tombol share via link.

# F5C4
> Halaman "Karyawan" ganti menjadi halaman "Toko".
> Seluruh fungsionalitas ini akan ditaruh di halaman "Toko", termasuk manajemen karyawan.

# F5C5
Sudah dirumuskan di "F5C4".