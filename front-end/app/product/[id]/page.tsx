"use client"

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { toast } from 'sonner'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ProductCard } from '@/components/product-card'
import { SizeGuideDialog } from '@/components/size-guide-dialog'
import { useStore } from '@/lib/store'

import { getCareInstructions } from '@/lib/fabric-care'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import {
  Heart,
  ShoppingBag,
  Star,
  MapPin,
  Truck,
  RotateCcw,
  Shield,
  Share2,
  Minus,
  Plus,
  Check,
  Award,
  Users,
  TrendingUp,
  Leaf,
  Eye,
  Zap,
} from 'lucide-react'
import { cn } from '@/lib/utils'


export default function ProductPage() {
  const params = useParams()
  const router = useRouter()
  const products = useStore((state) => state.products)
  const productId = Array.isArray(params.id) ? params.id[0] : params.id
  const product = products.find((p) => p.id === productId)
  const { user, addToCart, toggleWishlist, isInWishlist } = useStore()

  const [selectedSize, setSelectedSize] = useState(product?.sizes[0] || '')
  const [quantity, setQuantity] = useState(1)
  const [addedToCart, setAddedToCart] = useState(false)

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
          <Button onClick={() => router.push('/shop')}>Back to Shop</Button>
        </div>
        <Footer />
      </div>
    )
  }

  const inWishlist = isInWishlist(product.id)
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.state === product.state))
    .slice(0, 4)

  const handleAddToCart = () => {
    if (!user) {
      toast.error('Please log in to add items to your cart', {
        action: {
          label: 'Log In',
          onClick: () => router.push('/login'),
        },
      })
      return
    }
    const defaultColor = product.colors && product.colors.length ? product.colors[0] : ''
    addToCart(product, selectedSize, defaultColor, quantity)
    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const handleToggleWishlist = () => {
    if (!user) {
      toast.error('Please log in to save items to your wishlist', {
        action: {
          label: 'Log In',
          onClick: () => router.push('/login'),
        },
      })
      return
    }
    toggleWishlist(product.id)
  }


  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: [product.image],
    description: product.description,
    sku: product.id,
    brand: {
      '@type': 'Brand',
      name: 'Vastra',
    },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'INR',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
    ...(product.reviews > 0 && {
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: product.rating,
        reviewCount: product.reviews,
      },
    }),
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-orange-50/20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Header />

      <main className="container mx-auto px-4 py-8">
        {/* Decorative Top Border - Ethnic Pattern */}
        <div className="mb-8 h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 rounded-full"></div>

        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground mb-8">
          <Link href="/" className="hover:text-primary transition">Home</Link>
          {' / '}
          <Link href="/shop" className="hover:text-primary transition">Shop</Link>
          {' / '}
          <Link href={`/shop?category=${product.category}`} className="hover:text-primary transition capitalize">
            {product.category}
          </Link>
          {' / '}
          <span className="text-foreground font-medium">{product.name}</span>
        </div>

        {/* Main Product Grid - Larger Layout */}
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12 mb-12">
          {/* Large Product Image Section */}
          <div className="lg:col-span-1 flex flex-col">
            <div className="sticky top-20">
              <div className="aspect-[3/4] relative rounded-2xl overflow-hidden bg-gradient-to-br from-secondary to-secondary/50 shadow-2xl border-2 border-amber-200/30">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  className="object-contain p-4"
                  priority
                />
                {discount && (
                  <Badge className="absolute top-6 left-6 bg-gradient-to-r from-orange-500 to-red-600 text-white text-lg px-4 py-2 font-bold shadow-lg rounded-full">
                    {discount}% OFF
                  </Badge>
                )}
                {/* Ethnic corner accent */}
                <div className="absolute bottom-0 right-0 w-20 h-20 bg-gradient-to-br from-transparent to-orange-400/10 rounded-tl-3xl"></div>
              </div>
            </div>
          </div>

          {/* Enhanced Product Info */}
          <div className="lg:col-span-2">
            {/* Heritage Badge & Origin */}
            <div className="flex items-center gap-3 mb-4">
              <Badge variant="secondary" className="bg-amber-100 text-amber-900 gap-2 px-4 py-2 rounded-full">
                <MapPin className="h-4 w-4" />
                {product.state}, India
              </Badge>
              <Badge variant="outline" className="gap-2 border-amber-300/50 text-amber-900">
                <Award className="h-4 w-4" />
                Authentic Heritage
              </Badge>
            </div>

            {/* Title - Large & Bold */}
            <h1 className="text-4xl lg:text-5xl font-serif font-bold text-foreground mb-2 leading-tight">
              {product.name}
            </h1>

            {/* Subtitle with specialty */}
            <p className="text-xl text-amber-700 font-medium mb-6">
              ✨ Traditional Craftsmanship meets Modern Style
            </p>

            {/* Rating & Reviews */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b-2 border-amber-200/30">
              <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-lg">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-5 w-5",
                        i < Math.floor(product.rating)
                          ? "fill-amber-400 text-amber-400"
                          : "fill-gray-300 text-gray-300"
                      )}
                    />
                  ))}
                </div>
                <span className="font-bold text-lg">{product.rating}</span>
              </div>
              <div className="text-muted-foreground">
                <span className="font-semibold text-foreground">{product.reviews}</span> verified customer reviews
              </div>
            </div>

            {/* Price Section - Prominent */}
            <div className="mb-8 p-6 bg-gradient-to-r from-orange-50 to-amber-50 rounded-xl border-2 border-amber-200/50">
              <div className="flex items-baseline gap-4 mb-2">
                <span className="text-5xl font-bold text-orange-600">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {product.originalPrice && (
                  <>
                    <span className="text-2xl text-muted-foreground line-through">
                      ₹{product.originalPrice.toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </div>
              {product.originalPrice && (
                <div className="flex items-center gap-2 text-green-600 font-semibold">
                  <TrendingUp className="h-5 w-5" />
                  Save ₹{(product.originalPrice - product.price).toLocaleString('en-IN')} ({discount}% OFF)
                </div>
              )}
            </div>

            {/* Description */}
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed bg-blue-50/30 p-4 rounded-lg border-l-4 border-blue-400">
              {product.description}
            </p>

            {/* Color selection removed as requested */}

            {/* Size Selection */}
            <div className="mb-8">
              <p className="font-bold text-lg mb-4">Select Size</p>
              <div className="flex flex-wrap gap-3">
                {product.sizes.map((size) => (
                  <Button
                    key={size}
                    variant={selectedSize === size ? 'default' : 'outline'}
                    onClick={() => setSelectedSize(size)}
                    className={cn(
                      "px-6 py-3 text-lg font-semibold min-w-[80px] transition-all",
                      selectedSize === size && "ring-2 ring-offset-2 ring-orange-400"
                    )}
                  >
                    {size}
                  </Button>
                ))}
              </div>
              <SizeGuideDialog />
            </div>


            {/* Quantity Selector */}
            <div className="mb-8">
              <p className="font-bold text-lg mb-4">Quantity</p>
              <div className="flex items-center gap-4 w-fit">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12 text-lg"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-5 w-5" />
                </Button>
                <span className="w-16 text-center font-bold text-2xl">{quantity}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12 text-lg"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  <Plus className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Action Buttons - Large & Prominent */}
            <div className="flex gap-3 mb-8">
              <Button
                size="lg"
                className="flex-1 gap-2 text-lg py-6 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 shadow-lg"
                onClick={handleAddToCart}
                disabled={!product.inStock}
              >
                {addedToCart ? (
                  <>
                    <Check className="h-6 w-6" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-6 w-6" />
                    {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                  </>
                )}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className={cn("px-6 py-6 text-lg gap-2 border-2", inWishlist && "text-red-600 border-red-400 bg-red-50")}
                onClick={handleToggleWishlist}
              >
                <Heart className={cn("h-6 w-6", inWishlist && "fill-red-600")} />
              </Button>

              <Button size="lg" variant="outline" className="px-6 py-6 text-lg">
                <Share2 className="h-6 w-6" />
              </Button>
            </div>

            {/* Collapsible Fabric & Care Section */}
            <div className="mb-8 border-2 border-amber-200/50 rounded-xl overflow-hidden bg-gradient-to-r from-amber-50/50 to-orange-50/50 p-4">
              <Accordion type="single" collapsible defaultValue="fabric-care">
                <AccordionItem value="fabric-care" className="border-b-0">
                  <AccordionTrigger className="text-lg font-bold text-foreground hover:no-underline py-2">
                    <div className="flex items-center gap-2">
                      <Leaf className="h-5 w-5 text-amber-600" />
                      <span>Fabric & Care — <span className="text-amber-700 font-semibold">{product.fabric}</span></span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="pt-3 pb-2 text-foreground">
                    <p className="text-sm text-muted-foreground mb-3 font-medium">
                      Follow these recommended care guidelines for <span className="font-semibold text-foreground">{product.fabric}</span> to ensure long-lasting quality:
                    </p>
                    <ul className="space-y-2.5">
                      {getCareInstructions(product.fabric).map((careTip, index) => (
                        <li key={index} className="flex items-start gap-2.5">
                          <span className="text-amber-600 font-bold text-base leading-tight">•</span>
                          <span className="text-sm text-muted-foreground">{careTip}</span>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>

            {/* Enhanced Trust & Benefits Badges */}
            <div className="grid grid-cols-4 gap-3 p-6 bg-gradient-to-r from-emerald-50 via-blue-50 to-orange-50 rounded-xl border-2 border-emerald-200/30">
              <div className="flex flex-col items-center text-center">
                <Truck className="h-7 w-7 text-green-600 mb-2" />
                <span className="text-xs font-semibold">Free Delivery</span>
                <span className="text-xs text-muted-foreground">Orders above ₹2,999</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <RotateCcw className="h-7 w-7 text-blue-600 mb-2" />
                <span className="text-xs font-semibold">15 Days Return</span>
                <span className="text-xs text-muted-foreground">Easy & Hassle-free</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Shield className="h-7 w-7 text-orange-600 mb-2" />
                <span className="text-xs font-semibold">100% Authentic</span>
                <span className="text-xs text-muted-foreground">Certified Products</span>
              </div>
              <div className="flex flex-col items-center text-center">
                <Award className="h-7 w-7 text-purple-600 mb-2" />
                <span className="text-xs font-semibold">Best Quality</span>
                <span className="text-xs text-muted-foreground">Premium Materials</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider with ethnic pattern */}
        <div className="mb-12">
          <div className="h-1 bg-gradient-to-r from-transparent via-orange-400 to-transparent rounded-full"></div>
        </div>

        {/* Enhanced Details Tabs */}
        <div className="mb-16">
          <h2 className="text-3xl font-serif font-bold mb-8 text-center">Product Information</h2>
          <Tabs defaultValue="details" className="w-full">
            <TabsList className="w-full justify-center bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200/30 rounded-xl p-2 gap-2 mb-8">
              <TabsTrigger value="details" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-600 data-[state=active]:text-white px-6 py-3 font-semibold rounded-lg transition-all">
                <Eye className="h-4 w-4 mr-2" />
                Details
              </TabsTrigger>
              <TabsTrigger value="fabric" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-600 data-[state=active]:text-white px-6 py-3 font-semibold rounded-lg transition-all">
                <Leaf className="h-4 w-4 mr-2" />
                Fabric & Care
              </TabsTrigger>
              <TabsTrigger value="heritage" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-600 data-[state=active]:text-white px-6 py-3 font-semibold rounded-lg transition-all">
                <Award className="h-4 w-4 mr-2" />
                Heritage
              </TabsTrigger>
              <TabsTrigger value="shipping" className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-orange-500 data-[state=active]:to-red-600 data-[state=active]:text-white px-6 py-3 font-semibold rounded-lg transition-all">
                <Truck className="h-4 w-4 mr-2" />
                Shipping
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="mt-6">
              <div className="grid md:grid-cols-2 gap-8 bg-gradient-to-br from-blue-50 to-transparent p-8 rounded-xl border-2 border-blue-200/30">
                <div>
                  <h3 className="text-2xl font-bold mb-6 text-blue-900">Product Specifications</h3>
                  <ul className="space-y-3">
                    <li className="flex gap-3 pb-3 border-b border-blue-100">
                      <span className="text-blue-600 font-bold">🏷️</span>
                      <div>
                        <p className="font-semibold text-foreground">Origin</p>
                        <p className="text-muted-foreground">{product.state}, India</p>
                      </div>
                    </li>
                    <li className="flex gap-3 pb-3 border-b border-blue-100">
                      <span className="text-orange-600 font-bold">🧵</span>
                      <div>
                        <p className="font-semibold text-foreground">Fabric Material</p>
                        <p className="text-muted-foreground">{product.fabric}</p>
                      </div>
                    </li>
                    <li className="flex gap-3 pb-3 border-b border-blue-100">
                      <span className="text-red-600 font-bold">👗</span>
                      <div>
                        <p className="font-semibold text-foreground">Category</p>
                        <p className="text-muted-foreground capitalize">{product.category}</p>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-green-600 font-bold">🎨</span>
                      <div>
                        <p className="font-semibold text-foreground">Available Colors</p>
                        <p className="text-muted-foreground">{product.colors.join(', ')}</p>
                      </div>
                    </li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-2xl font-bold mb-6 text-blue-900">Size Information</h3>
                  <ul className="space-y-3">
                    <li className="flex gap-3 pb-3 border-b border-blue-100">
                      <span className="text-purple-600 font-bold">📏</span>
                      <div>
                        <p className="font-semibold text-foreground">Available Sizes</p>
                        <p className="text-muted-foreground">{product.sizes.join(', ')}</p>
                      </div>
                    </li>
                    <li className="flex gap-3 pb-3 border-b border-blue-100">
                      <span className="text-pink-600 font-bold">⭐</span>
                      <div>
                        <p className="font-semibold text-foreground">Customer Rating</p>
                        <p className="text-muted-foreground">{product.rating}/5 stars</p>
                      </div>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-yellow-600 font-bold">💯</span>
                      <div>
                        <p className="font-semibold text-foreground">In Stock</p>
                        <p className="text-muted-foreground">{product.inStock ? '✅ Yes' : '❌ No'}</p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="fabric" className="mt-6">
              <div className="bg-gradient-to-br from-green-50 to-transparent p-8 rounded-xl border-2 border-green-200/30">
                <h3 className="text-2xl font-bold mb-6 text-green-900">Fabric & Care Instructions</h3>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <Leaf className="h-5 w-5 text-green-600" />
                      Material Information
                    </h4>
                    <ul className="space-y-3">
                      <li className="flex gap-2">
                        <span className="text-green-600">✓</span>
                        <div>
                          <p className="font-semibold">Fabric Type</p>
                          <p className="text-sm text-muted-foreground">{product.fabric}</p>
                        </div>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-green-600">✓</span>
                        <div>
                          <p className="font-semibold">Premium Quality</p>
                          <p className="text-sm text-muted-foreground">100% authentic, handwoven</p>
                        </div>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-green-600">✓</span>
                        <div>
                          <p className="font-semibold">Eco-Friendly</p>
                          <p className="text-sm text-muted-foreground">Natural fibers, sustainable</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <Zap className="h-5 w-5 text-amber-600" />
                      Care Instructions
                    </h4>
                    <ul className="space-y-3">
                      {getCareInstructions(product.fabric).map((tip, idx) => (
                        <li key={idx} className="flex gap-2 items-start">
                          <span className="text-amber-600 font-bold">•</span>
                          <span className="text-sm text-muted-foreground">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </TabsContent>


            <TabsContent value="heritage" className="mt-6">
              <div className="bg-gradient-to-br from-orange-50 to-transparent p-8 rounded-xl border-2 border-orange-200/30">
                <h3 className="text-2xl font-bold mb-6 text-orange-900">🏛️ Heritage & Tradition</h3>
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-lg border-l-4 border-orange-500">
                    <h4 className="text-lg font-bold mb-2">Traditional Craftsmanship</h4>
                    <p className="text-muted-foreground">
                      This exquisite piece represents centuries of Indian textile heritage. Each thread is carefully selected and woven by skilled artisans using traditional techniques passed down through generations.
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-lg border-l-4 border-amber-500">
                    <h4 className="text-lg font-bold mb-2">Artisan Community</h4>
                    <p className="text-muted-foreground">
                      By purchasing this product, you support local artisans and help preserve India's rich textile traditions. Your purchase directly benefits the skilled weavers and craftspeople of {product.state}.
                    </p>
                  </div>
                  <div className="bg-white p-6 rounded-lg border-l-4 border-red-500">
                    <h4 className="text-lg font-bold mb-2">Cultural Significance</h4>
                    <p className="text-muted-foreground">
                      {product.state} is renowned for its unique weaving traditions and distinctive textile patterns. This product showcases the region's authentic cultural identity and artistic excellence.
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="bg-orange-50 p-4 rounded-lg text-center">
                      <Users className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                      <p className="font-bold">Artisan Made</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <Award className="h-8 w-8 text-green-600 mx-auto mb-2" />
                      <p className="font-bold">Award Winning</p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="shipping" className="mt-6">
              <div className="bg-gradient-to-br from-blue-50 to-transparent p-8 rounded-xl border-2 border-blue-200/30">
                <h3 className="text-2xl font-bold mb-6 text-blue-900">Shipping & Returns Policy</h3>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <Truck className="h-5 w-5 text-blue-600" />
                      Delivery Information
                    </h4>
                    <ul className="space-y-3">
                      <li className="flex gap-2 pb-3 border-b border-blue-100">
                        <span className="text-blue-600 font-bold">📍</span>
                        <div>
                          <p className="font-semibold">Pan-India Delivery</p>
                          <p className="text-sm text-muted-foreground">5-7 business days</p>
                        </div>
                      </li>
                      <li className="flex gap-2 pb-3 border-b border-blue-100">
                        <span className="text-blue-600 font-bold">🚚</span>
                        <div>
                          <p className="font-semibold">Free Shipping</p>
                          <p className="text-sm text-muted-foreground">Orders above ₹2,999</p>
                        </div>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-blue-600 font-bold">⚡</span>
                        <div>
                          <p className="font-semibold">Express Delivery</p>
                          <p className="text-sm text-muted-foreground">Available for metro cities</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                      <RotateCcw className="h-5 w-5 text-green-600" />
                      Return Policy
                    </h4>
                    <ul className="space-y-3">
                      <li className="flex gap-2 pb-3 border-b border-blue-100">
                        <span className="text-green-600 font-bold">🔄</span>
                        <div>
                          <p className="font-semibold">Easy Returns</p>
                          <p className="text-sm text-muted-foreground">15 days return policy</p>
                        </div>
                      </li>
                      <li className="flex gap-2 pb-3 border-b border-blue-100">
                        <span className="text-green-600 font-bold">🔁</span>
                        <div>
                          <p className="font-semibold">Free Size Exchange</p>
                          <p className="text-sm text-muted-foreground">Hassle-free exchange</p>
                        </div>
                      </li>
                      <li className="flex gap-2">
                        <span className="text-green-600 font-bold">💚</span>
                        <div>
                          <p className="font-semibold">100% Money Back</p>
                          <p className="text-sm text-muted-foreground">If not satisfied</p>
                        </div>
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Divider */}
        <div className="mb-12">
          <div className="h-1 bg-gradient-to-r from-transparent via-orange-400 to-transparent rounded-full"></div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-serif font-bold mb-4 text-center">✨ You May Also Like</h2>
            <p className="text-center text-muted-foreground mb-10 text-lg">Discover similar products from our exclusive collection</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {/* Bottom Decorative Border - Ethnic Pattern */}
        <div className="h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-orange-500 rounded-full mb-8"></div>
      </main>
      <Footer />
    </div>
  )
}
