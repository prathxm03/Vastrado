"use client"

import React, { useState } from 'react'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { ProductFormDialog } from '@/components/admin/product-form-dialog'
import { Product } from '@/lib/types'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export default function AdminPage() {
  const { user, products, removeProduct, orders, updateOrderStatus, users, usersLoading, loadUsers, updateUserRole, removeUser } = useStore()
  const [tab, setTab] = useState<'overview' | 'products' | 'orders' | 'users'>('overview')
  const [error, setError] = useState('')

  // Modal Dialog States
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | undefined>(undefined)

  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingProduct, setDeletingProduct] = useState<Product | undefined>(undefined)
  const [isDeleting, setIsDeleting] = useState(false)

  const isAdmin = user && (user.role === 'admin' || user.role === 'shopkeeper')

  React.useEffect(() => {
    if (isAdmin) {
      void loadUsers()
    }
  }, [isAdmin, loadUsers])


  const handleDeleteConfirm = async () => {
    if (!deletingProduct) return
    setError('')
    setIsDeleting(true)
    try {
      await removeProduct(deletingProduct.id)
      toast.success('Product deleted successfully')
      setIsDeleteOpen(false)
      setDeletingProduct(undefined)
    } catch (err: any) {
      setError(err?.message || 'Failed to delete product')
    } finally {
      setIsDeleting(false)
    }
  }


  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-2xl font-semibold">Unauthorized</h2>
            <p className="text-muted-foreground mt-4">You must be signed in as an admin or shopkeeper to access this page.</p>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-16">
        <div className="flex gap-4 mb-6">
          <Button variant={tab === 'overview' ? 'default' : 'ghost'} onClick={() => setTab('overview')}>Overview</Button>
          <Button variant={tab === 'products' ? 'default' : 'ghost'} onClick={() => setTab('products')}>Products</Button>
          <Button variant={tab === 'orders' ? 'default' : 'ghost'} onClick={() => setTab('orders')}>Orders</Button>
          <Button variant={tab === 'users' ? 'default' : 'ghost'} onClick={() => setTab('users')}>Users</Button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-600 rounded-md text-sm flex justify-between items-center">
            <span>{error}</span>
            <button onClick={() => setError('')} className="font-bold hover:text-red-800 text-lg">×</button>
          </div>
        )}

        {tab === 'overview' && (() => {
          const nonCancelledOrders = orders.filter((o) => o.status !== 'cancelled')
          const totalRevenue = nonCancelledOrders.reduce((sum, o) => sum + (o.total || 0), 0)

          const currentDate = new Date()
          const currentMonth = currentDate.getMonth()
          const currentYear = currentDate.getFullYear()

          const monthlyRevenue = nonCancelledOrders.reduce((sum, o) => {
            if (!o.createdAt) return sum
            const orderDate = new Date(o.createdAt)
            if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
              return sum + (o.total || 0)
            }
            return sum
          }, 0)

          const averageOrderValue = nonCancelledOrders.length > 0 ? totalRevenue / nonCancelledOrders.length : 0

          const categoryCounts: Record<string, number> = {}
          let totalCategoryItems = 0

          orders.forEach((order) => {
            if (order.status === 'cancelled') return
            order.items?.forEach((item) => {
              const product = products.find((p) => p.id === item.productId)
              const cat = product?.category ? product.category.toLowerCase() : 'other'
              categoryCounts[cat] = (categoryCounts[cat] || 0) + item.quantity
              totalCategoryItems += item.quantity
            })
          })

          const statusCounts: Record<string, number> = {
            pending: 0,
            processing: 0,
            shipped: 0,
            delivered: 0,
            cancelled: 0,
          }

          orders.forEach((o) => {
            if (statusCounts[o.status] !== undefined) {
              statusCounts[o.status] += 1
            }
          })

          return (
            <div className="space-y-8 text-left">
              {/* Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-card rounded-xl border shadow-sm">
                  <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">Total Products</div>
                  <div className="text-3xl font-bold text-foreground">{products.length}</div>
                </div>
                <div className="p-5 bg-card rounded-xl border shadow-sm">
                  <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">Total Orders</div>
                  <div className="text-3xl font-bold text-foreground">{orders.length}</div>
                </div>
                <div className="p-5 bg-card rounded-xl border shadow-sm">
                  <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">Total Users</div>
                  <div className="text-3xl font-bold text-foreground">{users.length}</div>
                </div>
                <div className="p-5 bg-card rounded-xl border shadow-sm">
                  <div className="text-muted-foreground text-xs font-semibold uppercase tracking-wider mb-1">Successful Orders</div>
                  <div className="text-3xl font-bold text-foreground">{nonCancelledOrders.length}</div>
                </div>
              </div>

              {/* Revenue Overview Card */}
              <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent p-6 rounded-2xl border-2 border-amber-200/50 shadow-sm">
                <h3 className="text-xl font-serif font-bold text-foreground mb-4 flex items-center gap-2">
                  💰 Revenue Overview
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-amber-200/60 shadow-xs">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">Total Revenue</span>
                    <p className="text-3xl font-bold text-amber-700 mt-1">₹{totalRevenue.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-muted-foreground mt-1">Excludes cancelled orders</p>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-amber-200/60 shadow-xs">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">Revenue This Month</span>
                    <p className="text-3xl font-bold text-green-600 mt-1">₹{monthlyRevenue.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-muted-foreground mt-1">Current calendar month</p>
                  </div>
                  <div className="bg-white/80 backdrop-blur-sm p-4 rounded-xl border border-amber-200/60 shadow-xs">
                    <span className="text-xs text-muted-foreground font-semibold uppercase">Avg Order Value (AOV)</span>
                    <p className="text-3xl font-bold text-blue-600 mt-1">₹{Math.round(averageOrderValue).toLocaleString('en-IN')}</p>
                    <p className="text-xs text-muted-foreground mt-1">Per successful order</p>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Category Demand (CSS Bar Chart) */}
                <div className="bg-card p-6 rounded-2xl border shadow-sm">
                  <h3 className="text-lg font-serif font-bold mb-2 flex items-center gap-2">
                    📊 Units Sold by Category
                  </h3>
                  <p className="text-xs text-muted-foreground mb-6">Units sold per garment category across non-cancelled orders</p>

                  {Object.keys(categoryCounts).length === 0 ? (
                    <p className="text-sm text-muted-foreground">No category sales data recorded yet.</p>
                  ) : (
                    <div className="space-y-4">
                      {Object.entries(categoryCounts).map(([cat, count]) => {
                        const pct = totalCategoryItems > 0 ? Math.round((count / totalCategoryItems) * 100) : 0
                        return (
                          <div key={cat} className="space-y-1.5">
                            <div className="flex justify-between text-sm font-medium">
                              <span className="capitalize">{cat}</span>
                              <span className="text-muted-foreground text-xs font-semibold">{count} units ({pct}%)</span>
                            </div>
                            <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
                                style={{ width: `${Math.max(pct, 4)}%` }}
                              />
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Order Status Breakdown */}
                <div className="bg-card p-6 rounded-2xl border shadow-sm">
                  <h3 className="text-lg font-serif font-bold mb-2 flex items-center gap-2">
                    📦 Order Status Breakdown
                  </h3>
                  <p className="text-xs text-muted-foreground mb-6">Distribution of orders by fulfillment status</p>

                  <div className="space-y-4">
                    {[
                      { status: 'pending', label: 'Pending', color: 'bg-yellow-500', bg: 'bg-yellow-50 text-yellow-800' },
                      { status: 'processing', label: 'Processing', color: 'bg-blue-500', bg: 'bg-blue-50 text-blue-800' },
                      { status: 'shipped', label: 'Shipped', color: 'bg-purple-500', bg: 'bg-purple-50 text-purple-800' },
                      { status: 'delivered', label: 'Delivered', color: 'bg-green-500', bg: 'bg-green-50 text-green-800' },
                      { status: 'cancelled', label: 'Cancelled', color: 'bg-red-500', bg: 'bg-red-50 text-red-800' },
                    ].map((st) => {
                      const count = statusCounts[st.status] || 0
                      const pct = orders.length > 0 ? Math.round((count / orders.length) * 100) : 0

                      return (
                        <div key={st.status} className="space-y-1.5">
                          <div className="flex justify-between items-center text-sm font-medium">
                            <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${st.bg}`}>
                              {st.label}
                            </span>
                            <span className="text-xs text-muted-foreground font-semibold">
                              {count} orders ({pct}%)
                            </span>
                          </div>
                          <div className="h-3 w-full bg-secondary rounded-full overflow-hidden">
                            <div
                              className={`h-full ${st.color} rounded-full transition-all duration-500`}
                              style={{ width: `${Math.max(pct, count > 0 ? 4 : 0)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )
        })()}


        {tab === 'products' && (
          <div>
            <div className="mb-6 flex justify-between items-center bg-card p-4 rounded-md border text-left">
              <div>
                <h3 className="font-semibold text-lg">Product Catalog</h3>
                <p className="text-sm text-muted-foreground">Manage your sarees, lehengas, and other garments.</p>
              </div>
              <Button onClick={() => {
                setEditingProduct(undefined)
                setIsFormOpen(true)
              }} className="gap-1">
                Add Product
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
              {products.map((p) => (
                <div key={p.id} className="p-4 bg-card rounded-md border flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-video w-full mb-3 rounded-md overflow-hidden bg-muted border">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt={p.name} className="object-cover w-full h-full" />
                    </div>
                    <div className="font-semibold text-base line-clamp-1">{p.name}</div>
                    <div className="text-sm text-muted-foreground mt-0.5 capitalize">Category: {p.category}</div>
                    <div className="text-sm text-muted-foreground">Origin: {p.state} ({p.region})</div>
                    <div className="text-sm font-medium mt-1">₹{p.price.toLocaleString('en-IN')}</div>
                  </div>
                  <div className="mt-4 flex gap-2 border-t pt-3">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => {
                      setEditingProduct(p)
                      setIsFormOpen(true)
                    }}>
                      Edit
                    </Button>
                    <Button variant="destructive" size="sm" className="flex-1" onClick={() => {
                      setDeletingProduct(p)
                      setIsDeleteOpen(true)
                    }}>
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No orders yet.</p>
            ) : (
              orders.map((o) => (
                <div key={o.id} className="p-4 bg-white rounded-md shadow-sm flex justify-between items-center">
                  <div>
                    <div className="font-medium">Order #{o.id}</div>
                    <div className="text-sm text-muted-foreground">{o.items.length} items • ₹{o.total} • Customer: {o.customerId}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={o.status}
                      onChange={async (e) => {
                        setError('')
                        try {
                          await updateOrderStatus(o.id, e.target.value as any)
                        } catch (err: any) {
                          setError(err?.message || 'Failed to update order status')
                        }
                      }}
                      className="rounded-md border px-2 py-1"
                    >
                      <option value="pending">pending</option>
                      <option value="processing">processing</option>
                      <option value="shipped">shipped</option>
                      <option value="delivered">delivered</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-3">
            {usersLoading ? (
              <p className="text-sm text-muted-foreground">Loading users...</p>
            ) : users.length === 0 ? (
              <p className="text-sm text-muted-foreground">No users yet.</p>
            ) : (
              users.map((u) => (
                <div key={u.id} className="p-3 bg-white rounded-md flex justify-between items-center">
                  <div>
                    <div className="font-medium">{u.name} <span className="text-xs text-muted-foreground">({u.email})</span></div>
                    <div className="text-sm text-muted-foreground">ID: {u.id} • Role: {u.role || 'customer'}</div>
                  </div>
                  <div className="flex gap-2">
                    <select value={u.role || 'customer'} onChange={(e) => { void updateUserRole(u.id, e.target.value as any).catch(() => { }) }} className="rounded-md border px-2 py-1">
                      <option value="customer">customer</option>
                      <option value="shopkeeper">shopkeeper</option>
                      <option value="admin">admin</option>
                    </select>
                    <Button variant="destructive" onClick={() => { if (confirm('Remove user?')) { void removeUser(u.id).catch((e) => alert(e instanceof Error ? e.message : 'Failed to remove user')) } }}>Remove</Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
        {/* Product Form Modal */}
        <ProductFormDialog
          open={isFormOpen}
          onOpenChange={setIsFormOpen}
          product={editingProduct}
        />

        {/* Delete Confirmation Alert Dialog */}
        <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure you want to delete this product?</AlertDialogTitle>
              <AlertDialogDescription>
                This will delete &quot;{deletingProduct?.name}&quot; from the catalog. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault()
                  handleDeleteConfirm()
                }}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6"
              >
                {isDeleting ? 'Deleting...' : 'OK'}
              </AlertDialogAction>

            </AlertDialogFooter>

          </AlertDialogContent>
        </AlertDialog>

      </main>
      <Footer />
    </div>
  )
}
