"use client"

import React, { useState } from 'react'
import { ImageIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useStore } from '@/lib/store'
import { Order } from '@/lib/types'
import { CalendarDays, MapPin, CreditCard, ShoppingBag, AlertTriangle } from 'lucide-react'

interface OrderDetailsDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  order?: Order
}

export function OrderDetailsDialog({
  open,
  onOpenChange,
  order,
}: OrderDetailsDialogProps) {
  const { products, updateOrderStatus } = useStore()
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState('')

  if (!order) return null

  const handleCancelOrder = async () => {
    setError('')
    setIsUpdating(true)
    try {
      await updateOrderStatus(order.id, 'cancelled')
      onOpenChange(false)
    } catch (err: any) {
      setError(err?.message || 'Failed to cancel the order. Please try again.')
    } finally {
      setIsUpdating(false)
    }
  }

  // Get color for status badge
  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white capitalize">{status}</Badge>
      case 'processing':
        return <Badge className="bg-blue-500 hover:bg-blue-600 text-white capitalize">{status}</Badge>
      case 'shipped':
        return <Badge className="bg-indigo-500 hover:bg-indigo-600 text-white capitalize">{status}</Badge>
      case 'delivered':
        return <Badge className="bg-green-600 hover:bg-green-700 text-white capitalize">{status}</Badge>
      case 'cancelled':
        return <Badge variant="destructive" className="capitalize">{status}</Badge>
      default:
        return <Badge variant="secondary" className="capitalize">{status}</Badge>
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-6">

        {/* Header */}
        <DialogHeader className="border-b pb-4 shrink-0 text-left">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <DialogTitle className="text-xl font-serif font-semibold">Order #{order.id}</DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                <CalendarDays className="h-3.5 w-3.5" />
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </DialogDescription>
            </div>
            {getStatusBadge(order.status)}
          </div>
        </DialogHeader>

        {error && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2 shrink-0">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto py-4 space-y-6 text-left pr-1">

          {/* Section 1: Products List */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5 border-b pb-1">
              <ShoppingBag className="h-4 w-4 text-primary" /> Products Ordered
            </h4>
            <div className="space-y-3">
              {order.items.map((item) => {
                const product = products.find((p) => p.id === item.productId)
                return (
                  <div key={item.productId} className="flex gap-4 p-2.5 rounded-lg border bg-secondary/10 items-center">
                    <div className="relative w-16 h-20 rounded overflow-hidden bg-muted border shrink-0 flex items-center justify-center">
                      {product?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.image}
                          alt={product.name}
                          className="object-cover w-full h-full"
                        />
                      ) : (
                        <ImageIcon className="h-6 w-6 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-2 text-foreground">
                        {product?.name || `Product ID: ${item.productId}`}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Fabric: {product?.fabric || 'Handloom'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Qty: {item.quantity} · Price: ₹{item.price.toLocaleString('en-IN')}
                      </p>
                    </div>
                    <div className="text-sm font-bold text-right shrink-0">
                      ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Section 2: Address & Payment Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Address */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5 border-b pb-1">
                <MapPin className="h-4 w-4 text-primary" /> Shipping Address
              </h4>
              {order.shippingAddress ? (
                <div className="text-xs text-muted-foreground space-y-1 p-2 bg-secondary/20 rounded border">
                  <p className="font-semibold text-foreground">{order.shippingAddress.street}</p>
                  <p>{order.shippingAddress.city}, {order.shippingAddress.state}</p>
                  <p>PIN Code: {order.shippingAddress.pincode}</p>
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic">No address details available.</p>
              )}
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-1.5 border-b pb-1">
                <CreditCard className="h-4 w-4 text-primary" /> Payment Method
              </h4>
              <div className="p-3 bg-secondary/20 rounded border flex items-center gap-2">
                <div className="h-7 w-7 rounded bg-primary/10 flex items-center justify-center shrink-0">
                  <CreditCard className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase text-foreground">
                    {order.paymentMethod || 'UPI'}
                  </p>
                  <p className="text-[10px] text-muted-foreground">
                    Transaction Completed Successfully
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Billing Calculations */}
          <div className="bg-muted/40 p-4 border rounded-lg space-y-2 text-xs md:text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>₹{(order.subtotal || order.total).toLocaleString('en-IN')}</span>
            </div>
            {order.shipping !== undefined && (
              <div className="flex justify-between text-muted-foreground">
                <span>Shipping Fee</span>
                <span>{order.shipping === 0 ? 'FREE' : `₹${order.shipping}`}</span>
              </div>
            )}
            {order.tax !== undefined && (
              <div className="flex justify-between text-muted-foreground">
                <span>GST (5%)</span>
                <span>₹{order.tax.toLocaleString('en-IN')}</span>
              </div>
            )}
            <Separator className="my-1.5" />
            <div className="flex justify-between text-base font-bold text-foreground">
              <span>Grand Total</span>
              <span>₹{order.total.toLocaleString('en-IN')}</span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <DialogFooter className="border-t pt-4 flex gap-2 justify-end shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isUpdating}
          >
            Close
          </Button>
          {order.status === 'pending' && (
            <Button
              type="button"
              variant="destructive"
              onClick={handleCancelOrder}
              disabled={isUpdating}
              className="gap-1.5"
            >
              {isUpdating ? 'Cancelling...' : 'Cancel Order'}
            </Button>
          )}
        </DialogFooter>

      </DialogContent>
    </Dialog>
  )
}
