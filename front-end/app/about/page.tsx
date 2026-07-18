import Link from 'next/link'
import Image from 'next/image'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Heart, Award, Users, Leaf, ArrowRight } from 'lucide-react'

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        {/* Hero */}
        <section className="relative py-20 bg-secondary/30">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">
                Our Story
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                Vastra was born from a deep love for India&apos;s incredible textile heritage. 
                We believe every thread tells a story, every weave carries generations of wisdom, 
                and every garment connects you to the rich tapestry of Indian culture.
              </p>
            </div>
          </div>
        </section>

        {/* Mission */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-2 gap-12 items-center">
              <div className="relative aspect-[4/3] rounded-lg overflow-hidden">
                <Image
                  src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&h=600&fit=crop"
                  alt="Traditional Indian weaving"
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <h2 className="text-3xl font-serif font-bold mb-6">Our Mission</h2>
                <p className="text-muted-foreground mb-4">
                  We are on a mission to bring the finest ethnic wear from every corner of India 
                  to your doorstep. From the intricate Banarasi weaves of Uttar Pradesh to the 
                  stunning Kanchipuram silks of Tamil Nadu, we curate pieces that honor traditional 
                  craftsmanship while meeting modern sensibilities.
                </p>
                <p className="text-muted-foreground mb-6">
                  Every product on Vastra is handpicked, ensuring authenticity, quality, and 
                  fair prices. We work directly with artisans and weavers, creating sustainable 
                  livelihoods while preserving India&apos;s textile heritage.
                </p>
                <Link href="/shop">
                  <Button className="gap-2">
                    Explore Our Collection
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Values */}
        <section className="py-16 bg-secondary/30">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-serif font-bold text-center mb-12">What We Stand For</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <Heart className="h-10 w-10 mx-auto text-primary mb-4" />
                  <h3 className="font-semibold mb-2">Authenticity</h3>
                  <p className="text-sm text-muted-foreground">
                    100% genuine handloom and traditional craftsmanship
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Award className="h-10 w-10 mx-auto text-primary mb-4" />
                  <h3 className="font-semibold mb-2">Quality</h3>
                  <p className="text-sm text-muted-foreground">
                    Premium fabrics and meticulous attention to detail
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Users className="h-10 w-10 mx-auto text-primary mb-4" />
                  <h3 className="font-semibold mb-2">Artisan Support</h3>
                  <p className="text-sm text-muted-foreground">
                    Direct partnerships with local weavers and craftspeople
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 text-center">
                  <Leaf className="h-10 w-10 mx-auto text-primary mb-4" />
                  <h3 className="font-semibold mb-2">Sustainability</h3>
                  <p className="text-sm text-muted-foreground">
                    Eco-friendly practices and sustainable sourcing
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <p className="text-4xl md:text-5xl font-bold text-primary">28+</p>
                <p className="text-muted-foreground">States Covered</p>
              </div>
              <div>
                <p className="text-4xl md:text-5xl font-bold text-primary">1000+</p>
                <p className="text-muted-foreground">Unique Products</p>
              </div>
              <div>
                <p className="text-4xl md:text-5xl font-bold text-primary">500+</p>
                <p className="text-muted-foreground">Artisan Partners</p>
              </div>
              <div>
                <p className="text-4xl md:text-5xl font-bold text-primary">50k+</p>
                <p className="text-muted-foreground">Happy Customers</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 bg-primary text-primary-foreground">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Join the Vastra Family
            </h2>
            <p className="text-primary-foreground/80 mb-8 max-w-xl mx-auto">
              Subscribe to our newsletter for exclusive offers, new arrivals, 
              and stories from across India&apos;s textile heartland.
            </p>
            <Link href="/shop">
              <Button variant="secondary" size="lg">
                Start Shopping
              </Button>
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  )
}
