"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Search, CheckCircle2, Truck, MapPin, Clock, LogIn, AlertTriangle } from 'lucide-react'
import { useStore } from '@/lib/store'
import { ordersApi } from '@/lib/api'
import { Order } from '@/lib/types'

export default function TrackOrderPage() {
  const { isAuthenticated } = useStore()
  const [orderId, setOrderId] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const [error, setError] = useState('')

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setOrder(null)

    if (!orderId) {
      setError('Please enter an Order ID')
      return
    }

    let searchId = orderId.trim().toUpperCase()
    if (!searchId.startsWith('VST')) {
      searchId = 'VST' + searchId
    }

    setIsSearching(true)
    try {
      const response = await ordersApi.getOrder(searchId)
      setOrder(response as unknown as Order)
    } catch (err: any) {
      setError(err?.message || 'Order not found. Please verify the ID.')
    } finally {
      setIsSearching(false)
    }
  }

  const getTimeline = (status: Order['status'], createdAt: string) => {
    const dateStr = new Date(createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
    const timeStr = new Date(createdAt).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    })

    if (status === 'cancelled') {
      return [
        { name: 'Order Placed', date: dateStr, time: timeStr, completed: true, current: false, isCancelled: false },
        { name: 'Cancelled', date: 'Cancelled', time: '—', completed: true, current: true, isCancelled: true },
      ]
    }

    return [
      { name: 'Order Placed', date: dateStr, time: timeStr, completed: true, current: false, isCancelled: false },
      { name: 'Processing', date: status !== 'pending' ? 'In Progress' : 'Expected', time: '—', completed: status !== 'pending', current: status === 'processing', isCancelled: false },
      { name: 'Shipped', date: (status === 'shipped' || status === 'delivered') ? 'In Progress' : 'Expected', time: '—', completed: status === 'shipped' || status === 'delivered', current: status === 'shipped', isCancelled: false },
      { name: 'Delivered', date: status === 'delivered' ? 'Completed' : 'Expected', time: '—', completed: status === 'delivered', current: status === 'delivered', isCancelled: false },
    ]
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
              Enter your Order ID to view real-time shipping status
            </p>
          </div>

          {!isAuthenticated ? (
            <Card className="shadow-sm max-w-md mx-auto text-center">
              <CardHeader>
                <CardTitle className="text-lg">Sign In Required</CardTitle>
                <CardDescription>
                  Please log in to your account to view your order history and tracking info.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-2">
                <Link href="/login?redirect=/track-order">
                  <Button size="lg" className="w-full gap-2">
                    <LogIn className="h-5 w-5" />
                    Log In
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Enter Order Details</CardTitle>
                  <CardDescription>
                    You can find your Order ID in your dashboard or order confirmation details.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleTrack} className="space-y-4">
                    {error && (
                      <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2">
                        <AlertTriangle className="h-4 w-4" />
                        <span>{error}</span>
                      </div>
                    )}

                    <div>
                      <Label htmlFor="orderId">Order ID</Label>
                      <div className="flex gap-2 mt-1">
                        <Input
                          id="orderId"
                          placeholder="e.g., VST15121"
                          value={orderId}
                          onChange={(e) => setOrderId(e.target.value)}
                        />
                        <Button type="submit" className="gap-2 shrink-0" disabled={isSearching}>
                          {isSearching ? (
                            'Searching...'
                          ) : (
                            <>
                              <Search className="h-4 w-4" />
                              Track
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </form>
                </CardContent>
              </Card>

              {/* Order Status */}
              {order && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <CardTitle className="text-lg">Order #{order.id}</CardTitle>
                        <CardDescription>
                          {order.items.length} item(s) · Total: ₹{order.total.toLocaleString('en-IN')}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-2 text-primary bg-primary/5 px-3 py-1.5 rounded-full">
                        <Truck className="h-4 w-4" />
                        <span className="font-medium capitalize text-sm">{order.status}</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="relative text-left mt-2">
                      {getTimeline(order.status, order.createdAt).map((step, index, array) => (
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
                              ) : step.name === 'Shipped' ? (
                                <Truck className="h-4 w-4" />
                              ) : step.name === 'Delivered' ? (
                                <MapPin className="h-4 w-4" />
                              ) : (
                                <Clock className="h-4 w-4" />
                              )}
                            </div>
                            {index < array.length - 1 && (
                              <div
                                className={`w-0.5 h-full ${
                                  step.completed ? 'bg-primary' : 'bg-border'
                                }`}
                              />
                            )}
                          </div>

                          {/* Content */}
                          <div className="flex-1 pb-2">
                            <p className={`font-medium ${step.current ? 'text-primary' : ''} ${step.isCancelled ? 'text-red-600' : ''}`}>
                              {step.name}
                              {step.current && (
                                <span className={`ml-2 text-xs px-2 py-0.5 rounded ${step.isCancelled ? 'bg-red-50 text-red-600' : 'bg-primary/10 text-primary'}`}>
                                  Current
                                </span>
                              )}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {step.date} {step.time !== '—' ? `· ${step.time}` : ''}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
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
