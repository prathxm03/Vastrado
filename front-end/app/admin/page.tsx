"use client"

import React, { useState } from 'react'
import { useStore } from '@/lib/store'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'

export default function AdminPage() {
  const { user, products, addProduct, updateProductPrice, updateProduct, removeProduct, orders, updateOrderStatus, users, getUsers, updateUserRole, removeUser } = useStore()
  const [newName, setNewName] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [tab, setTab] = useState<'overview'|'products'|'orders'|'users'>('overview')
  const [error, setError] = useState('')

  const isAdmin = user && (user.role === 'admin' || user.role === 'shopkeeper')

  const handleAdd = async () => {
    if (!user) return
    setError('')
    const id = String(Date.now())
    const p = {
      id,
      name: newName || 'New Product',
      price: Number(newPrice) || 999,
      image: '/products/default.png',
      category: 'sarees',
      state: 'Unknown',
      region: 'north',
      description: '',
      fabric: 'Cotton',
      colors: ['Red'],
      sizes: ['Free Size'],
      rating: 0,
      reviews: 0,
      inStock: true,
      sellerId: user.id,
      sellerName: user.name,
    }
    try {
      await addProduct(p)
      setNewName('')
      setNewPrice('')
    } catch (err: any) {
      setError(err?.message || 'Failed to add product')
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
          <Button variant={tab==='overview' ? 'default' : 'ghost'} onClick={() => setTab('overview')}>Overview</Button>
          <Button variant={tab==='products' ? 'default' : 'ghost'} onClick={() => setTab('products')}>Products</Button>
          <Button variant={tab==='orders' ? 'default' : 'ghost'} onClick={() => setTab('orders')}>Orders</Button>
          <Button variant={tab==='users' ? 'default' : 'ghost'} onClick={() => setTab('users')}>Users</Button>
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
              <div className="text-2xl font-semibold">{getUsers().length}</div>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div>
            <div className="mb-4 grid md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="price">Price (INR)</Label>
                <Input id="price" type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
              </div>
              <div className="flex items-end">
                <Button onClick={handleAdd}>Add Product</Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {products.map((p) => (
                <div key={p.id} className="p-4 bg-white rounded-md shadow-sm">
                  <div className="font-medium">{p.name}</div>
                  <div className="text-sm text-muted-foreground">Seller: {p.sellerName || '—'}</div>
                  <div className="text-sm text-muted-foreground">₹{p.price}</div>
                  <div className="mt-3 flex gap-2">
                    <Button onClick={async () => {
                      const next = prompt('New price', String(p.price))
                      if (next) {
                        setError('')
                        try {
                          await updateProductPrice(p.id, Number(next))
                        } catch (err: any) {
                          setError(err?.message || 'Failed to update price')
                        }
                      }
                    }}>Edit Price</Button>
                    <Button onClick={async () => {
                      const newName = prompt('New name', p.name)
                      if (newName) {
                        setError('')
                        try {
                          await updateProduct(p.id, { name: newName })
                        } catch (err: any) {
                          setError(err?.message || 'Failed to update name')
                        }
                      }
                    }}>Edit</Button>
                    <Button variant="destructive" onClick={async () => {
                      if (confirm('Delete product?')) {
                        setError('')
                        try {
                          await removeProduct(p.id)
                        } catch (err: any) {
                          setError(err?.message || 'Failed to delete product')
                        }
                      }
                    }}>Delete</Button>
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
            {getUsers().length === 0 ? (
              <p className="text-sm text-muted-foreground">No users yet.</p>
            ) : (
              getUsers().map((u) => (
                <div key={u.id} className="p-3 bg-white rounded-md flex justify-between items-center">
                  <div>
                    <div className="font-medium">{u.name} <span className="text-xs text-muted-foreground">({u.email})</span></div>
                    <div className="text-sm text-muted-foreground">ID: {u.id} • Role: {u.role || 'customer'}</div>
                  </div>
                  <div className="flex gap-2">
                    <select value={u.role || 'customer'} onChange={(e) => updateUserRole(u.id, e.target.value as any)} className="rounded-md border px-2 py-1">
                      <option value="customer">customer</option>
                      <option value="shopkeeper">shopkeeper</option>
                      <option value="admin">admin</option>
                    </select>
                    <Button variant="destructive" onClick={() => { if (confirm('Remove user?')) removeUser(u.id) }}>Remove</Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
