"use client"

import Link from 'next/link'
import { ProductCard } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { ChevronRight } from 'lucide-react'
import { useStore } from '@/lib/store'

export function FeaturedProducts() {
  const allProducts = useStore((state) => state.products)
  const featured = allProducts.filter((product) => product.isFeatured).slice(0, 8)

  return (
    <section className="py-12 md:py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-2">
              Handpicked for You
            </h2>
            <p className="text-muted-foreground">
              Curated collection of our finest ethnic wear pieces
            </p>
          </div>
          <Link href="/shop">
            <Button variant="outline" className="gap-2">
              View All Products
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {(featured.length > 0 ? featured : allProducts.slice(0, 8)).map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  )
}
