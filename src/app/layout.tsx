import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/Providers'
import { Navbar } from '@/components/Navbar'
import { Footer } from '@/components/Footer'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: {
    default: 'OceanFresh – Premium Seafood Delivered Fresh',
    template: '%s | OceanFresh',
  },
  description: 'Order fresh seafood, fish, prawns, crabs & more from OceanFresh. Daily fresh catch, same-day delivery. Quality guaranteed.',
  keywords: ['fresh seafood', 'fish delivery', 'prawns', 'crabs', 'lobster', 'online seafood', 'India seafood'],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    siteName: 'OceanFresh',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <Providers>
          <Navbar />
          <main className="page-wrapper">
            {children}
          </main>
          <Footer />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3500,
              style: {
                fontFamily: 'Inter, sans-serif',
                fontSize: '0.9rem',
                borderRadius: '10px',
                boxShadow: '0 10px 25px -5px rgb(0 0 0 / 0.15)',
              },
              success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
              error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </Providers>
      </body>
    </html>
  )
}
