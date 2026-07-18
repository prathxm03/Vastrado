/**
 * Image Gallery Test Page
 * =======================
 * 
 * This page displays all products with their images for testing
 * 
 * Route: app/image-gallery/page.tsx
 * 
 * Access at: http://localhost:3000/image-gallery
 */

import { ProductImageGallery } from '@/components/product-image-gallery'

export const metadata = {
  title: 'Product Image Gallery - Verification',
  description: 'View all ethnic wear products with local SVG images',
}

export default function ImageGalleryPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <main>
        <ProductImageGallery />
      </main>
    </div>
  )
}
