export interface AuthResponse {
    user: {
        id: string;
        name: string;
        email: string;
        phone: string | null;
        avatar: string | null;
        role: "customer" | "admin" | "shopkeeper";
        address: {
            street: string;
            city: string;
            state: string;
            pincode: string;
        } | null;
    };
    token: string;
}

export interface Product {
    id: string;
    name: string;
    price: number;
    originalPrice?: number;
    image: string;
    category: string;
    state: string;
    region: string;
    description: string;
    fabric: string;
    colors: string[];
    sizes: string[];
    rating: number;
    reviews: number;
    inStock: boolean;
    season?: string;
    isFeatured?: boolean;
    sellerId?: string;
    sellerName?: string;
}

export interface CartItem extends Product {
    quantity: number;
    selectedSize: string;
    selectedColor: string;
}

export interface Order {
    id: string;
    items: { productId: string; quantity: number; price: number }[];
    total: number;
    subtotal: number;
    shipping: number;
    tax: number;
    customerId: string;
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    createdAt: string;
}

interface ShippingAddress {
    street: string;
    city: string;
    state: string;
    pincode: string;
}

interface UpdateProfileData {
    name?: string;
    phone?: string;
    address?: ShippingAddress;
}

interface CreateOrderItem {
    productId: string;
    quantity: number;
    price: number;
}

interface CreateOrderResponse {
    id: string;
    status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
    createdAt: string;
}

const API_BASE_URL = "http://localhost:8000";
const TOKEN_STORAGE_KEY = "vastra_token";

function getStoredToken(): string | null {
    if (typeof window === "undefined") {
        return null;
    }

    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

function clearStoredToken(): void {
    if (typeof window === "undefined") {
        return;
    }

    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

async function readResponseError(response: Response): Promise<string> {
    try {
        const body = await response.clone().json();
        if (typeof body?.detail === "string") {
            return body.detail;
        }
        if (Array.isArray(body?.detail) && body.detail.length > 0) {
            return String(body.detail[0]?.msg ?? body.detail[0] ?? response.statusText);
        }
    } catch {
        try {
            const text = await response.clone().text();
            if (text) {
                return text;
            }
        } catch {
            // Ignore fallback read failures and use the status text below.
        }
    }

    return response.statusText || "Request failed";
}

export async function apiFetch(path: string, options: RequestInit = {}): Promise<unknown> {
    const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
    const token = getStoredToken();

    const headers = new Headers(options.headers ?? {});
    headers.set("Content-Type", "application/json");

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const response = await fetch(url, {
        ...options,
        headers,
    });

    if (response.status === 401) {
        clearStoredToken();
    }

    if (!response.ok) {
        throw new Error(await readResponseError(response));
    }

    if (response.status === 204) {
        return undefined;
    }

    return response.json();
}

function buildQueryString(filters?: Record<string, string | number>): string {
    if (!filters) {
        return "";
    }

    const searchParams = new URLSearchParams();

    for (const [key, value] of Object.entries(filters)) {
        searchParams.set(key, String(value));
    }

    const queryString = searchParams.toString();
    return queryString ? `?${queryString}` : "";
}

export const authApi = {
    async signup(name: string, email: string, password: string): Promise<AuthResponse> {
        const response = await apiFetch("/auth/signup", {
            method: "POST",
            body: JSON.stringify({ name, email, password }),
        });

        return response as AuthResponse;
    },

    async login(email: string, password: string): Promise<AuthResponse> {
        const response = await apiFetch("/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });

        return response as AuthResponse;
    },

    async me(): Promise<AuthResponse["user"]> {
        const response = await apiFetch("/auth/me", {
            method: "GET",
        });

        return response as AuthResponse["user"];
    },
};

export const productsApi = {
    async list(filters?: Record<string, string | number>): Promise<Product[]> {
        const response = await apiFetch(`/products${buildQueryString(filters)}`, {
            method: "GET",
        });

        return response as Product[];
    },

    async get(id: string): Promise<Product> {
        const response = await apiFetch(`/products/${encodeURIComponent(id)}`, {
            method: "GET",
        });

        return response as Product;
    },

    async create(product: Omit<Product, 'id'>): Promise<Product> {
        const response = await apiFetch("/products", {
            method: "POST",
            body: JSON.stringify(product),
        });

        return response as Product;
    },

    async update(id: string, updates: Partial<Product>): Promise<Product> {
        const response = await apiFetch(`/products/${encodeURIComponent(id)}`, {
            method: "PATCH",
            body: JSON.stringify(updates),
        });

        return response as Product;
    },

    async delete(id: string): Promise<void> {
        await apiFetch(`/products/${encodeURIComponent(id)}`, {
            method: "DELETE",
        });
    },
};

export const cartApi = {
    async getCart(): Promise<CartItem[]> {
        const response = await apiFetch("/cart", {
            method: "GET",
        });

        return response as CartItem[];
    },

    async addItem(
        productId: string,
        quantity: number,
        selectedSize: string,
        selectedColor: string,
    ): Promise<CartItem> {
        const response = await apiFetch("/cart/items", {
            method: "POST",
            body: JSON.stringify({ productId, quantity, selectedSize, selectedColor }),
        });

        return response as CartItem;
    },

    async updateItem(itemId: string, quantity: number): Promise<CartItem> {
        const response = await apiFetch(`/cart/items/${encodeURIComponent(itemId)}`, {
            method: "PATCH",
            body: JSON.stringify({ quantity }),
        });

        return response as CartItem;
    },

    async removeItem(itemId: string): Promise<void> {
        await apiFetch(`/cart/items/${encodeURIComponent(itemId)}`, {
            method: "DELETE",
        });
    },

    async clearCart(): Promise<void> {
        await apiFetch("/cart", {
            method: "DELETE",
        });
    },
};

export const wishlistApi = {
    async getWishlist(): Promise<Product[]> {
        const response = await apiFetch("/wishlist", {
            method: "GET",
        });

        return response as Product[];
    },

    async addToWishlist(productId: string): Promise<void> {
        await apiFetch(`/wishlist/${encodeURIComponent(productId)}`, {
            method: "POST",
        });
    },

    async removeFromWishlist(productId: string): Promise<void> {
        await apiFetch(`/wishlist/${encodeURIComponent(productId)}`, {
            method: "DELETE",
        });
    },
};

export const ordersApi = {
    async createOrder(
        items: CreateOrderItem[],
        shippingAddress: ShippingAddress,
        paymentMethod?: string,
    ): Promise<CreateOrderResponse> {
        const response = await apiFetch("/orders", {
            method: "POST",
            body: JSON.stringify({
                items,
                shippingAddress,
                ...(paymentMethod ? { paymentMethod } : {}),
            }),
        });

        return response as CreateOrderResponse;
    },

    async getMyOrders(): Promise<Order[]> {
        const response = await apiFetch("/orders/my", {
            method: "GET",
        });

        return response as Order[];
    },

    async getOrder(orderId: string): Promise<Order> {
        const response = await apiFetch(`/orders/${encodeURIComponent(orderId)}`, {
            method: "GET",
        });

        return response as Order;
    },

    async listAllOrders(): Promise<Order[]> {
        const response = await apiFetch("/orders", {
            method: "GET",
        });

        return response as Order[];
    },

    async updateOrderStatus(orderId: string, status: string): Promise<Order> {
        const response = await apiFetch(`/orders/${encodeURIComponent(orderId)}/status`, {
            method: "PATCH",
            body: JSON.stringify({ status }),
        });

        return response as Order;
    },
};

export const usersApi = {
    async updateProfile(data: UpdateProfileData): Promise<AuthResponse["user"]> {
        const response = await apiFetch("/users/me", {
            method: "PATCH",
            body: JSON.stringify(data),
        });

        return response as AuthResponse["user"];
    },

    async listAll(): Promise<AuthResponse["user"][]> {
        const response = await apiFetch("/users", {
            method: "GET",
        });

        return response as AuthResponse["user"][];
    },

    async updateRole(userId: string, role: "customer" | "admin" | "shopkeeper"): Promise<AuthResponse["user"]> {
        const response = await apiFetch(`/users/${encodeURIComponent(userId)}/role`, {
            method: "PATCH",
            body: JSON.stringify({ role }),
        });

        return response as AuthResponse["user"];
    },

    async deleteUser(userId: string): Promise<void> {
        await apiFetch(`/users/${encodeURIComponent(userId)}`, {
            method: "DELETE",
        });
    },
};

export const newsletterApi = {
    async subscribe(email: string): Promise<{ id: string; email: string; message: string }> {
        const response = await apiFetch("/newsletter/subscribe", {
            method: "POST",
            body: JSON.stringify({ email }),
        });

        return response as { id: string; email: string; message: string };
    },
};

export interface RazorpayOrderResponse {
    razorpayOrderId: string;
    amount: number;
    currency: string;
    keyId: string;
    isMock?: boolean;
}


export interface VerifyPaymentData {
    orderId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
}

export const paymentsApi = {
    async createRazorpayOrder(orderId: string): Promise<RazorpayOrderResponse> {
        const response = await apiFetch("/payments/razorpay/create-order", {
            method: "POST",
            body: JSON.stringify({ orderId }),
        });

        return response as RazorpayOrderResponse;
    },

    async verifyRazorpayPayment(data: VerifyPaymentData): Promise<Order> {
        const response = await apiFetch("/payments/razorpay/verify", {
            method: "POST",
            body: JSON.stringify(data),
        });

        return response as Order;
    },
};

export const uploadsApi = {
    async uploadProductImage(file: File): Promise<{ url: string }> {
        const formData = new FormData();
        formData.append("file", file);

        const url = `${API_BASE_URL}/uploads/product-image`;
        const token = getStoredToken();

        const headers = new Headers();
        if (token) {
            headers.set("Authorization", `Bearer ${token}`);
        }

        const response = await fetch(url, {
            method: "POST",
            headers,
            body: formData,
        });

        if (response.status === 401) {
            clearStoredToken();
        }

        if (!response.ok) {
            throw new Error(await readResponseError(response));
        }

        return response.json();
    },
};



