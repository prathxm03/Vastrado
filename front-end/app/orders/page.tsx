"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { useStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Package, ArrowRight, User, CalendarDays } from 'lucide-react'
import { OrderDetailsDialog } from '@/components/order-details-dialog'
import { Order } from '@/lib/types'

export default function OrdersPage() {
  const { isAuthenticated, user, orders } = useStore()
  const [selectedOrder, setSelectedOrder] = useState<Order | undefined>(undefined)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const visibleOrders = orders.filter((order) => order.customerId === user?.id)

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <User className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="text-2xl font-serif font-bold mb-3">Please Login</h1>
            <p className="text-muted-foreground mb-6">
              You need to login to view your orders
            </p>
            <Link href="/login">
              <Button size="lg">Login to Continue</Button>
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-primary">Home</Link>
          {' / '}
          <span className="text-foreground">My Orders</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-serif font-bold mb-8">My Orders</h1>

        <Card>
          <CardHeader>
            <CardTitle>Order History</CardTitle>
          </CardHeader>
          <CardContent>
            {visibleOrders.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold mb-2">No orders yet</h3>
                <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
                  You haven&apos;t placed any orders yet. Explore our collection and find something you love!
                </p>
                <Link href="/shop">
                  <Button className="gap-2">
                    Start Shopping
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {visibleOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-lg border bg-card p-4 hover:shadow-sm cursor-pointer transition text-left"
                    onClick={() => {
                      setSelectedOrder(order)
                      setIsDetailsOpen(true)
                    }}
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="font-semibold">Order #{order.id}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <CalendarDays className="h-4 w-4" />
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <span>{order.items.length} items</span>
                          <span>₹{order.total.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                      <Badge variant="secondary" className="w-fit capitalize">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Details Modal */}
        <OrderDetailsDialog
          open={isDetailsOpen}
          onOpenChange={setIsDetailsOpen}
          order={selectedOrder}
        />

      </main>
      <Footer />
    </div>
  )
}
