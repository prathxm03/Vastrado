import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { authApi, cartApi, ordersApi, productsApi, usersApi, wishlistApi, type AuthResponse } from './api'
import { Product, User, Order, Role } from './types'

export interface CartItem extends Product {
    quantity: number
    selectedSize: string
    selectedColor: string
}

type ShippingAddress = {
    street: string
    city: string
    state: string
    pincode: string
}

type CreateOrderResponse = {
    id: string
    status: string
    createdAt: string
}

type ProductFilters = Record<string, string | number>

interface StoreState {
    // Auth
    authLoading: boolean
    authError: string | null
    login: (email: string, password: string, role?: Role) => Promise<boolean>
    signup: (name: string, email: string, password: string) => Promise<boolean>
    logout: () => void
    updateProfile: (data: Partial<User>) => Promise<void>

    // Cart
    cart: CartItem[]
    cartLoading: boolean
    cartError: string | null
    loadCart: () => Promise<void>
    addToCart: (product: Product, size: string, color: string, quantity?: number) => Promise<void>
    removeFromCart: (productId: string, size?: string, color?: string) => Promise<void>
    updateQuantity: (productId: string, quantity: number, size?: string, color?: string) => Promise<void>
    clearCart: () => Promise<void>
    getCartTotal: () => number
    getCartCount: () => number

    // User
    user: User | null
    isAuthenticated: boolean

    // Wishlist
    wishlist: Product[]
    loadWishlist: () => Promise<void>
    toggleWishlist: (productId: string) => Promise<void>
    isInWishlist: (productId: string) => boolean

    // Products & Orders (admin)
    products: Product[]
    productsLoading: boolean
    productsError: string | null
    loadProducts: (filters?: ProductFilters) => Promise<void>
    addProduct: (p: Product) => Promise<void>
    updateProduct: (id: string, updates: Partial<Product>) => Promise<void>
    updateProductPrice: (id: string, price: number) => Promise<void>
    removeProduct: (id: string) => Promise<void>

    orders: Order[]
    ordersLoading: boolean
    ordersError: string | null
    loadOrders: () => Promise<void>
    placeOrder: (
        shippingAddress: ShippingAddress,
        paymentMethod?: string
    ) => Promise<CreateOrderResponse | null>
    updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>

    // Users (admin management)
    users: User[]
    usersLoading: boolean
    usersError: string | null
    loadUsers: () => Promise<void>
    updateUserRole: (id: string, role: Role) => Promise<void>
    removeUser: (id: string) => Promise<void>
}

const matchesCartItem = (
    item: CartItem,
    targetId: string,
    size?: string,
    color?: string
) => {
    const idMatch = item.id === targetId || (item as any).cartItemId === targetId || (item as any).productId === targetId
    if (!idMatch) return false
    if (size !== undefined && item.selectedSize !== size) return false
    if (color !== undefined && item.selectedColor !== color) return false
    return true
}


const TOKEN_STORAGE_KEY = 'vastra_token'

function getStoredToken() {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
}

function setStoredToken(token: string) {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
}

function clearStoredToken() {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
}

function normalizeUser(user: AuthResponse['user']): User {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone ?? undefined,
        avatar: user.avatar ?? undefined,
        role: user.role,
        address: user.address
            ? {
                street: user.address.street,
                city: user.address.city,
                state: user.address.state,
                pincode: user.address.pincode,
            }
            : undefined,
    }
}

function getErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : 'Request failed'
}

function buildOptimisticCart(cart: CartItem[], product: Product, size: string, color: string, quantity: number) {
    const existingIndex = cart.findIndex((item) => matchesCartItem(item, product.id, size, color))

    if (existingIndex >= 0) {
        return cart.map((item, index) =>
            index === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
        )
    }

    return [
        ...cart,
        {
            ...product,
            quantity,
            selectedSize: size,
            selectedColor: color,
        },
    ]
}

const storeStorage = createJSONStorage(() => localStorage)

export const useStore = create<StoreState>()(
    persist(
        (set, get) => ({
            // Auth
            authLoading: false,
            authError: null,
            login: async (email, password, _role) => {
                set({ authLoading: true, authError: null })

                try {
                    const response = await authApi.login(email, password)
                    setStoredToken(response.token)
                    set({
                        user: normalizeUser(response.user),
                        isAuthenticated: true,
                        authLoading: false,
                        authError: null,
                    })

                    await Promise.all([get().loadCart(), get().loadOrders(), get().loadWishlist()])
                    return true
                } catch (error) {
                    clearStoredToken()
                    set({
                        user: null,
                        isAuthenticated: false,
                        authLoading: false,
                        authError: getErrorMessage(error),
                        cart: [],
                        orders: [],
                        wishlist: [],
                        cartLoading: false,
                        ordersLoading: false,
                    })
                    return false
                }
            },
            signup: async (name, email, password) => {
                set({ authLoading: true, authError: null })

                try {
                    const response = await authApi.signup(name, email, password)
                    setStoredToken(response.token)
                    set({
                        user: normalizeUser(response.user),
                        isAuthenticated: true,
                        authLoading: false,
                        authError: null,
                    })

                    await Promise.all([get().loadCart(), get().loadOrders(), get().loadWishlist()])
                    return true
                } catch (error) {
                    clearStoredToken()
                    set({
                        user: null,
                        isAuthenticated: false,
                        authLoading: false,
                        authError: getErrorMessage(error),
                        cart: [],
                        orders: [],
                        wishlist: [],
                        cartLoading: false,
                        ordersLoading: false,
                    })
                    return false
                }
            },
            logout: () => {
                clearStoredToken()
                set({
                    user: null,
                    isAuthenticated: false,
                    authLoading: false,
                    authError: null,
                    cart: [],
                    orders: [],
                    wishlist: [],
                    cartError: null,
                    ordersError: null,
                })
            },
            updateProfile: async (data) => {
                set({ authLoading: true, authError: null })

                try {
                    const updatedUser = await usersApi.updateProfile(data)
                    set({
                        user: normalizeUser(updatedUser),
                        authLoading: false,
                        authError: null,
                    })
                } catch (error) {
                    if (!getStoredToken()) {
                        clearStoredToken()
                        set({
                            user: null,
                            isAuthenticated: false,
                        })
                    }

                    set({
                        authLoading: false,
                        authError: getErrorMessage(error),
                    })
                }
            },

            // Cart
            cart: [],
            cartLoading: false,
            cartError: null,
            loadCart: async () => {
                set({ cartLoading: true, cartError: null })

                try {
                    const response = await cartApi.getCart()
                    set({
                        cart: response as CartItem[],
                        cartLoading: false,
                        cartError: null,
                    })
                } catch (error) {
                    if (!getStoredToken()) {
                        set({
                            user: null,
                            isAuthenticated: false,
                        })
                    }

                    set({
                        cart: [],
                        cartLoading: false,
                        cartError: getErrorMessage(error),
                    })
                }
            },
            addToCart: async (product, size, color, quantity = 1) => {
                const normalizedQuantity = Math.max(1, Math.floor(quantity))
                const previousCart = get().cart
                const optimisticCart = buildOptimisticCart(previousCart, product, size, color, normalizedQuantity)

                set({ cart: optimisticCart, cartError: null })

                try {
                    const response = await cartApi.addItem(product.id, normalizedQuantity, size, color)
                    set((state) => ({
                        cart: state.cart.map((item) =>
                            matchesCartItem(item, product.id, size, color) ? ({ ...response } as CartItem) : item
                        ),
                        cartError: null,
                    }))
                } catch (error) {
                    if (!getStoredToken()) {
                        set({
                            user: null,
                            isAuthenticated: false,
                        })
                    }

                    set({
                        cart: previousCart,
                        cartError: getErrorMessage(error),
                    })
                }
            },
            removeFromCart: async (productId, size, color) => {
                const previousCart = get().cart
                const nextCart = previousCart.filter((item) => !matchesCartItem(item, productId, size, color))

                set({ cart: nextCart, cartError: null })

                try {
                    await cartApi.removeItem(productId)
                } catch (error) {
                    if (!getStoredToken()) {
                        set({
                            user: null,
                            isAuthenticated: false,
                        })
                    }

                    set({
                        cart: previousCart,
                        cartError: getErrorMessage(error),
                    })
                }
            },
            updateQuantity: async (productId, quantity, size, color) => {
                if (quantity < 1) return

                const previousCart = get().cart
                const nextCart = previousCart.map((item) =>
                    matchesCartItem(item, productId, size, color) ? { ...item, quantity } : item
                )

                set({ cart: nextCart, cartError: null })

                try {
                    await cartApi.updateItem(productId, quantity)
                } catch (error) {
                    if (!getStoredToken()) {
                        set({
                            user: null,
                            isAuthenticated: false,
                        })
                    }

                    set({
                        cart: previousCart,
                        cartError: getErrorMessage(error),
                    })
                }
            },
            clearCart: async () => {
                const previousCart = get().cart
                set({ cart: [], cartError: null })

                try {
                    await cartApi.clearCart()
                } catch (error) {
                    if (!getStoredToken()) {
                        set({
                            user: null,
                            isAuthenticated: false,
                        })
                    }

                    set({
                        cart: previousCart,
                        cartError: getErrorMessage(error),
                    })
                }
            },
            getCartTotal: () => {
                const { cart } = get()
                return cart.reduce((total, item) => total + item.price * item.quantity, 0)
            },
            getCartCount: () => {
                const { cart } = get()
                return cart.reduce((count, item) => count + item.quantity, 0)
            },

            // User
            user: null,
            isAuthenticated: false,

            // Wishlist
            wishlist: [],
            loadWishlist: async () => {
                if (!getStoredToken()) return
                try {
                    const response = await wishlistApi.getWishlist()
                    set({ wishlist: response })
                } catch (error) {
                    console.error('Failed to load wishlist:', error)
                }
            },
            toggleWishlist: async (productId) => {
                const previousWishlist = get().wishlist
                const isIn = previousWishlist.some((p) => p.id === productId)
                let nextWishlist: Product[]

                if (isIn) {
                    nextWishlist = previousWishlist.filter((p) => p.id !== productId)
                } else {
                    const product = get().products.find((p) => p.id === productId)
                    if (!product) return
                    nextWishlist = [...previousWishlist, product]
                }

                set({ wishlist: nextWishlist })

                try {
                    if (isIn) {
                        await wishlistApi.removeFromWishlist(productId)
                    } else {
                        await wishlistApi.addToWishlist(productId)
                    }
                } catch (error) {
                    set({ wishlist: previousWishlist })
                    console.error('Failed to toggle wishlist:', error)
                }
            },
            isInWishlist: (productId) => {
                return get().wishlist.some((p) => p.id === productId)
            },

            // Products & Orders
            products: [],
            productsLoading: false,
            productsError: null,
            loadProducts: async (filters) => {
                set({ productsLoading: true, productsError: null })

                try {
                    const response = await productsApi.list(filters)
                    set({
                        products: response,
                        productsLoading: false,
                        productsError: null,
                    })
                } catch (error) {
                    set({
                        productsLoading: false,
                        productsError: getErrorMessage(error),
                    })
                }
            },
            addProduct: async (p) => {
                try {
                    const { id, ...payload } = p
                    const created = await productsApi.create(payload)
                    set((state) => ({ products: [...state.products, created] }))
                } catch (error) {
                    console.error('Failed to add product:', error)
                    throw error
                }
            },
            updateProduct: async (id, updates) => {
                try {
                    const updated = await productsApi.update(id, updates)
                    set((state) => ({
                        products: state.products.map((p) => (p.id === id ? updated : p)),
                    }))
                } catch (error) {
                    console.error('Failed to update product:', error)
                    throw error
                }
            },
            updateProductPrice: async (id, price) => {
                try {
                    const updated = await productsApi.update(id, { price })
                    set((state) => ({
                        products: state.products.map((p) => (p.id === id ? updated : p)),
                    }))
                } catch (error) {
                    console.error('Failed to update product price:', error)
                    throw error
                }
            },
            removeProduct: async (id) => {
                try {
                    await productsApi.delete(id)
                    set((state) => ({ products: state.products.filter((p) => p.id !== id) }))
                } catch (error) {
                    console.error('Failed to remove product:', error)
                    throw error
                }
            },

            orders: [],
            ordersLoading: false,
            ordersError: null,
            loadOrders: async () => {
                set({ ordersLoading: true, ordersError: null })

                try {
                    const user = get().user
                    const isAdmin = user && (user.role === 'admin' || user.role === 'shopkeeper')
                    const response = isAdmin
                        ? await ordersApi.listAllOrders()
                        : await ordersApi.getMyOrders()
                    set({
                        orders: response as Order[],
                        ordersLoading: false,
                        ordersError: null,
                    })
                } catch (error) {
                    if (!getStoredToken()) {
                        set({
                            user: null,
                            isAuthenticated: false,
                        })
                    }

                    set({
                        orders: [],
                        ordersLoading: false,
                        ordersError: getErrorMessage(error),
                    })
                }
            },
            placeOrder: async (shippingAddress, paymentMethod) => {
                const { cart } = get()

                if (cart.length === 0) {
                    set({ ordersError: 'Cart is empty' })
                    return null
                }

                set({ ordersLoading: true, ordersError: null })

                try {
                    const response = await ordersApi.createOrder(
                        cart.map((item) => ({
                            productId: item.id,
                            quantity: item.quantity,
                            price: item.price,
                        })),
                        shippingAddress,
                        paymentMethod
                    )

                    // NOTE: Do NOT clear cart here.
                    // Cart clearing must happen ONLY after payment is verified (COD or Razorpay).
                    set({ ordersLoading: false, ordersError: null })
                    return response
                } catch (error) {
                    set({
                        ordersLoading: false,
                        ordersError: getErrorMessage(error),
                    })
                    return null
                }
            },
            updateOrderStatus: async (orderId, status) => {
                try {
                    const updated = await ordersApi.updateOrderStatus(orderId, status)
                    set((state) => ({
                        orders: state.orders.map((o) => (o.id === orderId ? updated : o)),
                    }))
                } catch (error) {
                    console.error('Failed to update order status:', error)
                    throw error
                }
            },

            // Users (admin management)
            users: [],
            usersLoading: false,
            usersError: null,
            loadUsers: async () => {
                set({ usersLoading: true, usersError: null })

                try {
                    const response = await usersApi.listAll()
                    set({
                        users: response.map(normalizeUser),
                        usersLoading: false,
                        usersError: null,
                    })
                } catch (error) {
                    set({
                        usersLoading: false,
                        usersError: getErrorMessage(error),
                    })
                }
            },
            updateUserRole: async (id, role) => {
                const previousUsers = get().users
                set({
                    users: previousUsers.map((u) => (u.id === id ? { ...u, role } : u)),
                })

                try {
                    await usersApi.updateRole(id, role as 'customer' | 'admin' | 'shopkeeper')
                } catch (error) {
                    set({ users: previousUsers, usersError: getErrorMessage(error) })
                    console.error('Failed to update user role:', error)
                    throw error
                }
            },
            removeUser: async (id) => {
                try {
                    await usersApi.deleteUser(id)
                    set((state) => ({ users: state.users.filter((u) => u.id !== id) }))
                } catch (error) {
                    console.error('Failed to remove user:', error)
                    throw error
                }
            },
        }),
        {
            name: 'vastra-store',
            version: 2,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                wishlist: state.wishlist,
            }),
            migrate: (persistedState) => {
                const persisted = persistedState as { wishlist?: any[] } | undefined
                if (persisted && Array.isArray(persisted.wishlist)) {
                    const allObjects = persisted.wishlist.every(
                        (item) => item && typeof item === 'object' && 'id' in item
                    )
                    if (allObjects) {
                        return { wishlist: persisted.wishlist }
                    }
                }
                return { wishlist: [] }
            },
        }
    )
)

let bootstrapStarted = false

async function bootstrapStore() {
    if (bootstrapStarted || typeof window === 'undefined') return
    bootstrapStarted = true

    const state = useStore.getState()
    void state.loadProducts()

    const token = getStoredToken()
    if (!token) {
        useStore.setState({
            user: null,
            isAuthenticated: false,
            authLoading: false,
            authError: null,
            cart: [],
            orders: [],
            wishlist: [],
            cartLoading: false,
            cartError: null,
            ordersLoading: false,
            ordersError: null,
        })
        return
    }

    useStore.setState({ authLoading: true, authError: null })

    try {
        const response = await authApi.me()
        useStore.setState({
            user: normalizeUser(response),
            isAuthenticated: true,
            authLoading: false,
            authError: null,
        })

        await Promise.all([state.loadCart(), state.loadOrders(), state.loadWishlist()])
    } catch {
        clearStoredToken()
        useStore.setState({
            user: null,
            isAuthenticated: false,
            authLoading: false,
            authError: null,
            cart: [],
            orders: [],
            wishlist: [],
            cartLoading: false,
            cartError: null,
            ordersLoading: false,
            ordersError: null,
        })
    }
}

if (typeof window !== 'undefined') {
    void bootstrapStore()
}
