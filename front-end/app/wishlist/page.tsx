"use client"

import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ProductCard } from '@/components/product-card'
import { useStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Heart, ArrowRight } from 'lucide-react'

export default function WishlistPage() {
  const { wishlist, products } = useStore()
  const wishlistProducts = products.filter((p) => wishlist.includes(p.id))

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-primary">Home</Link>
          {' / '}
          <span className="text-foreground">Wishlist</span>
        </div>

        <h1 className="text-2xl md:text-3xl font-serif font-bold mb-8">
          My Wishlist ({wishlist.length} items)
        </h1>

        {wishlistProducts.length === 0 ? (
          <div className="text-center py-16 max-w-md mx-auto">
            <div className="w-24 h-24 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6">
              <Heart className="h-12 w-12 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-3">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6">
              Save items you love to your wishlist. They&apos;ll be waiting for you here!
            </p>
            <Link href="/shop">
              <Button size="lg" className="gap-2">
                Start Shopping
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {wishlistProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}
