"use client"

import Link from 'next/link'
import Image from 'next/image'
import { categories } from '@/lib/data'
import { Card } from '@/components/ui/card'

const categoryImages: Record<string, string> = {
  sarees: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&h=500&fit=crop',
  kurtas: 'https://5.imimg.com/data5/SELLER/Default/2022/3/FL/CR/IT/527778/elegant-georgett-saree-1000x1000.jpg',
  lehengas: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=400&h=500&fit=crop',
  suits: 'https://www.royalexport.in/product-img/thumb/hoor-tex-hf-357-ready-to-wear--1759560374.jpg',
  mens: 'https://www.sarahsandeep.com/cdn/shop/products/A7_05136_600x.jpg?v=1637598057',
  accessories: 'https://aunotribeca.com/wp-content/uploads/2023/07/outfit-Accessories.jpg',
}

export function CategoryShowcase() {
  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-3">
            Shop by Category
          </h2>
          <p className="text-muted-foreground">
            Find your perfect ethnic outfit for every occasion
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((category) => (
            <Link key={category.id} href={`/shop?category=${category.id}`}>
              <Card className="group overflow-hidden border-0 shadow-sm hover:shadow-lg transition-all duration-300">
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image
                    src={categoryImages[category.id]}
                    alt={category.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/70 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-4 text-center text-primary-foreground">
                    <h3 className="font-semibold text-lg">{category.name}</h3>
                    <p className="text-sm opacity-90">{category.count} items</p>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
