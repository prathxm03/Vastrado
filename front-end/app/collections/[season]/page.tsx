"use client"

import { useParams } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ProductCard } from '@/components/product-card'
import { seasons } from '@/lib/data'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { useStore } from '@/lib/store'

const seasonBanners: Record<string, { image: string; tagline: string }> = {
  wedding: {
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1920&h=600&fit=crop',
    tagline: 'Make your special day unforgettable with our exquisite bridal collection',
  },
  diwali: {
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?w=1920&h=600&fit=crop',
    tagline: 'Illuminate your festivities with stunning ethnic wear',
  },
  summer: {
    image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=1920&h=600&fit=crop',
    tagline: 'Stay cool and stylish with our breathable summer collection',
  },
  monsoon: {
    image: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=1920&h=600&fit=crop',
    tagline: 'Easy-care fabrics perfect for the rainy season',
  },
  winter: {
    image: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=1920&h=600&fit=crop',
    tagline: 'Embrace warmth and elegance with rich winter textures',
  },
}

export default function CollectionPage() {
  const params = useParams()
  const seasonId = params.season as string
  const season = seasons.find((s) => s.id === seasonId)
  const products = useStore((state) => state.products)
  const seasonProducts = products.filter((product) => product.season === seasonId)
  const banner = seasonBanners[seasonId] || seasonBanners.wedding

  if (!season) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold mb-4">Collection Not Found</h1>
          <Link href="/shop">
            <Button>Back to Shop</Button>
          </Link>
        </main>
        <Footer />
      </div>
    )
  }

  // If no products match this season, show featured products
  const displayProducts = seasonProducts.length > 0 ? seasonProducts : products.slice(0, 8)

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Hero Banner */}
        <div className="relative h-[40vh] min-h-[300px] max-h-[500px]">
          <Image
            src={banner.image}
            alt={season.name}
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/40 to-transparent" />
          <div className="absolute inset-0 flex items-center justify-center text-center px-4">
            <div className="max-w-2xl">
              <span className="text-5xl mb-4 block">{season.icon}</span>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-primary-foreground mb-4">
                {season.name}
              </h1>
              <p className="text-lg md:text-xl text-primary-foreground/90">
                {banner.tagline}
              </p>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <Link href="/" className="hover:text-primary">Home</Link>
            {' / '}
            <span className="text-foreground">{season.name}</span>
          </div>

          {/* Season navigation */}
          <div className="flex flex-wrap gap-3 mb-8">
            {seasons.map((s) => (
              <Link key={s.id} href={`/collections/${s.id}`}>
                <Button
                  variant={s.id === seasonId ? 'default' : 'outline'}
                  className="gap-2"
                >
                  <span>{s.icon}</span>
                  {s.name}
                </Button>
              </Link>
            ))}
          </div>

          {/* Description */}
          <div className="bg-secondary/50 rounded-lg p-6 mb-8">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">{season.description}</h2>
            </div>
            <p className="text-muted-foreground">
              Discover our carefully curated collection of ethnic wear perfect for {season.name.toLowerCase()}.
              Each piece is selected to help you look your best during this special time.
            </p>
          </div>

          {/* Products Grid */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-serif font-bold">
                {displayProducts.length} Products
              </h2>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {displayProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>

          {/* Back to shop */}
          <div className="text-center">
            <Link href="/shop">
              <Button variant="outline" className="gap-2">
                <ArrowLeft className="h-4 w-4" />
                View All Products
              </Button>
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
