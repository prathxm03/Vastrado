"use client"

import Link from 'next/link'
import { seasons, getCurrentSeason } from '@/lib/data'
import { Button } from '@/components/ui/button'
import { ChevronRight } from 'lucide-react'

export function SeasonBanner() {
  const currentSeason = getCurrentSeason()
  const activeSeason = seasons.find((s) => s.id === currentSeason) || seasons[0]

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-secondary via-accent/20 to-secondary py-8 md:py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <span className="inline-block text-4xl mb-2">{activeSeason.icon}</span>
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-2">
              {activeSeason.name}
            </h2>
            <p className="text-muted-foreground">{activeSeason.description}</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-3">
            {seasons.map((season) => (
              <Link key={season.id} href={`/collections/${season.id}`}>
                <Button
                  variant={season.id === currentSeason ? 'default' : 'outline'}
                  className="gap-2"
                >
                  <span>{season.icon}</span>
                  <span className="hidden sm:inline">{season.name}</span>
                  <span className="sm:hidden">{season.name.split(' ')[0]}</span>
                </Button>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 flex justify-center">
          <Link href={`/collections/${currentSeason}`}>
            <Button size="lg" className="gap-2">
              Explore {activeSeason.name}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/10 rounded-full translate-y-1/2 -translate-x-1/2" />
    </section>
  )
}
