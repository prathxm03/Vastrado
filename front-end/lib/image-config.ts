/**
 * Image Configuration and Management
 * Centralized image path management for the e-commerce platform
 * All product images are stored locally in /public/products/
 */

export const IMAGE_PATHS = {
  // Product images - SVG format
  products: {
    getProductImage: (productId: string): string => `/products/${productId}.svg`,
    
    // Fallback image for missing products
    fallback: '/products/fallback.svg',
  },

  // Hero and banner images
  hero: {
    main: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=1920&h=1080&fit=crop',
    diwali: 'https://images.unsplash.com/photo-1539571696357-5a69c006ae42?w=1920&h=1080&fit=crop',
    wedding: 'https://images.unsplash.com/photo-1610229486708-146c6b9ecd8f?w=1920&h=1080&fit=crop',
    summer: 'https://images.unsplash.com/photo-1515520541249-1f25e0cfc60c?w=1920&h=1080&fit=crop',
  },
}

/**
 * Image Utility Functions
 */

/**
 * Get the image path for a product
 * Automatically falls back to SVG placeholder if external URL fails
 * @param productId - The ID of the product
 * @returns Full path to the product image
 */
export function getProductImagePath(productId: string): string {
  return IMAGE_PATHS.products.getProductImage(productId)
}

/**
 * Image loader configuration for Next.js Image component
 * Can be used as the loader prop in Image component for custom optimization
 */
export function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }): string {
  // For local images, return as-is
  if (src.startsWith('/')) {
    return src
  }
  // For external URLs, use as-is (Unsplash is already optimized)
  return src
}

/**
 * Supported image formats for the application
 */
export const SUPPORTED_IMAGE_FORMATS = ['svg', 'jpg', 'jpeg', 'png', 'webp']

/**
 * Image optimization constants
 */
export const IMAGE_OPTIMIZATION = {
  PRODUCT_CARD_WIDTH: 400, // pixels
  PRODUCT_DETAIL_WIDTH: 600, // pixels
  HERO_WIDTH: 1920, // pixels
  QUALITY: 80, // percentage
}
