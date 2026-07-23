"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { useStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  CreditCard,
  Smartphone,
  Building,
  Truck,
  Package,
  CheckCircle2,
  ArrowLeft,
  Lock,
} from 'lucide-react'
import { isValidEmail, isValidIndianPhone, isValidPincode, INDIAN_STATES } from '@/lib/validation'

const indianStates = INDIAN_STATES

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, getCartTotal, placeOrder, isAuthenticated, user } = useStore()
  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState('')

  // Form state
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [address, setAddress] = useState('')
  const [address2, setAddress2] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [pincode, setPincode] = useState('')
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const validateField = (name: string, value: string) => {
    let err = ''
    if (name === 'email') {
      if (!value.trim()) {
        err = 'Email is required'
      } else if (!isValidEmail(value)) {
        err = 'Please enter a valid email address'
      }
    } else if (name === 'phone') {
      if (!value.trim()) {
        err = 'Phone number is required'
      } else if (!isValidIndianPhone(value)) {
        err = 'Please enter a valid 10-digit mobile number'
      }
    } else if (name === 'pincode') {
      if (!value.trim()) {
        err = 'PIN code is required'
      } else if (!isValidPincode(value)) {
        err = 'Please enter a valid 6-digit PIN code'
      }
    } else if (['firstName', 'lastName'].includes(name)) {
      if (!value.trim()) {
        err = 'This field is required'
      } else if (value.trim().length < 2) {
        err = 'Must be at least 2 characters'
      }
    } else if (['address', 'city', 'state'].includes(name)) {
      if (!value.trim()) {
        err = 'This field is required'
      }
    }
    setErrors((prev) => ({ ...prev, [name]: err }))
    return err
  }

  const subtotal = getCartTotal()
  const shipping = subtotal >= 2999 ? 0 : 199
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + shipping + tax

  useEffect(() => {
    if (cart.length === 0 && !orderPlaced) {
      router.replace('/cart')
    }
  }, [cart.length, orderPlaced, router])

  useEffect(() => {
    if (user) {
      setEmail(user.email || '')
      setPhone(user.phone || '')
      if (user.name) {
        const parts = user.name.split(' ')
        setFirstName(parts[0] || '')
        setLastName(parts.slice(1).join(' ') || '')
      }
      if (user.address) {
        setAddress(user.address.street || '')
        setCity(user.address.city || '')
        setState(user.address.state || '')
        setPincode(user.address.pincode || '')
      }
    }
  }, [user])

  const handlePlaceOrder = async () => {
    setError('')

    const emailErr = validateField('email', email)
    const phoneErr = validateField('phone', phone)
    const firstNameErr = validateField('firstName', firstName)
    const lastNameErr = validateField('lastName', lastName)
    const addressErr = validateField('address', address)
    const cityErr = validateField('city', city)
    const stateErr = validateField('state', state)
    const pincodeErr = validateField('pincode', pincode)

    if (emailErr || phoneErr || firstNameErr || lastNameErr || addressErr || cityErr || stateErr || pincodeErr) {
      setError('Please resolve all validation errors before placing the order.')
      return
    }

    setIsProcessing(true)

    const street = address2 ? `${address}, ${address2}` : address
    const shippingAddress = {
      street,
      city,
      state,
      pincode,
    }

    try {
      const response = await placeOrder(shippingAddress, paymentMethod)
      if (response && response.id) {
        setPlacedOrderId(response.id)
        setOrderPlaced(true)
      } else {
        setError('Failed to place order. Please try again.')
      }
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please check your details and try again.')
    } finally {
      setIsProcessing(false)
    }
  }

  if (cart.length === 0 && !orderPlaced) {
    return null
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-12 w-12 text-primary" />
            </div>
            <h1 className="text-2xl font-serif font-bold mb-3">Order Placed Successfully!</h1>
            <p className="text-muted-foreground mb-2">
              Thank you for your order. Your order number is:
            </p>
            <p className="text-xl font-mono font-bold text-primary mb-6">
              #{placedOrderId || 'VSTPENDING'}
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              You will receive an order confirmation email shortly with details of your order.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/orders">
                <Button variant="outline">View Orders</Button>
              </Link>
              <Link href="/shop">
                <Button>Continue Shopping</Button>
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/cart" className="flex items-center gap-1 hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>
        </div>

        <h1 className="text-2xl md:text-3xl font-serif font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!isAuthenticated && (
                  <p className="text-sm text-muted-foreground">
                    Already have an account?{' '}
                    <Link href="/login" className="text-primary hover:underline">
                      Log in
                    </Link>
                  </p>
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="text-left">
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (errors.email) validateField('email', e.target.value)
                      }}
                      onBlur={() => validateField('email', email)}
                      required
                      className={errors.email ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                  </div>
                  <div className="text-left">
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value)
                        if (errors.phone) validateField('phone', e.target.value)
                      }}
                      onBlur={() => validateField('phone', phone)}
                      required
                      className={errors.phone ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Shipping Address
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="text-left">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value)
                        if (errors.firstName) validateField('firstName', e.target.value)
                      }}
                      onBlur={() => validateField('firstName', firstName)}
                      required
                      className={errors.firstName ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.firstName && <p className="text-xs text-red-600 mt-1">{errors.firstName}</p>}
                  </div>
                  <div className="text-left">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value)
                        if (errors.lastName) validateField('lastName', e.target.value)
                      }}
                      onBlur={() => validateField('lastName', lastName)}
                      required
                      className={errors.lastName ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.lastName && <p className="text-xs text-red-600 mt-1">{errors.lastName}</p>}
                  </div>
                </div>
                <div className="text-left">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    placeholder="House no., Street, Area"
                    value={address}
                    onChange={(e) => {
                      setAddress(e.target.value)
                      if (errors.address) validateField('address', e.target.value)
                    }}
                    onBlur={() => validateField('address', address)}
                    required
                    className={errors.address ? 'border-destructive ring-1 ring-destructive' : ''}
                  />
                  {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
                </div>
                <div className="text-left">
                  <Label htmlFor="address2">Apartment, Suite, etc. (optional)</Label>
                  <Input
                    id="address2"
                    placeholder="Apartment, suite, unit, etc."
                    value={address2}
                    onChange={(e) => setAddress2(e.target.value)}
                  />
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="text-left">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      placeholder="City"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value)
                        if (errors.city) validateField('city', e.target.value)
                      }}
                      onBlur={() => validateField('city', city)}
                      required
                      className={errors.city ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                  </div>
                  <div className="text-left">
                    <Label htmlFor="state">State</Label>
                    <Select value={state} onValueChange={(val) => {
                      setState(val)
                      validateField('state', val)
                    }}>
                      <SelectTrigger className={errors.state ? 'border-destructive ring-1 ring-destructive' : ''}>
                        <SelectValue placeholder="Select state" />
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
                      placeholder="PIN code"
                      maxLength={6}
                      value={pincode}
                      onChange={(e) => {
                        setPincode(e.target.value)
                        if (errors.pincode) validateField('pincode', e.target.value)
                      }}
                      onBlur={() => validateField('pincode', pincode)}
                      required
                      className={errors.pincode ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.pincode && <p className="text-xs text-red-600 mt-1">{errors.pincode}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox id="saveAddress" />
                  <Label htmlFor="saveAddress" className="text-sm cursor-pointer">
                    Save this address for future orders
                  </Label>
                </div>
              </CardContent>
            </Card>

            {/* Delivery Options */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Delivery Options
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup defaultValue="standard">
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="standard" id="standard" />
                      <Label htmlFor="standard" className="cursor-pointer">
                        <span className="font-medium">Standard Delivery</span>
                        <p className="text-sm text-muted-foreground">5-7 business days</p>
                      </Label>
                    </div>
                    <span className="font-medium">
                      {shipping === 0 ? 'FREE' : `₹${shipping}`}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-4 border border-border rounded-lg mt-3">
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="express" id="express" />
                      <Label htmlFor="express" className="cursor-pointer">
                        <span className="font-medium">Express Delivery</span>
                        <p className="text-sm text-muted-foreground">2-3 business days</p>
                      </Label>
                    </div>
                    <span className="font-medium">₹499</span>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Payment Method
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className={`flex items-center justify-between p-4 border rounded-lg ${paymentMethod === 'upi' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="upi" id="upi" />
                      <Label htmlFor="upi" className="cursor-pointer flex items-center gap-2">
                        <Smartphone className="h-5 w-5" />
                        <span className="font-medium">UPI</span>
                      </Label>
                    </div>
                  </div>
                  <div className={`flex items-center justify-between p-4 border rounded-lg mt-3 ${paymentMethod === 'card' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="card" id="card" />
                      <Label htmlFor="card" className="cursor-pointer flex items-center gap-2">
                        <CreditCard className="h-5 w-5" />
                        <span className="font-medium">Credit / Debit Card</span>
                      </Label>
                    </div>
                  </div>
                  <div className={`flex items-center justify-between p-4 border rounded-lg mt-3 ${paymentMethod === 'netbanking' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="netbanking" id="netbanking" />
                      <Label htmlFor="netbanking" className="cursor-pointer flex items-center gap-2">
                        <Building className="h-5 w-5" />
                        <span className="font-medium">Net Banking</span>
                      </Label>
                    </div>
                  </div>
                  <div className={`flex items-center justify-between p-4 border rounded-lg mt-3 ${paymentMethod === 'cod' ? 'border-primary bg-primary/5' : 'border-border'}`}>
                    <div className="flex items-center gap-3">
                      <RadioGroupItem value="cod" id="cod" />
                      <Label htmlFor="cod" className="cursor-pointer">
                        <span className="font-medium">Cash on Delivery</span>
                        <p className="text-sm text-muted-foreground">₹49 COD charges apply</p>
                      </Label>
                    </div>
                  </div>
                </RadioGroup>

                {paymentMethod === 'card' && (
                  <div className="mt-4 space-y-4 p-4 bg-secondary/50 rounded-lg">
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input id="cardNumber" placeholder="1234 5678 9012 3456" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiry">Expiry Date</Label>
                        <Input id="expiry" placeholder="MM/YY" />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input id="cvv" placeholder="123" type="password" maxLength={3} />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="cardName">Name on Card</Label>
                      <Input id="cardName" placeholder="Name as on card" />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-64 overflow-y-auto mb-4">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                      className="flex gap-3"
                    >
                      <div className="relative w-16 h-20 rounded overflow-hidden bg-secondary shrink-0">
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          className="object-contain"
                        />
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-foreground text-background text-xs rounded-full flex items-center justify-center">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-2">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.selectedSize} / {item.selectedColor}
                        </p>
                        <p className="text-sm font-medium mt-1">
                          ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax (5%)</span>
                    <span>₹{tax.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <Separator className="my-4" />

                <div className="flex justify-between text-lg font-semibold mb-6">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>

                {error && (
                  <div className="p-3 mb-4 bg-destructive/10 text-destructive text-sm rounded-lg text-center">
                    {error}
                  </div>
                )}

                <Button
                  className="w-full gap-2"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    'Processing...'
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Place Order
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground mt-4">
                  By placing this order, you agree to our Terms of Service and Privacy Policy
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
