"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { useStore } from '@/lib/store'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { OrderDetailsDialog } from '@/components/order-details-dialog'
import { Order } from '@/lib/types'
import {
  User,
  Mail,
  Phone,
  MapPin,
  Package,
  Heart,
  Settings,
  LogOut,
  Camera,
  Shield,
  CalendarDays,
} from 'lucide-react'
import { isValidIndianPhone, isValidPincode, INDIAN_STATES } from '@/lib/validation'

const indianStates = INDIAN_STATES

export default function ProfilePage() {
  const router = useRouter()
  const { user, isAuthenticated, updateProfile, logout, wishlist, orders } = useStore()
  const userOrders = orders.filter((order) => order.customerId === user?.id)
  const [isSaving, setIsSaving] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Form state
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [street, setStreet] = useState(user?.address?.street || '')
  const [city, setCity] = useState(user?.address?.city || '')
  const [state, setState] = useState(user?.address?.state || '')
  const [pincode, setPincode] = useState(user?.address?.pincode || '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Order Details Modal states
  const [selectedOrder, setSelectedOrder] = useState<Order | undefined>(undefined)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const validateField = (fieldName: string, value: string) => {
    let err = ''
    if (fieldName === 'name') {
      if (!value.trim()) {
        err = 'Full name is required'
      } else if (value.trim().length < 2) {
        err = 'Name must be at least 2 characters'
      }
    } else if (fieldName === 'phone') {
      if (!value.trim()) {
        err = 'Phone number is required'
      } else if (!isValidIndianPhone(value)) {
        err = 'Please enter a valid 10-digit mobile number'
      }
    } else if (fieldName === 'pincode') {
      if (!value.trim()) {
        err = 'PIN code is required'
      } else if (!isValidPincode(value)) {
        err = 'Please enter a valid 6-digit PIN code'
      }
    } else if (['street', 'city', 'state'].includes(fieldName)) {
      if (!value.trim()) {
        err = 'This field is required'
      }
    }
    setErrors((prev) => ({ ...prev, [fieldName]: err }))
    return err
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <User className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="text-2xl font-serif font-bold mb-3">Please Login</h1>
            <p className="text-muted-foreground mb-6">
              You need to login to access your profile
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

  const handleSaveProfile = async () => {
    const nameErr = validateField('name', name)
    const phoneErr = validateField('phone', phone)
    const streetErr = validateField('street', street)
    const cityErr = validateField('city', city)
    const stateErr = validateField('state', state)
    const pincodeErr = validateField('pincode', pincode)

    if (nameErr || phoneErr || streetErr || cityErr || stateErr || pincodeErr) {
      return
    }

    setIsSaving(true)
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000))
    updateProfile({
      name,
      phone,
      address: { street, city, state, pincode },
    })
    setSuccessMessage('Profile updated successfully!')
    setTimeout(() => setSuccessMessage(''), 3000)
    setIsSaving(false)
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center gap-6 mb-8">
            <div className="relative">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user?.avatar} />
                <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                  {user?.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <button className="absolute bottom-0 right-0 p-2 bg-primary text-primary-foreground rounded-full hover:bg-primary/90">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div className="text-center sm:text-left">
              <h1 className="text-2xl font-serif font-bold">{user?.name}</h1>
              <p className="text-muted-foreground">{user?.email}</p>
                <div className="text-sm text-muted-foreground mt-1">
                  <div>Member since {new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</div>
                  <div>ID: <span className="text-foreground font-medium">{user?.id}</span></div>
                  <div>Role: <span className="text-foreground font-medium">{user?.role || 'customer'}</span></div>
                  {user?.address && (
                    <div className="mt-1 text-sm">
                      <div className="font-medium">Address</div>
                      <div className="text-muted-foreground">{user.address.street}, {user.address.city}, {user.address.state} - {user.address.pincode}</div>
                    </div>
                  )}
                  {user?.role && (user.role === 'admin' || user.role === 'shopkeeper') && (
                    <div className="mt-3">
                      <Link href="/admin">
                        <Button>Open Admin Dashboard</Button>
                      </Link>
                    </div>
                  )}
                </div>
            </div>
          </div>

          {successMessage && (
            <div className="mb-6 p-3 bg-primary/10 text-primary rounded-lg text-center">
              {successMessage}
            </div>
          )}

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="w-full justify-start overflow-x-auto">
              <TabsTrigger value="profile" className="gap-2">
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Profile</span>
              </TabsTrigger>
              <TabsTrigger value="orders" className="gap-2">
                <Package className="h-4 w-4" />
                <span className="hidden sm:inline">Orders</span>
              </TabsTrigger>
              <TabsTrigger value="wishlist" className="gap-2">
                <Heart className="h-4 w-4" />
                <span className="hidden sm:inline">Wishlist ({wishlist.length})</span>
              </TabsTrigger>
              <TabsTrigger value="settings" className="gap-2">
                <Settings className="h-4 w-4" />
                <span className="hidden sm:inline">Settings</span>
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <User className="h-5 w-5" />
                      Personal Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-left">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value)
                          if (errors.name) validateField('name', e.target.value)
                        }}
                        onBlur={() => validateField('name', name)}
                        placeholder="Your full name"
                        className={errors.name ? 'border-destructive ring-1 ring-destructive' : ''}
                      />
                      {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                    </div>
                    <div className="text-left">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="your@email.com"
                        disabled
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Email cannot be changed
                      </p>
                    </div>
                    <div className="text-left">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value)
                          if (errors.phone) validateField('phone', e.target.value)
                        }}
                        onBlur={() => validateField('phone', phone)}
                        placeholder="+91 98765 43210"
                        className={errors.phone ? 'border-destructive ring-1 ring-destructive' : ''}
                      />
                      {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <MapPin className="h-5 w-5" />
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-left">
                      <Label htmlFor="street">Street Address</Label>
                      <Input
                        id="street"
                        value={street}
                        onChange={(e) => {
                          setStreet(e.target.value)
                          if (errors.street) validateField('street', e.target.value)
                        }}
                        onBlur={() => validateField('street', street)}
                        placeholder="House no., Street, Area"
                        className={errors.street ? 'border-destructive ring-1 ring-destructive' : ''}
                      />
                      {errors.street && <p className="text-xs text-red-600 mt-1">{errors.street}</p>}
                    </div>
                    <div className="text-left">
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value)
                          if (errors.city) validateField('city', e.target.value)
                        }}
                        onBlur={() => validateField('city', city)}
                        placeholder="City"
                        className={errors.city ? 'border-destructive ring-1 ring-destructive' : ''}
                      />
                      {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-left">
                        <Label htmlFor="state">State</Label>
                        <Select value={state} onValueChange={(val) => {
                          setState(val)
                          validateField('state', val)
                        }}>
                          <SelectTrigger className={errors.state ? 'border-destructive ring-1 ring-destructive' : ''}>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            {indianStates.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state}</p>}
                      </div>
                      <div className="text-left">
                        <Label htmlFor="pincode">PIN Code</Label>
                        <Input
                          id="pincode"
                          value={pincode}
                          onChange={(e) => {
                            setPincode(e.target.value)
                            if (errors.pincode) validateField('pincode', e.target.value)
                          }}
                          onBlur={() => validateField('pincode', pincode)}
                          placeholder="PIN"
                          maxLength={6}
                          className={errors.pincode ? 'border-destructive ring-1 ring-destructive' : ''}
                        />
                        {errors.pincode && <p className="text-xs text-red-600 mt-1">{errors.pincode}</p>}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex justify-end mt-6">
                <Button onClick={handleSaveProfile} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders">
              <Card>
                <CardHeader>
                  <CardTitle>Order History</CardTitle>
                  <CardDescription>View and track your orders</CardDescription>
                </CardHeader>
                <CardContent>
                  {userOrders.length === 0 ? (
                    <div className="text-center py-12">
                      <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-medium mb-2">No orders yet</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        You haven&apos;t placed any orders yet. Start shopping!
                      </p>
                      <Link href="/shop">
                        <Button>Browse Products</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4 text-left">
                      {userOrders.map((order) => (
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
            </TabsContent>

            {/* Wishlist Tab */}
            <TabsContent value="wishlist">
              <Card>
                <CardHeader>
                  <CardTitle>My Wishlist</CardTitle>
                  <CardDescription>Items you&apos;ve saved for later</CardDescription>
                </CardHeader>
                <CardContent>
                  {wishlist.length === 0 ? (
                    <div className="text-center py-12">
                      <Heart className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                      <h3 className="font-medium mb-2">Your wishlist is empty</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Save items you love to buy later
                      </p>
                      <Link href="/shop">
                        <Button>Explore Products</Button>
                      </Link>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 text-left">
                      {wishlist.map((product) => (
                        <ProductCard key={product.id} product={product} />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings">
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Account Security
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Password</p>
                        <p className="text-sm text-muted-foreground">
                          Last changed: Never
                        </p>
                      </div>
                      <Button variant="outline">Change Password</Button>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Two-Factor Authentication</p>
                        <p className="text-sm text-muted-foreground">
                          Add an extra layer of security
                        </p>
                      </div>
                      <Button variant="outline">Enable</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Mail className="h-5 w-5" />
                      Email Preferences
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Order Updates</p>
                          <p className="text-sm text-muted-foreground">
                            Receive updates about your orders
                          </p>
                        </div>
                        <Button variant="outline" size="sm">Enabled</Button>
                      </div>
                      <Separator />
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">Promotional Emails</p>
                          <p className="text-sm text-muted-foreground">
                            Receive offers and deals
                          </p>
                        </div>
                        <Button variant="outline" size="sm">Enabled</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-destructive">
                  <CardHeader>
                    <CardTitle className="text-lg text-destructive flex items-center gap-2">
                      <LogOut className="h-5 w-5" />
                      Logout
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">
                      You will be logged out of your account on this device.
                    </p>
                    <Button variant="destructive" onClick={handleLogout}>
                      Logout
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>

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
