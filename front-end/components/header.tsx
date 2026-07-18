"use client"

import { useState } from 'react'
import Link from 'next/link'
import { useStore } from '@/lib/store'
import { regions, categories } from '@/lib/data'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu'
import { Badge } from '@/components/ui/badge'
import {
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  MapPin,
  ChevronDown,
  X,
} from 'lucide-react'

export function Header() {
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const { cart, isAuthenticated, user, logout, wishlist } = useStore()
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b border-border">
      {/* Top bar */}
      <div className="bg-primary text-primary-foreground text-sm py-2">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <p className="hidden md:block">Free shipping on orders above ₹2,999</p>
          <p className="md:hidden text-center w-full">Free shipping above ₹2,999</p>
          <div className="hidden md:flex items-center gap-4">
            <Link href="/track-order" className="hover:underline">Track Order</Link>
            <Link href="/help" className="hover:underline">Help</Link>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Mobile menu */}
          <Sheet>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-6 w-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80">
              <nav className="flex flex-col gap-4 mt-8">
                <Link href="/" className="text-2xl font-serif font-bold text-primary mb-4">
                  वस्त्र
                </Link>
                <Link href="/shop" className="text-lg font-medium py-2 border-b border-border">
                  Shop All
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/shop?category=${cat.id}`}
                    className="text-lg py-2 border-b border-border"
                  >
                    {cat.name}
                  </Link>
                ))}
                <div className="mt-4">
                  <p className="font-semibold mb-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4" /> Shop by Region
                  </p>
                  {regions.map((region) => (
                    <Link
                      key={region.id}
                      href={`/shop?region=${region.id}`}
                      className="block py-2 pl-6 text-muted-foreground"
                    >
                      {region.name}
                    </Link>
                  ))}
                </div>
              </nav>
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <span className="text-3xl md:text-4xl font-serif font-extrabold text-primary tracking-tight">वस्त्र</span>
            <span className="hidden sm:block text-sm md:text-base text-muted-foreground">Vastra</span>
          </Link>

          {/* Desktop navigation */}
          <nav className="hidden lg:flex items-center gap-8">
            <Link href="/shop" className="text-base md:text-lg font-medium hover:text-primary transition-colors">
              Shop All
            </Link>
            
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors">
                Categories <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {categories.map((cat) => (
                  <DropdownMenuItem key={cat.id} asChild>
                    <Link href={`/shop?category=${cat.id}`}>
                      {cat.name}
                      <span className="ml-auto text-muted-foreground text-xs">{cat.count}</span>
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-1 text-sm font-medium hover:text-primary transition-colors">
                <MapPin className="h-4 w-4" /> By Region <ChevronDown className="h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64">
                {regions.map((region) => (
                  <div key={region.id}>
                    <DropdownMenuLabel>{region.name}</DropdownMenuLabel>
                    {region.states.map((state) => (
                      <DropdownMenuItem key={state} asChild>
                        <Link href={`/shop?state=${state.toLowerCase().replace(' ', '-')}`}>
                          {state}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                  </div>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <Link href="/collections/wedding" className="text-base md:text-lg font-medium hover:text-primary transition-colors">
              Wedding Collection
            </Link>

            {/* Desktop inline search */}
            <div className="ml-4 hidden md:block">
              <Input
                placeholder="Search sarees, states, designs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64 lg:w-80 text-sm rounded-full shadow-sm border-none focus:ring-2 focus:ring-primary/40"
              />
            </div>

            {/* Primary CTA */}
            <Link href="/shop" className="hidden lg:inline-block">
              <Button className="ml-2" size="sm">
                Shop Now
              </Button>
            </Link>
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2">
            {/* Search */}
            {isSearchOpen ? (
              <div className="absolute inset-x-0 top-full bg-background border-b border-border p-4 md:relative md:inset-auto md:border-none md:p-0">
                <div className="container mx-auto flex items-center gap-2">
                  <Input
                    placeholder="Search for sarees, kurtas, states..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1"
                    autoFocus
                  />
                  <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(false)}>
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="ghost" size="icon" onClick={() => setIsSearchOpen(true)} aria-label="Open search" className="p-2 md:p-3">
                <Search className="h-6 w-6 md:h-7 md:w-7" />
              </Button>
            )}

            {/* Wishlist */}
            <Link href="/wishlist">
              <Button variant="ghost" size="icon" className="relative p-2 md:p-3" aria-label="Wishlist">
                <Heart className="h-6 w-6 md:h-7 md:w-7" />
                {wishlist.length > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-6 w-6 flex items-center justify-center p-0 text-sm">
                    {wishlist.length}
                  </Badge>
                )}
              </Button>
            </Link>

            {/* User icon: link directly to profile when signed-in, to login otherwise */}
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                {user?.role && (user.role === 'admin' || user.role === 'shopkeeper') && (
                  <Link href="/admin">
                    <Button variant="outline" size="sm" className="hidden md:inline-flex">Admin</Button>
                  </Link>
                )}
                <Link href="/profile">
                  <Button variant="ghost" size="icon" className="p-2 md:p-3">
                    <User className="h-6 w-6 md:h-7 md:w-7" />
                  </Button>
                </Link>
              </div>
            ) : (
              <Link href="/login">
                <Button variant="ghost" size="icon" className="p-2 md:p-3">
                  <User className="h-6 w-6 md:h-7 md:w-7" />
                </Button>
              </Link>
            )}

            {/* Cart */}
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative p-2 md:p-3" aria-label="Cart">
                <ShoppingBag className="h-6 w-6 md:h-7 md:w-7" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-6 w-6 flex items-center justify-center p-0 text-sm">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  )
}
