"use client"

import React, { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  CreditCard,
  Smartphone,
  Building,
  Lock,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Loader2,
} from 'lucide-react'

interface RazorpayModalProps {
  open: boolean
  onClose: () => void
  orderId: string
  razorpayOrderId: string
  amount: number // in INR
  customerEmail: string
  customerPhone: string
  initialMethod?: string
  onSuccess: (paymentData: {
    razorpayOrderId: string
    razorpayPaymentId: string
    razorpaySignature: string
  }) => Promise<void>
  onFailure: (reason: string) => void
}

export function RazorpayModal({
  open,
  onClose,
  orderId,
  razorpayOrderId,
  amount,
  customerEmail,
  customerPhone,
  initialMethod = 'upi',
  onSuccess,
  onFailure,
}: RazorpayModalProps) {
  const [method, setMethod] = useState<'upi' | 'card' | 'netbanking'>(
    initialMethod === 'card' || initialMethod === 'netbanking' ? initialMethod : 'upi'
  )
  const [upiId, setUpiId] = useState('success@razorpay')
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111')
  const [cardExpiry, setCardExpiry] = useState('12/28')
  const [cardCvv, setCardCvv] = useState('123')
  const [selectedBank, setSelectedBank] = useState('hdfc')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handlePayNow = async () => {
    setIsSubmitting(true)
    // Simulate realistic 1.2s payment gateway handshake
    await new Promise((res) => setTimeout(res, 1200))

    try {
      const mockPaymentId = `pay_${Math.random().toString(36).substring(2, 14)}`
      const mockSignature = `sig_${Math.random().toString(36).substring(2, 16)}`
      await onSuccess({
        razorpayOrderId: razorpayOrderId || `order_mock_${orderId}`,
        razorpayPaymentId: mockPaymentId,
        razorpaySignature: mockSignature,
      })
    } catch (err: any) {
      onFailure(err?.message || 'Payment process failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    onFailure('Payment was cancelled by the user.')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(val) => !val && handleCancel()}>
      <DialogContent className="max-w-md p-0 overflow-hidden rounded-xl border-none shadow-2xl">
        {/* Gateway Top Bar */}
        <div className="bg-[#0c2340] text-white p-5 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-blue-500 flex items-center justify-center font-bold text-white text-lg">
                R
              </div>
              <div>
                <h3 className="text-base font-semibold leading-tight flex items-center gap-1.5">
                  Razorpay <span className="text-[10px] bg-blue-600/80 px-1.5 py-0.5 rounded text-blue-100 font-mono">TEST MODE</span>
                </h3>
                <p className="text-xs text-blue-200/80">Vastrado Store · Order #{orderId}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-blue-200/80">Amount Payable</p>
              <p className="text-lg font-bold">₹{amount.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>

        {/* Payment Methods Body */}
        <div className="p-5 space-y-4 bg-background text-foreground">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-green-600" /> 256-bit Encrypted Checkout
          </div>

          <RadioGroup
            value={method}
            onValueChange={(val) => setMethod(val as 'upi' | 'card' | 'netbanking')}
            className="grid grid-cols-3 gap-2"
          >
            <div
              onClick={() => setMethod('upi')}
              className={`p-3 border rounded-lg cursor-pointer text-center transition-all ${
                method === 'upi' ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 font-medium' : 'border-border hover:bg-secondary/50'
              }`}
            >
              <Smartphone className="h-5 w-5 mx-auto mb-1" />
              <span className="text-xs">UPI / QR</span>
            </div>

            <div
              onClick={() => setMethod('card')}
              className={`p-3 border rounded-lg cursor-pointer text-center transition-all ${
                method === 'card' ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 font-medium' : 'border-border hover:bg-secondary/50'
              }`}
            >
              <CreditCard className="h-5 w-5 mx-auto mb-1" />
              <span className="text-xs">Card</span>
            </div>

            <div
              onClick={() => setMethod('netbanking')}
              className={`p-3 border rounded-lg cursor-pointer text-center transition-all ${
                method === 'netbanking' ? 'border-blue-600 bg-blue-50/50 dark:bg-blue-950/20 text-blue-600 font-medium' : 'border-border hover:bg-secondary/50'
              }`}
            >
              <Building className="h-5 w-5 mx-auto mb-1" />
              <span className="text-xs">Net Banking</span>
            </div>
          </RadioGroup>

          {/* Form per method */}
          <div className="p-4 bg-secondary/30 rounded-lg space-y-3 text-left">
            {method === 'upi' && (
              <div>
                <Label htmlFor="upi-id" className="text-xs font-semibold">Virtual Payment Address (VPA / UPI ID)</Label>
                <Input
                  id="upi-id"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="username@bank"
                  className="mt-1 bg-background text-xs"
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Supports GPay, PhonePe, Paytm, BHIM UPI
                </p>
              </div>
            )}

            {method === 'card' && (
              <div className="space-y-2">
                <div>
                  <Label htmlFor="card-num" className="text-xs font-semibold">Card Number</Label>
                  <Input
                    id="card-num"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4111 1111 1111 1111"
                    className="mt-1 bg-background text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label htmlFor="card-exp" className="text-xs font-semibold">Expiry</Label>
                    <Input
                      id="card-exp"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="mt-1 bg-background text-xs"
                    />
                  </div>
                  <div>
                    <Label htmlFor="card-cvv" className="text-xs font-semibold">CVV</Label>
                    <Input
                      id="card-cvv"
                      type="password"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value)}
                      placeholder="123"
                      className="mt-1 bg-background text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {method === 'netbanking' && (
              <div>
                <Label htmlFor="bank-select" className="text-xs font-semibold">Select Your Bank</Label>
                <select
                  id="bank-select"
                  value={selectedBank}
                  onChange={(e) => setSelectedBank(e.target.value)}
                  className="w-full mt-1 p-2 bg-background border rounded text-xs"
                >
                  <option value="hdfc">HDFC Bank</option>
                  <option value="sbi">State Bank of India (SBI)</option>
                  <option value="icici">ICICI Bank</option>
                  <option value="axis">Axis Bank</option>
                  <option value="kotak">Kotak Mahindra Bank</option>
                </select>
              </div>
            )}
          </div>

          <div className="text-xs text-muted-foreground flex items-center justify-between">
            <span>Contact: {customerPhone || 'N/A'}</span>
            <span>{customerEmail || ''}</span>
          </div>

          {/* Action Buttons */}
          <div className="space-y-2 pt-2">
            <Button
              className="w-full bg-[#0c2340] hover:bg-[#13345d] text-white font-medium py-5 gap-2"
              onClick={handlePayNow}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Processing Payment...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" /> Pay ₹{amount.toLocaleString('en-IN')}
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              className="w-full text-xs text-muted-foreground hover:text-destructive"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel Payment
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
