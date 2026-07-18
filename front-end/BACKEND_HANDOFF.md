# Backend Handoff Guide

This document is the backend integration reference for the Vastra frontend. It summarizes the current frontend architecture, data shapes, routes, and the API contracts the backend should provide so the app can move from local state to a real database-backed system.

## Project Overview

Vastra is a Next.js 14 app for Indian ethnic wear shopping. The current frontend includes:

- Homepage and category discovery
- Product listing and product detail pages
- Cart and checkout flow
- Login, signup, profile, orders, wishlist
- Admin dashboard for products, orders, and users
- Track order flow

## Tech Stack

- Next.js 14 App Router
- React 18
- TypeScript
- Tailwind CSS
- shadcn/ui style components
- Zustand for shared client state

## Current Frontend State

The frontend currently uses a Zustand store in [lib/store.ts](lib/store.ts) for:

- Cart
- Auth state
- Wishlist
- Products
- Orders
- Temporary users

This store is persisted in browser storage under `vastra-store`. It should be treated as the current client-side source of truth until the backend replaces it.

## Important Current Behavior

- Login and signup are mock implementations that accept any non-empty credentials.
- Checkout creates an order in local store state, then clears the cart.
- Orders page shows orders from the local store.
- Admin actions update products, orders, and users in local store state.
- Track order is currently a mock UI and does not query a backend.

## Routes

### Public
- `/` Home
- `/shop` Product catalog
- `/product/[id]` Product details
- `/collections/[season]` Seasonal collection pages
- `/about`
- `/help`
- `/image-gallery`
- `/track-order`

### Auth and account
- `/login`
- `/signup`
- `/profile`
- `/wishlist`
- `/orders`

### Commerce
- `/cart`
- `/checkout`

### Admin
- `/admin`

## Data Models

The frontend expects these structures from the backend.

### Product
Defined in [lib/types.ts](lib/types.ts):

```ts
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
```

### User

```ts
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
  role?: 'customer' | 'admin' | 'shopkeeper'
}
```

### Cart Item

Cart items are the product model plus variant info:

```ts
export interface CartItem extends Product {
  quantity: number
  selectedSize: string
  selectedColor: string
}
```

### Order

```ts
export interface Order {
  id: string
  items: Array<{ productId: string; quantity: number; price: number }>
  total: number
  customerId: string
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: string
}
```

## Backend API Expectations

Below is the API surface the frontend is designed to support. Exact route names can change, but the payloads should match these contracts.

### Auth

#### `POST /auth/login`
Request:
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "customer"
}
```
Response:
```json
{
  "user": {
    "id": "123",
    "name": "User",
    "email": "user@example.com",
    "role": "customer"
  },
  "token": "jwt-or-session-token"
}
```

#### `POST /auth/signup`
Request:
```json
{
  "name": "User",
  "email": "user@example.com",
  "password": "password123"
}
```
Response should return the created user and auth session/token.

#### `GET /auth/me`
Returns the current authenticated user.

#### `POST /auth/logout`
Invalidates the session/token if the backend uses server sessions.

### Products

#### `GET /products`
Supports query parameters for filtering and search:

- `category`
- `region`
- `state`
- `season`
- `search`
- `minPrice`
- `maxPrice`
- `sort`

#### `GET /products/:id`
Returns a single product.

#### `POST /products`
Admin or shopkeeper only.

#### `PATCH /products/:id`
Admin or shopkeeper only.

#### `DELETE /products/:id`
Admin or shopkeeper only.

The frontend expects product image values as absolute URLs or accessible asset paths.

### Cart

The current frontend cart is client-managed. If the backend should own it, expose something like:

#### `GET /cart`
#### `POST /cart/items`
#### `PATCH /cart/items/:id`
#### `DELETE /cart/items/:id`
#### `DELETE /cart`

Cart items must preserve:

- `productId`
- `selectedSize`
- `selectedColor`
- `quantity`

Important: the frontend treats variant combinations as separate items.

### Orders

#### `POST /orders`
Creates a new order at checkout.

Request:
```json
{
  "items": [
    { "productId": "1", "quantity": 2, "price": 15999 }
  ],
  "total": 32197,
  "paymentMethod": "upi",
  "shippingAddress": {
    "street": "...",
    "city": "...",
    "state": "...",
    "pincode": "..."
  }
}
```

Response:
```json
{
  "id": "VST12345",
  "status": "pending",
  "createdAt": "2026-07-01T00:00:00.000Z"
}
```

#### `GET /orders/my`
Returns the current user's orders.

#### `GET /orders/:id`
Returns order details.

#### `PATCH /orders/:id/status`
Admin only.

### Users / Profile

#### `GET /users/me`
Returns the current user profile.

#### `PATCH /users/me`
Used by the profile page to save name, phone, and address.

Request:
```json
{
  "name": "New Name",
  "phone": "+91 98765 43210",
  "address": {
    "street": "House no., Street, Area",
    "city": "City",
    "state": "State",
    "pincode": "123456"
  }
}
```

### Wishlist

If wishlist is backend-managed, expose:

- `GET /wishlist`
- `POST /wishlist/:productId`
- `DELETE /wishlist/:productId`

## Frontend Integration Notes

### Product pages

The product detail page expects:

- product lookup by `id`
- `sizes` array to render size buttons
- `colors` array for a default cart color
- `inStock` to disable add-to-cart

### Shop page

The shop page supports:

- category filtering
- region filtering
- state filtering
- price range filtering
- sorting by featured, newest, price, rating
- text search over product name, description, and state

### Orders and checkout

The checkout page currently computes:

- subtotal
- shipping: free over ₹2,999, otherwise ₹199
- tax: 5%
- total = subtotal + shipping + tax

Backend should calculate or validate these values server-side before final order creation.

### Admin dashboard

The admin page currently manages:

- product list
- product price edits
- product edits/removal
- order status updates
- user role changes

Recommended roles:

- `customer`
- `shopkeeper`
- `admin`

## Validation and File Handling

- The app currently uses remote product images.
- Next.js image allowlist is configured in [next.config.mjs](next.config.mjs).
- If the backend serves images from new domains, add them to the Next image config or move to a hosted media layer.

## Recommended Backend Implementation Plan

1. Implement auth with roles and protected routes.
2. Expose product CRUD and list endpoints.
3. Persist cart and wishlist per user.
4. Implement order creation, order history, and status updates.
5. Connect profile updates to a real user table.
6. Replace all mock/local store flows with API calls.

## Notes for the Backend Developer

- The frontend already has the full route structure and UI states.
- The most important backend contract is consistency with the data shapes above.
- If a field is not yet needed, it can stay optional, but `id`, `name`, `price`, `image`, `category`, `state`, `region`, `description`, `colors`, `sizes`, `rating`, `reviews`, and `inStock` should remain stable.
- The frontend can be migrated gradually from local store to API-backed data, so keep endpoints simple and predictable.
