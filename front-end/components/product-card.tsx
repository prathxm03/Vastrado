"use client"

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useStore } from '@/lib/store'
import { Product } from '@/lib/types'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Heart, Star, ShoppingBag, MapPin } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const router = useRouter()
  const { user, toggleWishlist, isInWishlist, addToCart } = useStore()
  const inWishlist = isInWishlist(product.id)
  const discount = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    if (!user) {
      toast.error('Please log in to add items to your cart', {
        action: {
          label: 'Log In',
          onClick: () => router.push('/login'),
        },
      })
      return
    }
    addToCart(product, product.sizes[0], product.colors[0])
  }

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault()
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


  return (
    <Card className="group overflow-hidden border-0 shadow-md hover:shadow-xl transition-all duration-300 rounded-xl bg-white/60 backdrop-blur-sm">
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-[3/4] overflow-hidden bg-secondary">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {discount && (
              <Badge className="bg-primary text-primary-foreground">
                {discount}% OFF
              </Badge>
            )}
            {product.isFeatured && (
              <Badge variant="secondary">Featured</Badge>
            )}
          </div>

          {/* Wishlist button */}
          <Button
            variant="secondary"
            size="icon"
            className={cn(
              "absolute top-3 right-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
              inWishlist && "opacity-100 bg-primary text-primary-foreground hover:bg-primary/90"
            )}
            onClick={handleWishlist}
          >
            <Heart className={cn("h-4 w-4", inWishlist && "fill-current")} />
          </Button>

          {/* Quick add button */}
          <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-foreground/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
            <Button
              className="w-full"
              onClick={handleAddToCart}
              disabled={!product.inStock}
            >
              <ShoppingBag className="h-4 w-4 mr-2" />
              {product.inStock ? 'Add to Cart' : 'Out of Stock'}
            </Button>
          </div>
        </div>

        <CardContent className="p-4">
          {/* State tag */}
          <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
            <MapPin className="h-3 w-3" />
            <span>{product.state}</span>
          </div>

          {/* Seller / Admin name */}
          {product.sellerName && (
            <div className="text-xs text-muted-foreground mb-2">From: <span className="text-sm text-foreground font-medium">{product.sellerName}</span></div>
          )}

          {/* Name */}
          <h3 className="font-medium text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1 mb-2">
            <Star className="h-4 w-4 fill-chart-4 text-chart-4" />
            <span className="text-sm font-medium">{product.rating}</span>
            <span className="text-xs text-muted-foreground">({product.reviews})</span>
          </div>

          {/* Price with subtle highlight */}
          <div className="mt-1">
            <div className="inline-flex items-baseline gap-3 bg-gradient-to-r from-primary/10 to-transparent rounded-md px-3 py-2">
              <span className="text-lg font-semibold text-primary">₹{product.price.toLocaleString('en-IN')}</span>
              {product.originalPrice && (
                <span className="text-sm text-muted-foreground line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
              )}
              {discount && (
                <Badge className="ml-auto bg-primary/10 text-primary">{discount}%</Badge>
              )}
            </div>

            {/* Sizes (soothing pills) */}
            <div className="flex flex-wrap gap-2 mt-3">
              {product.sizes.slice(0, 4).map((size) => (
                <span key={size} className="text-xs px-2 py-1 bg-gray-100 text-gray-800 rounded-full shadow-sm">{size}</span>
              ))}
              {product.sizes.length > 4 && (
                <span className="text-xs text-muted-foreground">+{product.sizes.length - 4} more</span>
              )}
            </div>
          </div>
        </CardContent>
      </Link>
    </Card>
  )
}
