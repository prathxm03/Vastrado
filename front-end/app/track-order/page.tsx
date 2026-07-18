"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Search, CheckCircle2, Truck, MapPin, Clock } from 'lucide-react'

interface OrderStatus {
  orderId: string
  status: 'processing' | 'shipped' | 'out_for_delivery' | 'delivered'
  items: number
  estimatedDelivery: string
  timeline: {
    status: string
    date: string
    time: string
    completed: boolean
    current?: boolean
  }[]
}

export default function TrackOrderPage() {
  const [orderId, setOrderId] = useState('')
  const [email, setEmail] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null)
  const [error, setError] = useState('')

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setOrderStatus(null)

    if (!orderId || !email) {
      setError('Please enter both Order ID and Email')
      return
    }

    setIsSearching(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500))

    // Mock order status
    if (orderId.toUpperCase().startsWith('VST')) {
      setOrderStatus({
        orderId: orderId.toUpperCase(),
        status: 'shipped',
        items: 2,
        estimatedDelivery: 'May 20, 2024',
        timeline: [
          { status: 'Order Placed', date: 'May 15, 2024', time: '10:30 AM', completed: true },
          { status: 'Order Confirmed', date: 'May 15, 2024', time: '11:00 AM', completed: true },
          { status: 'Shipped', date: 'May 16, 2024', time: '2:30 PM', completed: true, current: true },
          { status: 'Out for Delivery', date: 'May 20, 2024', time: 'Expected', completed: false },
          { status: 'Delivered', date: 'May 20, 2024', time: 'Expected', completed: false },
        ],
      })
    } else {
      setError('Order not found. Please check your Order ID and Email.')
    }

    setIsSearching(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-primary">Home</Link>
          {' / '}
          <span className="text-foreground">Track Order</span>
        </div>

        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <Package className="h-12 w-12 mx-auto text-primary mb-4" />
            <h1 className="text-2xl md:text-3xl font-serif font-bold mb-2">Track Your Order</h1>
            <p className="text-muted-foreground">
              Enter your order details to see the current status
            </p>
          </div>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-lg">Order Details</CardTitle>
              <CardDescription>
                You can find your Order ID in the confirmation email
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleTrack} className="space-y-4">
                {error && (
                  <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-lg">
                    {error}
                  </div>
                )}

                <div>
                  <Label htmlFor="orderId">Order ID</Label>
                  <Input
                    id="orderId"
                    placeholder="e.g., VST12345678"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value)}
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Email used for order"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <Button type="submit" className="w-full gap-2" disabled={isSearching}>
                  {isSearching ? (
                    'Searching...'
                  ) : (
                    <>
                      <Search className="h-4 w-4" />
                      Track Order
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Order Status */}
          {orderStatus && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">Order {orderStatus.orderId}</CardTitle>
                    <CardDescription>
                      {orderStatus.items} item(s) · Expected by {orderStatus.estimatedDelivery}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2 text-primary">
                    <Truck className="h-5 w-5" />
                    <span className="font-medium capitalize">{orderStatus.status.replace('_', ' ')}</span>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {orderStatus.timeline.map((step, index) => (
                    <div key={index} className="flex gap-4 pb-8 last:pb-0">
                      {/* Timeline line */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            step.completed
                              ? 'bg-primary text-primary-foreground'
                              : step.current
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-secondary text-muted-foreground'
                          }`}
                        >
                          {step.completed ? (
                            <CheckCircle2 className="h-5 w-5" />
                          ) : step.status === 'Out for Delivery' ? (
                            <Truck className="h-4 w-4" />
                          ) : step.status === 'Delivered' ? (
                            <MapPin className="h-4 w-4" />
                          ) : (
                            <Clock className="h-4 w-4" />
                          )}
                        </div>
                        {index < orderStatus.timeline.length - 1 && (
                          <div
                            className={`w-0.5 h-full ${
                              step.completed ? 'bg-primary' : 'bg-border'
                            }`}
                          />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-2">
                        <p className={`font-medium ${step.current ? 'text-primary' : ''}`}>
                          {step.status}
                          {step.current && (
                            <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                              Current
                            </span>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {step.date} · {step.time}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Help text */}
          <p className="text-center text-sm text-muted-foreground mt-8">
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
