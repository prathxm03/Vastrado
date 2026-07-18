import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Hero } from '@/components/hero'
import { SeasonBanner } from '@/components/season-banner'
import { FeaturedProducts } from '@/components/featured-products'
import { RegionGrid } from '@/components/region-grid'
import { CategoryShowcase } from '@/components/category-showcase'

export default function Home() {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <SeasonBanner />
        <FeaturedProducts />
        <RegionGrid />
        <CategoryShowcase />
        
        {/* Trust badges */}
        <section className="py-12 border-t border-border">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl mb-2">🛡️</div>
                <h3 className="font-semibold mb-1">Authentic Products</h3>
                <p className="text-sm text-muted-foreground">100% genuine handloom</p>
              </div>
              <div>
                <div className="text-3xl mb-2">🚚</div>
                <h3 className="font-semibold mb-1">Free Shipping</h3>
                <p className="text-sm text-muted-foreground">On orders above ₹2,999</p>
              </div>
              <div>
                <div className="text-3xl mb-2">↩️</div>
                <h3 className="font-semibold mb-1">Easy Returns</h3>
                <p className="text-sm text-muted-foreground">15 days return policy</p>
              </div>
              <div>
                <div className="text-3xl mb-2">💳</div>
                <h3 className="font-semibold mb-1">Secure Payment</h3>
                <p className="text-sm text-muted-foreground">100% secure checkout</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
