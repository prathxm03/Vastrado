"use client"

import React, { useState } from 'react'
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

        {tab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="p-4 bg-card rounded-md">
              <div className="text-muted-foreground text-sm">Total Products</div>
              <div className="text-2xl font-semibold">{products.length}</div>
            </div>
            <div className="p-4 bg-card rounded-md">
              <div className="text-muted-foreground text-sm">Total Orders</div>
              <div className="text-2xl font-semibold">{orders.length}</div>
            </div>
            <div className="p-4 bg-card rounded-md">
              <div className="text-muted-foreground text-sm">Total Users</div>
              <div className="text-2xl font-semibold">{users.length}</div>
            </div>
          </div>
        )}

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
                className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

      </main>
      <Footer />
    </div>
  )
}
