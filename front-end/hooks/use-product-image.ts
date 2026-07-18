/**
 * useProductImage Hook
 * ====================
 * Custom hook for handling product images with fallback support
 * 
 * Usage:
 * const imageUrl = useProductImage('1')
 */

import { useMemo } from 'react'
import { getProductImagePath } from '@/lib/image-config'

interface UseProductImageOptions {
  fallbackToPlaceholder?: boolean
}

/**
 * Hook to safely get product image paths with fallback support
 * @param productId - The product ID
 * @param options - Configuration options
 * @returns Image path string
 */
export function useProductImage(
  productId: string,
  options: UseProductImageOptions = {}
): string {
  const { fallbackToPlaceholder = true } = options

  return useMemo(() => {
    if (!productId) {
      return fallbackToPlaceholder ? '/products/fallback.svg' : ''
    }

    try {
      return getProductImagePath(productId)
    } catch (error) {
      console.warn(`Failed to get image for product ${productId}`, error)
      return fallbackToPlaceholder ? '/products/fallback.svg' : ''
    }
  }, [productId, fallbackToPlaceholder])
}

/**
 * Hook to get multiple product images
 * @param productIds - Array of product IDs
 * @returns Array of image paths
 */
export function useProductImages(productIds: string[]): string[] {
  return useMemo(() => {
    return productIds.map((id) => getProductImagePath(id))
  }, [productIds])
}

/**
 * Hook to validate if product image exists
 * @param productId - The product ID
 * @returns Boolean indicating if image exists
 */
export function useProductImageExists(productId: string): boolean {
  return useMemo(() => {
    if (!productId) return false
    
    try {
      const imagePath = getProductImagePath(productId)
      return !!imagePath
    } catch {
      return false
    }
  }, [productId])
}

export default useProductImage
