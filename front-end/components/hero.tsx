"use client"

import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { ChevronRight, Sparkles } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative min-h-[85vh] flex items-center w-full overflow-hidden">
      {/* Background image with better overlay */}
      <div className="absolute inset-0 z-0">
        <Image
          src="https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1920&h=1080&fit=crop"
          alt="Traditional Indian ethnic wear"
          fill
          className="w-full h-full object-cover object-center"
          priority
        />
        {/* Multi-layered gradient overlay for better text readability and depth */}
        <div className="absolute inset-0 bg-gradient-to-r from-background/98 via-background/75 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/20 to-background/40" />
      </div>

      {/* Decorative elements */}
      <div className="absolute top-20 right-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl opacity-60 z-0" />
      <div className="absolute -bottom-20 left-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-40 z-0" />

      {/* Content */}
      <div className="relative z-10 w-full">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-primary/15 text-primary px-4 py-2.5 rounded-full text-sm font-semibold mb-8 backdrop-blur-sm border border-primary/20 hover:bg-primary/20 transition-colors duration-300">
              <Sparkles className="h-4 w-4" />
              ✨ Celebrating India&apos;s Textile Heritage
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-foreground leading-tight mb-6 tracking-tight">
              Discover the{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient">
                Soul of India
              </span>
              <br />
              <span className="text-foreground">in Every Thread</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-2xl font-light">
              Handpicked ethnic wear from every corner of India. From the vibrant
              <span className="font-semibold text-foreground"> Phulkari of Punjab</span> to the elegant
              <span className="font-semibold text-foreground"> Kanchipuram silks of Tamil Nadu</span>,
              experience the rich diversity of Indian craftsmanship and tradition.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mb-12">
              <Link href="/shop">
                <Button size="lg" className="w-full sm:w-auto gap-2 text-base font-semibold shadow-lg hover:shadow-xl transition-all hover:translate-y-[-2px]">
                  Explore Collection
                  <ChevronRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/collections/wedding">
                <Button size="lg" variant="outline" className="w-full sm:w-auto text-base font-semibold bg-white/10 border-white/30 text-white hover:bg-white/20 backdrop-blur-sm transition-all hover:translate-y-[-2px]">
                  Wedding Collection
                </Button>
              </Link>
            </div>

            {/* Stats with enhanced styling */}
            <div className="grid grid-cols-3 gap-6 md:gap-8">
              <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all duration-300">
                <p className="text-3xl md:text-4xl font-bold text-foreground font-serif">28+</p>
                <p className="text-sm text-muted-foreground font-medium mt-1">States Covered</p>
              </div>
              <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all duration-300">
                <p className="text-3xl md:text-4xl font-bold text-foreground font-serif">1000+</p>
                <p className="text-sm text-muted-foreground font-medium mt-1">Unique Products</p>
              </div>
              <div className="backdrop-blur-sm bg-white/5 border border-white/10 rounded-lg p-4 hover:bg-white/10 transition-all duration-300">
                <p className="text-3xl md:text-4xl font-bold text-foreground font-serif">50k+</p>
                <p className="text-sm text-muted-foreground font-medium mt-1">Happy Customers</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
