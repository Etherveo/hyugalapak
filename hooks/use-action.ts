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