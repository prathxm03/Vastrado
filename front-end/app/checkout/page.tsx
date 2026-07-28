"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { RazorpayModal } from '@/components/razorpay-modal'
import { useStore } from '@/lib/store'
import { paymentsApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Separator } from '@/components/ui/separator'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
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
  CheckCircle2,
  ArrowLeft,
  Lock,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { isValidEmail, isValidIndianPhone, isValidPincode, INDIAN_STATES } from '@/lib/validation'

const indianStates = INDIAN_STATES

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, getCartTotal, placeOrder, clearCart, loadOrders, isAuthenticated, user } = useStore()

  const [paymentMethod, setPaymentMethod] = useState('upi')
  const [isProcessing, setIsProcessing] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [placedOrderId, setPlacedOrderId] = useState('')

  // Gateway Modal state
  const [showGatewayModal, setShowGatewayModal] = useState(false)
  const [gatewayModalData, setGatewayModalData] = useState<{
    orderId: string
    razorpayOrderId: string
    amount: number
  } | null>(null)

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

  // ──────────────────────────────────────────
  // GUARD 1: Must be logged in
  // ──────────────────────────────────────────
  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login?redirect=/checkout')
    }
  }, [isAuthenticated, router])

  // ──────────────────────────────────────────
  // GUARD 2: Must have items in cart
  // ──────────────────────────────────────────
  useEffect(() => {
    if (isAuthenticated && cart.length === 0 && !orderPlaced) {
      router.replace('/cart')
    }
  }, [isAuthenticated, cart.length, orderPlaced, router])

  // Pre-fill form from user profile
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

  const subtotal = getCartTotal()
  const shipping = subtotal >= 2999 ? 0 : 199
  const tax = Math.round(subtotal * 0.05)
  const total = subtotal + shipping + tax

  const validateField = (name: string, value: string) => {
    let err = ''
    if (name === 'email') {
      if (!value.trim()) err = 'Email is required'
      else if (!isValidEmail(value)) err = 'Please enter a valid email address'
    } else if (name === 'phone') {
      if (!value.trim()) err = 'Phone number is required'
      else if (!isValidIndianPhone(value)) err = 'Please enter a valid 10-digit mobile number'
    } else if (name === 'pincode') {
      if (!value.trim()) err = 'PIN code is required'
      else if (!isValidPincode(value)) err = 'Please enter a valid 6-digit PIN code'
    } else if (['firstName', 'lastName'].includes(name)) {
      if (!value.trim()) err = 'This field is required'
      else if (value.trim().length < 2) err = 'Must be at least 2 characters'
    } else if (['address', 'city', 'state'].includes(name)) {
      if (!value.trim()) err = 'This field is required'
    }
    setErrors((prev) => ({ ...prev, [name]: err }))
    return err
  }

  const validateAll = () => {
    const e = {
      email: validateField('email', email),
      phone: validateField('phone', phone),
      firstName: validateField('firstName', firstName),
      lastName: validateField('lastName', lastName),
      address: validateField('address', address),
      city: validateField('city', city),
      state: validateField('state', state),
      pincode: validateField('pincode', pincode),
    }
    return Object.values(e).some(Boolean)
  }

  // Called after order record is created — opens gateway or places COD
  const proceedToPayment = async (orderId: string) => {
    // COD: just confirm immediately
    if (paymentMethod === 'cod') {
      await clearCart()
      await loadOrders()
      setPlacedOrderId(orderId)
      setOrderPlaced(true)
      setIsProcessing(false)
      return
    }

    // Online payment: always call create-order on backend to get Razorpay order ID
    let rzpOrder
    try {
      rzpOrder = await paymentsApi.createRazorpayOrder(orderId)
    } catch (err: any) {
      setError(err?.message || 'Failed to initiate payment gateway. Please try again.')
      setIsProcessing(false)
      return
    }

    // Open the interactive payment gateway modal
    setGatewayModalData({
      orderId,
      razorpayOrderId: rzpOrder.razorpayOrderId,
      amount: total,
    })
    setShowGatewayModal(true)
    setIsProcessing(false)
  }

  const handlePlaceOrder = async () => {
    setError('')

    // Auth check (belt-and-suspenders)
    if (!isAuthenticated) {
      router.push('/login?redirect=/checkout')
      return
    }

    // Validate all form fields
    const hasErrors = validateAll()
    if (hasErrors) {
      setError('Please fill in all required fields correctly.')
      return
    }

    setIsProcessing(true)

    const street = address2 ? `${address}, ${address2}` : address
    const shippingAddress = { street, city, state, pincode }

    try {
      // Create order record on backend (does NOT clear cart)
      const createdOrder = await placeOrder(shippingAddress, paymentMethod)
      if (!createdOrder || !createdOrder.id) {
        setError('Failed to create order. Please try again.')
        setIsProcessing(false)
        return
      }

      // Proceed to gateway or COD confirm
      await proceedToPayment(createdOrder.id)
    } catch (err: any) {
      setError(err?.message || 'Something went wrong. Please try again.')
      setIsProcessing(false)
    }
  }

  // Called by RazorpayModal on successful payment
  const handleGatewaySuccess = async (paymentData: {
    razorpayOrderId: string
    razorpayPaymentId: string
    razorpaySignature: string
  }) => {
    if (!gatewayModalData) return
    try {
      await paymentsApi.verifyRazorpayPayment({
        orderId: gatewayModalData.orderId,
        razorpayOrderId: paymentData.razorpayOrderId,
        razorpayPaymentId: paymentData.razorpayPaymentId,
        razorpaySignature: paymentData.razorpaySignature,
      })
      // Payment verified — now clear cart and mark complete
      await clearCart()
      await loadOrders()
      setPlacedOrderId(gatewayModalData.orderId)
      setShowGatewayModal(false)
      setGatewayModalData(null)
      setOrderPlaced(true)
    } catch (err: any) {
      setError('Payment verification failed. Please contact customer support.')
    }
  }

  // Called by RazorpayModal on cancel/failure
  const handleGatewayFailure = (reason: string) => {
    setError(reason)
    setShowGatewayModal(false)
  }

  // ── Render guards ──
  if (!isAuthenticated) return null
  if (cart.length === 0 && !orderPlaced) return null

  // ── Order Placed Success Screen ──
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16">
          <div className="max-w-md mx-auto text-center">
            <div className="w-24 h-24 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-12 w-12 text-green-600" />
            </div>
            <h1 className="text-2xl font-serif font-bold mb-3">Order Placed Successfully!</h1>
            <p className="text-muted-foreground mb-2">
              Thank you for shopping with Vastrado. Your order reference is:
            </p>
            <p className="text-xl font-mono font-bold text-primary mb-6">
              #{placedOrderId}
            </p>
            <p className="text-sm text-muted-foreground mb-8">
              Your order is being processed. You'll receive a confirmation soon.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/orders">
                <Button variant="outline">View My Orders</Button>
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
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/cart" className="flex items-center gap-1 hover:text-primary">
            <ArrowLeft className="h-4 w-4" />
            Back to Cart
          </Link>
        </div>

        <h1 className="text-2xl md:text-3xl font-serif font-bold mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* ── Left Column: Forms ── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Contact Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); if (errors.email) validateField('email', e.target.value) }}
                      onBlur={() => validateField('email', email)}
                      className={errors.email ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.email && <p className="text-xs text-destructive mt-1">{errors.email}</p>}
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={phone}
                      onChange={(e) => { setPhone(e.target.value); if (errors.phone) validateField('phone', e.target.value) }}
                      onBlur={() => validateField('phone', phone)}
                      className={errors.phone ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.phone && <p className="text-xs text-destructive mt-1">{errors.phone}</p>}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Shipping Address</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      placeholder="First name"
                      value={firstName}
                      onChange={(e) => { setFirstName(e.target.value); if (errors.firstName) validateField('firstName', e.target.value) }}
                      onBlur={() => validateField('firstName', firstName)}
                      className={errors.firstName ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.firstName && <p className="text-xs text-destructive mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      placeholder="Last name"
                      value={lastName}
                      onChange={(e) => { setLastName(e.target.value); if (errors.lastName) validateField('lastName', e.target.value) }}
                      onBlur={() => validateField('lastName', lastName)}
                      className={errors.lastName ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.lastName && <p className="text-xs text-destructive mt-1">{errors.lastName}</p>}
                  </div>
                </div>

                <div>
                  <Label htmlFor="address">Street Address *</Label>
                  <Input
                    id="address"
                    placeholder="House / Flat No., Street, Area"
                    value={address}
                    onChange={(e) => { setAddress(e.target.value); if (errors.address) validateField('address', e.target.value) }}
                    onBlur={() => validateField('address', address)}
                    className={errors.address ? 'border-destructive ring-1 ring-destructive' : ''}
                  />
                  {errors.address && <p className="text-xs text-destructive mt-1">{errors.address}</p>}
                </div>

                <div>
                  <Label htmlFor="address2">Landmark / Suite (optional)</Label>
                  <Input
                    id="address2"
                    placeholder="Near park, opposite mall, etc."
                    value={address2}
                    onChange={(e) => setAddress2(e.target.value)}
                  />
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="city">City *</Label>
                    <Input
                      id="city"
                      placeholder="City"
                      value={city}
                      onChange={(e) => { setCity(e.target.value); if (errors.city) validateField('city', e.target.value) }}
                      onBlur={() => validateField('city', city)}
                      className={errors.city ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.city && <p className="text-xs text-destructive mt-1">{errors.city}</p>}
                  </div>
                  <div>
                    <Label htmlFor="state">State *</Label>
                    <Select value={state} onValueChange={(val) => { setState(val); validateField('state', val) }}>
                      <SelectTrigger className={errors.state ? 'border-destructive ring-1 ring-destructive' : ''}>
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent>
                        {indianStates.map((s) => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.state && <p className="text-xs text-destructive mt-1">{errors.state}</p>}
                  </div>
                  <div>
                    <Label htmlFor="pincode">PIN Code *</Label>
                    <Input
                      id="pincode"
                      placeholder="6-digit PIN"
                      value={pincode}
                      onChange={(e) => { setPincode(e.target.value); if (errors.pincode) validateField('pincode', e.target.value) }}
                      onBlur={() => validateField('pincode', pincode)}
                      className={errors.pincode ? 'border-destructive ring-1 ring-destructive' : ''}
                    />
                    {errors.pincode && <p className="text-xs text-destructive mt-1">{errors.pincode}</p>}
                  </div>
                </div>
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
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                  {[
                    { value: 'upi', icon: <Smartphone className="h-5 w-5" />, label: 'UPI / GPay / PhonePe / Paytm', sub: 'Pay instantly using your UPI app' },
                    { value: 'card', icon: <CreditCard className="h-5 w-5" />, label: 'Credit / Debit Card', sub: 'Visa, Mastercard, RuPay' },
                    { value: 'netbanking', icon: <Building className="h-5 w-5" />, label: 'Net Banking', sub: 'All major banks supported' },
                    { value: 'cod', icon: <Lock className="h-5 w-5" />, label: 'Cash on Delivery (COD)', sub: 'Pay when your order arrives' },
                  ].map(({ value, icon, label, sub }) => (
                    <div
                      key={value}
                      onClick={() => setPaymentMethod(value)}
                      className={`flex items-center gap-4 p-4 border rounded-lg cursor-pointer transition-all ${
                        paymentMethod === value
                          ? 'border-primary bg-primary/5 ring-1 ring-primary'
                          : 'border-border hover:bg-secondary/30'
                      }`}
                    >
                      <RadioGroupItem value={value} id={value} />
                      <div className={`p-2 rounded-lg ${paymentMethod === value ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                        {icon}
                      </div>
                      <div className="flex-1">
                        <Label htmlFor={value} className="cursor-pointer font-medium">{label}</Label>
                        <p className="text-xs text-muted-foreground">{sub}</p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* ── Right Column: Order Summary ── */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="text-lg">Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-60 overflow-y-auto mb-4 pr-1">
                  {cart.map((item) => (
                    <div
                      key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                      className="flex gap-3"
                    >
                      <div className="relative w-16 h-20 rounded overflow-hidden bg-secondary shrink-0">
                        <Image src={item.image} alt={item.name} fill className="object-contain" />
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-foreground text-background text-xs rounded-full flex items-center justify-center font-bold">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium line-clamp-2">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{item.selectedSize} / {item.selectedColor}</p>
                        <p className="text-sm font-semibold mt-1">₹{(item.price * item.quantity).toLocaleString('en-IN')}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-3" />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shipping</span>
                    <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Tax (5%)</span>
                    <span>₹{tax.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <Separator className="my-3" />

                <div className="flex justify-between text-lg font-bold mb-5">
                  <span>Total</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>

                {error && (
                  <div className="p-3 mb-4 bg-destructive/10 text-destructive text-sm rounded-lg flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <Button
                  id="place-order-btn"
                  className="w-full gap-2"
                  size="lg"
                  onClick={handlePlaceOrder}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      {paymentMethod === 'cod' ? 'Place Order (Pay on Delivery)' : 'Proceed to Payment'}
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground mt-3">
                  🔒 Your payment info is encrypted and secure
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      <Footer />

      {/* Razorpay Payment Gateway Modal */}
      {gatewayModalData && (
        <RazorpayModal
          open={showGatewayModal}
          onClose={() => {
            setShowGatewayModal(false)
            setError('Payment was cancelled. Your order is saved — you can complete payment later.')
          }}
          orderId={gatewayModalData.orderId}
          razorpayOrderId={gatewayModalData.razorpayOrderId}
          amount={gatewayModalData.amount}
          customerEmail={email}
          customerPhone={phone}
          initialMethod={paymentMethod}
          onSuccess={handleGatewaySuccess}
          onFailure={handleGatewayFailure}
        />
      )}
    </div>
  )
}
