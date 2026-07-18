import { db } from '@/lib/db'
import { notFound } from 'next/navigation'
import { ReceiptView } from '@/components/shared/ReceiptView'

export default async function StrukPage(props: { params: Promise<{ id: string }> }) {
  // Await params untuk kompabilitas Next.js 15
  const params = await props.params
  
  const transaction = await db.getTransactionById(params.id)
  if (!transaction) return notFound()

  const store = await db.getStore(transaction.store_id)
  if (!store) return notFound()

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-100 p-4 py-12 dark:bg-zinc-950 print:bg-white print:py-0">
      <ReceiptView transaction={transaction} store={store} />
    </div>
  )
}