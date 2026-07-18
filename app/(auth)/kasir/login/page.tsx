'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useAction } from '@/hooks/use-action'
import { Delete } from 'lucide-react'

export default function PinPadPage() {
  const [pin, setPin] = useState('')
  const router = useRouter()
  const run = useAction()

  const handlePress = (num: string) => {
    if (pin.length < 6) setPin(prev => prev + num)
  }

  const handleDelete = () => setPin(prev => prev.slice(0, -1))

  const handleSubmit = () => {
    if (pin.length < 4) return
    run(
      async () => {
        const res = await signIn('pin', { pin, redirect: false })
        if (res?.error) throw new Error('PIN salah atau tidak aktif')
        return res
      },
      {
        loadingMessage: 'Memverifikasi PIN...',
        onSuccess: () => {
          // Redirect di-handle oleh middleware, tapi kita tembak ke root dulu
          router.push('/')
          router.refresh()
        }
      }
    )
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 p-4 text-white">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-bold">Masukkan PIN</h1>
          <p className="text-zinc-400 text-sm">Kasir & Dapur Login</p>
        </div>

        {/* Display PIN Dots */}
        <div className="flex justify-center gap-4 py-4">
          {[...Array(6)].map((_, i) => (
            <div 
              key={i} 
              className={`h-4 w-4 rounded-full transition-colors ${
                i < pin.length ? 'bg-white' : 'bg-zinc-800'
              }`} 
            />
          ))}
        </div>

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handlePress(num.toString())}
              className="flex h-20 items-center justify-center rounded-2xl bg-zinc-900 text-3xl font-medium active:bg-zinc-700 transition-colors"
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleDelete}
            className="flex h-20 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-400 active:bg-zinc-700 transition-colors"
          >
            <Delete size={28} />
          </button>
          <button
            onClick={() => handlePress('0')}
            className="flex h-20 items-center justify-center rounded-2xl bg-zinc-900 text-3xl font-medium active:bg-zinc-700 transition-colors"
          >
            0
          </button>
          <button
            onClick={handleSubmit}
            disabled={pin.length < 4}
            className="flex h-20 items-center justify-center rounded-2xl bg-blue-600 text-lg font-bold disabled:opacity-50 disabled:bg-zinc-900 active:bg-blue-700 transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}