"use client"

import { useState } from 'react'
import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  Search,
  Package,
  Truck,
  RotateCcw,
  CreditCard,
  HelpCircle,
  MessageCircle,
  Phone,
  Mail,
} from 'lucide-react'

const faqs = [
  {
    category: 'Orders',
    icon: Package,
    questions: [
      {
        q: 'How can I track my order?',
        a: 'You can track your order by going to the "Track Order" page and entering your order ID and email address. You will also receive tracking updates via email and SMS.',
      },
      {
        q: 'Can I modify my order after placing it?',
        a: 'Orders can be modified within 2 hours of placement. Please contact our customer support immediately if you need to make changes.',
      },
      {
        q: 'How long will delivery take?',
        a: 'Standard delivery takes 5-7 business days. Express delivery is available for 2-3 business days at an additional cost. Delivery times may vary for remote locations.',
      },
    ],
  },
  {
    category: 'Returns & Exchange',
    icon: RotateCcw,
    questions: [
      {
        q: 'What is your return policy?',
        a: 'We offer a 15-day return policy for all unworn, unwashed items with original tags attached. Custom-made items are not eligible for returns.',
      },
      {
        q: 'How do I initiate a return?',
        a: 'Log in to your account, go to "My Orders", select the item you wish to return, and click "Initiate Return". Our team will arrange pickup from your location.',
      },
      {
        q: 'When will I receive my refund?',
        a: 'Refunds are processed within 7-10 business days after we receive and inspect the returned item. The amount will be credited to your original payment method.',
      },
    ],
  },
  {
    category: 'Payment',
    icon: CreditCard,
    questions: [
      {
        q: 'What payment methods do you accept?',
        a: 'We accept UPI, Credit/Debit cards, Net Banking, and Cash on Delivery (COD). EMI options are available on purchases above ₹3,000.',
      },
      {
        q: 'Is it safe to pay online?',
        a: 'Yes, all payments are secured with 256-bit SSL encryption. We do not store your card details on our servers.',
      },
      {
        q: 'Can I pay using COD?',
        a: 'Yes, Cash on Delivery is available for orders up to ₹50,000. A nominal COD fee of ₹49 applies.',
      },
    ],
  },
  {
    category: 'Shipping',
    icon: Truck,
    questions: [
      {
        q: 'Do you ship internationally?',
        a: 'Currently, we ship within India only. We are working on expanding to international shipping soon.',
      },
      {
        q: 'Is shipping free?',
        a: 'Yes, we offer free shipping on all orders above ₹2,999. For orders below this amount, a flat shipping fee of ₹199 applies.',
      },
      {
        q: 'What if I\'m not available during delivery?',
        a: 'Our delivery partner will attempt delivery 3 times. You can also reschedule delivery or opt for pickup from a nearby collection point.',
      },
    ],
  },
]

export default function HelpPage() {
  const [searchQuery, setSearchQuery] = useState('')

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Hero */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h1 className="text-3xl md:text-4xl font-serif font-bold mb-4">
            How can we help you?
          </h1>
          <p className="text-muted-foreground mb-6">
            Find answers to your questions or get in touch with our support team
          </p>
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search for help..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </div>

        {/* Quick links */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          <Link href="/track-order">
            <Card className="hover:border-primary transition-colors cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <Package className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold">Track Order</h3>
                <p className="text-sm text-muted-foreground">Check order status</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/returns">
            <Card className="hover:border-primary transition-colors cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <RotateCcw className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold">Returns</h3>
                <p className="text-sm text-muted-foreground">Return an item</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/shipping">
            <Card className="hover:border-primary transition-colors cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <Truck className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold">Shipping Info</h3>
                <p className="text-sm text-muted-foreground">Delivery details</p>
              </CardContent>
            </Card>
          </Link>
          <Link href="/size-guide">
            <Card className="hover:border-primary transition-colors cursor-pointer h-full">
              <CardContent className="p-6 text-center">
                <HelpCircle className="h-8 w-8 mx-auto mb-3 text-primary" />
                <h3 className="font-semibold">Size Guide</h3>
                <p className="text-sm text-muted-foreground">Find your fit</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl font-serif font-bold mb-6 text-center">
            Frequently Asked Questions
          </h2>
          
          {faqs.map((category) => (
            <Card key={category.category} className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <category.icon className="h-5 w-5 text-primary" />
                  {category.category}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible>
                  {category.questions.map((faq, index) => (
                    <AccordionItem key={index} value={`${category.category}-${index}`}>
                      <AccordionTrigger className="text-left">
                        {faq.q}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {faq.a}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Contact */}
        <div className="bg-secondary/50 rounded-lg p-8 max-w-3xl mx-auto text-center">
          <h2 className="text-xl font-semibold mb-2">Still need help?</h2>
          <p className="text-muted-foreground mb-6">
            Our support team is always here to assist you
          </p>
          <div className="grid sm:grid-cols-3 gap-4">
            <Button variant="outline" className="gap-2">
              <MessageCircle className="h-4 w-4" />
              Live Chat
            </Button>
            <Button variant="outline" className="gap-2">
              <Phone className="h-4 w-4" />
              1800-123-4567
            </Button>
            <Button variant="outline" className="gap-2">
              <Mail className="h-4 w-4" />
              Email Us
            </Button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
