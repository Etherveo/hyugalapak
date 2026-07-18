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