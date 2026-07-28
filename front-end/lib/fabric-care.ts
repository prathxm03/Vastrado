/**
 * Returns specific care instructions for a given fabric type.
 * Includes sensible generic fallback for any unknown or blended fabrics.
 */
export function getCareInstructions(fabric: string): string[] {
  const normalizedFabric = fabric ? fabric.toLowerCase().trim() : ''

  if (normalizedFabric.includes('silk')) {
    return [
      'Dry clean only to preserve natural shine and gold zari embroidery',
      'Store wrapped in a breathable muslin or cotton cloth away from direct sunlight',
      'Iron on low heat with a protective cloth barrier on the reverse side',
      'Avoid spraying perfume, deodorant, or hairspray directly onto the fabric',
    ]
  }

  if (normalizedFabric.includes('cotton')) {
    return [
      'Hand wash or gentle machine wash in cold water with mild detergent',
      'Wash dark colors separately to prevent dye transfer',
      'Line dry flat in shade; avoid harsh direct sunlight',
      'Iron on medium-to-high heat while slightly damp for a smooth finish',
    ]
  }

  if (normalizedFabric.includes('georgette')) {
    return [
      'Dry clean or gentle hand wash in cold water with mild liquid soap',
      'Squeeze gently without wringing or twisting the sheer fabric',
      'Drip dry in shade on a padded hanger',
      'Steam iron on low setting or use a press cloth',
    ]
  }

  if (normalizedFabric.includes('chanderi')) {
    return [
      'Dry clean recommended to preserve tissue weave and intricate motifs',
      'Store in a cool, dry place wrapped in cotton or muslin fabric',
      'Do not soak for long durations or use harsh stain removers',
      'Iron on low heat on reverse side',
    ]
  }

  if (normalizedFabric.includes('chiffon')) {
    return [
      'Dry clean or very gentle hand wash in cool water',
      'Do not soak, scrub, or wring delicate weave',
      'Air dry flat away from direct heat and sunlight',
      'Steam iron gently on low heat',
    ]
  }

  if (normalizedFabric.includes('velvet')) {
    return [
      'Dry clean only to prevent crushing or matting the pile',
      'Hang on padded, wide hangers in a well-ventilated wardrobe',
      'Steam from the wrong side to refresh texture; never press iron flat',
      'Brush gently with a soft velvet brush in the direction of the nap',
    ]
  }

  if (normalizedFabric.includes('linen')) {
    return [
      'Hand wash or gentle machine wash in lukewarm water',
      'Do not use bleach or chlorine-based brighteners',
      'Air dry flat in shade to maintain natural texture',
      'Iron while damp using steam for best wrinkle removal',
    ]
  }

  // Fallback for any other fabric or blend
  return [
    'Dry clean recommended for traditional embroidered ethnic garments',
    'Store in a cool, dry place away from direct sunlight',
    'Iron on low-to-medium heat on the reverse side of the fabric',
    'Avoid using harsh chemical detergents or bleaching agents',
  ]
}
