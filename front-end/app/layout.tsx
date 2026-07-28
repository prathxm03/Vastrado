import type { Metadata } from 'next'
import { Playfair_Display } from 'next/font/google'
import { Toaster } from '@/components/ui/sonner'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair'
})

export const metadata: Metadata = {
  title: 'Vastra | Indian Ethnic Wear from Every State',
  description: 'Discover authentic ethnic wear from every state of India. Shop sarees, kurtas, lehengas, and more. Celebrating India\'s rich textile heritage.',
  keywords: ['ethnic wear', 'Indian fashion', 'sarees', 'kurtas', 'lehengas', 'traditional clothing', 'handloom', 'Banarasi', 'Kanchipuram'],
  openGraph: {
    title: 'Vastra | Indian Ethnic Wear',
    description: 'Discover authentic ethnic wear from every state of India',
    type: 'website',
  },
}

export const viewport = {
  themeColor: '#b86d3d',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${playfair.variable} bg-background`}>
      <body className="font-sans antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}

