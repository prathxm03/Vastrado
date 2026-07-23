"use client"

import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, ArrowRight, LogIn } from 'lucide-react'
import { useStore } from '@/lib/store'

export default function TrackOrderPage() {
  const { isAuthenticated } = useStore()

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-16">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-primary">Home</Link>
          {' / '}
          <span className="text-foreground">Track Order</span>
        </div>

        <div className="max-w-md mx-auto text-center">
          <div className="mb-6">
            <Package className="h-16 w-16 mx-auto text-primary mb-4" />
            <h1 className="text-2xl md:text-3xl font-serif font-bold mb-2">Track Your Order</h1>
            <p className="text-muted-foreground">
              Monitor your delivery status and order updates
            </p>
          </div>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="text-lg">
                {isAuthenticated ? 'View Your Orders' : 'Sign In Required'}
              </CardTitle>
              <CardDescription>
                {isAuthenticated
                  ? 'View your order history and track status updates on your Orders page.'
                  : 'Please log in to your account to view your order history and tracking info.'}
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-2">
              {isAuthenticated ? (
                <Link href="/orders">
                  <Button size="lg" className="w-full gap-2">
                    Go to My Orders
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <Link href="/login?redirect=/track-order">
                  <Button size="lg" className="w-full gap-2">
                    <LogIn className="h-5 w-5" />
                    Log In
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Help text */}
          <p className="text-sm text-muted-foreground mt-8">
            Need help?{' '}
            <Link href="/help" className="text-primary hover:underline">
              Contact our support team
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
