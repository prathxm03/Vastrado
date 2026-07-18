import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { authApi, cartApi, ordersApi, productsApi, usersApi, type AuthResponse } from './api'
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
    wishlist: string[]
    toggleWishlist: (productId: string) => void
    isInWishlist: (productId: string) => boolean

    // Products & Orders (admin)
    products: Product[]
    productsLoading: boolean
    productsError: string | null
    loadProducts: (filters?: ProductFilters) => Promise<void>
    addProduct: (p: Product) => void
    updateProduct: (id: string, updates: Partial<Product>) => void
    updateProductPrice: (id: string, price: number) => void
    removeProduct: (id: string) => void

    orders: Order[]
    ordersLoading: boolean
    ordersError: string | null
    loadOrders: () => Promise<void>
    placeOrder: (
        shippingAddress: ShippingAddress,
        paymentMethod?: string
    ) => Promise<CreateOrderResponse | null>
    addOrder: (order: Order) => void
    updateOrderStatus: (orderId: string, status: Order['status']) => void

    // Temporary users storage until DB connected
    users: User[]
    addUser: (u: User) => void
    getUsers: () => User[]
    updateUserRole: (id: string, role: Role) => void
    removeUser: (id: string) => void
}

const matchesCartItem = (
    item: CartItem,
    productId: string,
    size?: string,
    color?: string
) => {
    if (item.id !== productId) return false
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

                    await Promise.all([get().loadCart(), get().loadOrders()])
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

                    await Promise.all([get().loadCart(), get().loadOrders()])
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
            toggleWishlist: (productId) => {
                set((state) => ({
                    wishlist: state.wishlist.includes(productId)
                        ? state.wishlist.filter((id) => id !== productId)
                        : [...state.wishlist, productId],
                }))
            },
            isInWishlist: (productId) => {
                return get().wishlist.includes(productId)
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
            addProduct: (p) => {
                set((state) => ({ products: [...state.products, p] }))
            },
            updateProduct: (id, updates) => {
                set((state) => ({ products: state.products.map((p) => p.id === id ? { ...p, ...updates } : p) }))
            },
            updateProductPrice: (id, price) => {
                set((state) => ({ products: state.products.map((p) => p.id === id ? { ...p, price } : p) }))
            },
            removeProduct: (id) => {
                set((state) => ({ products: state.products.filter((p) => p.id !== id) }))
            },

            orders: [],
            ordersLoading: false,
            ordersError: null,
            loadOrders: async () => {
                set({ ordersLoading: true, ordersError: null })

                try {
                    const response = await ordersApi.getMyOrders()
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

                    await get().loadOrders()
                    await get().clearCart()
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
            addOrder: (order) => {
                set((state) => ({ orders: [order, ...state.orders] }))
            },
            updateOrderStatus: (orderId, status) => {
                set((state) => ({ orders: state.orders.map((o) => o.id === orderId ? { ...o, status } : o) }))
            },

            // Temporary users storage until DB connected
            users: [],
            addUser: (u: User) => {
                set((state) => {
                    const exists = state.users.find((x) => x.email === u.email)
                    if (exists) return { users: state.users }
                    return { users: [...state.users, u] }
                })
            },
            getUsers: () => get().users,
            updateUserRole: (id, role) => {
                set((state) => ({ users: state.users.map(u => u.id === id ? { ...u, role } : u) }))
            },
            removeUser: (id) => {
                set((state) => ({ users: state.users.filter(u => u.id !== id) }))
            },
        }),
        {
            name: 'vastra-store',
            version: 2,
            storage: createJSONStorage(() => localStorage),
            partialize: (state) => ({
                wishlist: state.wishlist,
            }),
            migrate: (persistedState) => ({
                wishlist:
                    persistedState && typeof persistedState === 'object' && 'wishlist' in persistedState && Array.isArray((persistedState as { wishlist?: unknown }).wishlist)
                        ? (persistedState as { wishlist: string[] }).wishlist
                        : [],
            }),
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

        await Promise.all([state.loadCart(), state.loadOrders()])
    } catch {
        clearStoredToken()
        useStore.setState({
            user: null,
            isAuthenticated: false,
            authLoading: false,
            authError: null,
            cart: [],
            orders: [],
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
