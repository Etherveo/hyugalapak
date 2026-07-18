import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { LoadingProvider } from "@/components/loading/LoadingProvider"
import { Toaster } from "sonner"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Hyuga Lapak",
  description: "Sistem Kasir Modern",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className={inter.className}>
        <LoadingProvider>
          {children}
        </LoadingProvider>
        <Toaster position="top-center" richColors />
      </body>
    </html>
  )
}