export type Role = 'customer' | 'admin' | 'shopkeeper'

export interface Product {
  id: string
  name: string
  price: number
  originalPrice?: number
  image: string
  category: string
  state: string
  region: string
  description: string
  fabric: string
  colors: string[]
  sizes: string[]
  rating: number
  reviews: number
  inStock: boolean
  season?: string
  isFeatured?: boolean
  sellerId?: string
  sellerName?: string
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  address?: {
    street: string
    city: string
    state: string
    pincode: string
  }
  avatar?: string
  role?: Role
}

export interface Order {
  id: string
  items: Array<{ productId: string; quantity: number; price: number }>
  total: number
  subtotal: number
  shipping: number
  tax: number
  customerId: string
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: string
  paymentMethod?: string
  shippingAddress?: {
    street: string
    city: string
    state: string
    pincode: string
  }
}
