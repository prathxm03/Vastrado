"use client"

import React, { useEffect, useState } from 'react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useStore } from '@/lib/store'
import { uploadsApi } from '@/lib/api'
import { Product } from '@/lib/types'
import { INDIAN_STATES, isValidIndianState, isValidColorName, isValidImageUrl } from '@/lib/validation'
import { AlertTriangle, Plus, Image as ImageIcon, Sparkles, Upload, Loader2 } from 'lucide-react'


interface ProductFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product
  onSuccess?: () => void
}

export function ProductFormDialog({
  open,
  onOpenChange,
  product,
  onSuccess,
}: ProductFormDialogProps) {
  const { addProduct, updateProduct } = useStore()
  const isEditMode = !!product

  // Form states
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [originalPrice, setOriginalPrice] = useState('')
  const [image, setImage] = useState('')
  const [category, setCategory] = useState('sarees')
  const [stateName, setStateName] = useState('')
  const [region, setRegion] = useState('north')
  const [description, setDescription] = useState('')
  const [fabric, setFabric] = useState('')
  const [colors, setColors] = useState<string[]>([])
  const [sizes, setSizes] = useState<string[]>([])
  const [inStock, setInStock] = useState(true)
  const [season, setSeason] = useState('')
  const [isFeatured, setIsFeatured] = useState(false)

  // Tag inputs
  const [colorInput, setColorInput] = useState('')
  const [sizeInput, setSizeInput] = useState('')

  // Error and Loading states
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({})
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Image Upload states
  const [isUploadingImage, setIsUploadingImage] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  useEffect(() => {
    setUploadError('')
    if (product) {
      setName(product.name || '')
      setPrice(String(product.price || ''))
      setOriginalPrice(product.originalPrice ? String(product.originalPrice) : '')
      setImage(product.image || '')
      setCategory(product.category || 'sarees')
      setStateName(product.state || '')
      setRegion(product.region || 'north')
      setDescription(product.description || '')
      setFabric(product.fabric || '')
      setColors(product.colors || [])
      setSizes(product.sizes || [])
      setInStock(product.inStock !== false)
      setSeason(product.season || '')
      setIsFeatured(!!product.isFeatured)
      setValidationErrors({})
      setSubmitError('')
    } else {
      setName('')
      setPrice('')
      setOriginalPrice('')
      setImage('')
      setCategory('sarees')
      setStateName('')
      setRegion('north')
      setDescription('')
      setFabric('')
      setColors([])
      setSizes([])
      setInStock(true)
      setSeason('')
      setIsFeatured(false)
      setValidationErrors({})
      setSubmitError('')
    }
  }, [product, open])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError('')
    setIsUploadingImage(true)
    try {
      const res = await uploadsApi.uploadProductImage(file)
      const fullUrl = res.url.startsWith('/') ? `http://localhost:8000${res.url}` : res.url
      setImage(fullUrl)
      if (validationErrors.image) {
        setValidationErrors((prev) => {
          const next = { ...prev }
          delete next.image
          return next
        })
      }
    } catch (err: any) {
      setUploadError(err?.message || 'Failed to upload image')
    } finally {
      setIsUploadingImage(false)
      if (e.target) {
        e.target.value = ''
      }
    }
  }


  // Template Quick Seeder
  const applyTemplate = (type: 'saree' | 'kurta' | 'lehenga') => {
    if (type === 'saree') {
      setName('Banarasi Silk Saree')
      setPrice('4500')
      setOriginalPrice('7500')
      setImage('/products/saree-default.png')
      setCategory('sarees')
      setStateName('Uttar Pradesh')
      setRegion('north')
      setFabric('Pure Katan Silk')
      setColors(['Crimson Red', 'Gold', 'Royal Blue'])
      setSizes(['Free Size'])
      setSeason('festive')
      setDescription('Exquisite handwoven Banarasi saree featuring intricate zari work, traditional paisley motifs, and a rich pallu. Perfect for weddings and festive occasions.')
    } else if (type === 'kurta') {
      setName('Chanderi Cotton Kurta')
      setPrice('1899')
      setOriginalPrice('2999')
      setImage('/products/kurta-default.png')
      setCategory('kurtas')
      setStateName('Madhya Pradesh')
      setRegion('central')
      setFabric('Cotton Silk Blend')
      setColors(['Emerald Green', 'Mustard Yellow'])
      setSizes(['S', 'M', 'L', 'XL'])
      setSeason('summer')
      setDescription('Elegant straight-fit kurta in breathable Chanderi cotton-silk fabric. Detailed with fine thread embroidery on the neckline and side slits.')
    } else if (type === 'lehenga') {
      setName('Phulkari Embroidered Lehenga')
      setPrice('8999')
      setOriginalPrice('14999')
      setImage('/products/lehenga-default.png')
      setCategory('lehengas')
      setStateName('Punjab')
      setRegion('north')
      setFabric('Georgette')
      setColors(['Fuchsia Pink', 'Orange', 'Yellow'])
      setSizes(['M', 'L'])
      setSeason('festive')
      setDescription('Vibrant traditional Lehenga featuring heavy Phulkari geometric embroidery in multi-color silk threads, complete with a matching blouse and border dupatta.')
    }
  }

  const handleAddColor = () => {
    const val = colorInput.trim()
    if (!val) return
    if (!isValidColorName(val)) {
      setValidationErrors((prev) => ({
        ...prev,
        colorInput: 'Please enter a legitimate color name (e.g., Red, Crimson, Gold, Royal Blue)',
      }))
      return
    }
    setValidationErrors((prev) => {
      const next = { ...prev }
      delete next.colorInput
      delete next.colors
      return next
    })
    if (!colors.includes(val)) {
      setColors([...colors, val])
    }
    setColorInput('')
  }

  const handleAddSize = () => {
    const val = sizeInput.trim().toUpperCase()
    if (val && !sizes.includes(val)) {
      setSizes([...sizes, val])
    }
    setSizeInput('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setValidationErrors({})
    setSubmitError('')

    const errors: Record<string, string> = {}
    if (!name.trim()) {
      errors.name = 'Product name is required'
    } else if (name.trim().length < 3) {
      errors.name = 'Product name must be at least 3 characters'
    }

    if (!price.trim()) {
      errors.price = 'Selling price is required'
    } else if (isNaN(Number(price)) || Number(price) <= 0) {
      errors.price = 'Selling price must be a valid number greater than 0'
    }

    if (originalPrice) {
      if (isNaN(Number(originalPrice)) || Number(originalPrice) <= 0) {
        errors.originalPrice = 'Original price must be a valid number'
      } else if (Number(originalPrice) < Number(price)) {
        errors.originalPrice = 'Original price should be greater than or equal to selling price'
      }
    }

    if (!image.trim()) {
      errors.image = 'Image is required. Upload an image or enter a valid URL'
    } else if (!isValidImageUrl(image)) {
      errors.image = 'Please upload an image or provide a real HTTP/HTTPS URL or path (e.g., http://... or /static/...)'
    }

    if (!category.trim()) {
      errors.category = 'Category is required'
    }

    if (!stateName.trim()) {
      errors.state = 'State of Origin is required'
    } else if (!isValidIndianState(stateName)) {
      errors.state = 'Please enter or select a legitimate Indian state or UT (e.g. Maharashtra, Uttar Pradesh, West Bengal)'
    }

    if (!region.trim()) {
      errors.region = 'Region is required'
    }

    if (!description.trim()) {
      errors.description = 'Description is required'
    } else if (description.trim().length < 10) {
      errors.description = 'Description must be at least 10 characters long'
    }

    if (!fabric.trim()) {
      errors.fabric = 'Fabric details are required'
    } else if (fabric.trim().length < 2) {
      errors.fabric = 'Please enter a valid fabric blend (e.g., Pure Silk, Cotton Blend)'
    }

    if (colors.length === 0) {
      errors.colors = 'At least one legitimate color is required (e.g. Red, Gold, Blue)'
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors)
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        name: name.trim(),
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        image: image.trim(),
        category: category.trim(),
        state: stateName.trim(),
        region: region.trim(),
        description: description.trim(),
        fabric: fabric.trim(),
        colors,
        sizes,
        inStock,
        season: season.trim() || undefined,
        isFeatured,
        rating: product ? product.rating : 0,
        reviews: product ? product.reviews : 0,
      }

      if (isEditMode && product) {
        await updateProduct(product.id, payload)
        toast.success('Product updated successfully')
      } else {
        await addProduct(payload as any)
        toast.success('Product added successfully')
      }

      onOpenChange(false)
      if (onSuccess) onSuccess()
    } catch (err: any) {
      setSubmitError(err?.message || 'Failed to save product.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isImageValid = isValidImageUrl(image)


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[95vw] md:w-[60vw] md:max-w-3xl min-w-[320px] md:min-w-[650px] h-[95vh] md:h-[80vh] flex flex-col p-0 overflow-hidden rounded-lg shadow-xl">
        
        {/* Sticky Header */}
        <DialogHeader className="px-6 py-4 border-b flex flex-row items-center justify-between gap-4 shrink-0 bg-background/95 backdrop-blur">
          <div className="text-left">
            <DialogTitle className="text-xl font-serif font-semibold text-foreground">
              {isEditMode ? 'Edit Product' : 'Add New Product'}
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              {isEditMode ? 'Update product description, price, tags, and stock status.' : 'Configure a new product in the store catalog.'}
            </DialogDescription>
          </div>

          {!isEditMode && (
            <div className="flex gap-1.5 items-center text-[11px] border rounded-md p-1.5 bg-secondary/30 shrink-0">
              <span className="font-semibold text-muted-foreground flex gap-0.5 items-center">
                <Sparkles className="h-3 w-3 text-primary" /> Seed:
              </span>
              <button
                type="button"
                onClick={() => applyTemplate('saree')}
                className="px-2 py-0.5 bg-background hover:bg-primary hover:text-primary-foreground rounded border text-xs font-medium transition"
              >
                Saree
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('kurta')}
                className="px-2 py-0.5 bg-background hover:bg-primary hover:text-primary-foreground rounded border text-xs font-medium transition"
              >
                Kurta
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('lehenga')}
                className="px-2 py-0.5 bg-background hover:bg-primary hover:text-primary-foreground rounded border text-xs font-medium transition"
              >
                Lehenga
              </button>
            </div>
          )}
        </DialogHeader>

        {submitError && (
          <div className="mx-6 mt-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-center gap-2 shrink-0">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Scrollable Form Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-left">
          
          {/* Section 1: Basic Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1">
              Basic Info
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold text-muted-foreground">Product Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Banarasi Silk Saree"
                  className={validationErrors.name ? 'border-destructive ring-1 ring-destructive' : ''}
                />
                {validationErrors.name && (
                  <p className="text-[10px] text-destructive font-medium">{validationErrors.name}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="category" className="text-xs font-semibold text-muted-foreground">Category *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger id="category">
                    <SelectValue placeholder="Select Category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sarees">Sarees</SelectItem>
                    <SelectItem value="kurtas">Kurtas</SelectItem>
                    <SelectItem value="lehengas">Lehengas</SelectItem>
                    <SelectItem value="dupattas">Dupattas</SelectItem>
                    <SelectItem value="fabrics">Fabrics</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-semibold text-muted-foreground">Description *</Label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Product design overview and craftsmanship notes..."
                className={`w-full rounded-md border bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring ${
                  validationErrors.description ? 'border-destructive ring-1 ring-destructive' : 'border-input'
                }`}
              />
              {validationErrors.description && (
                <p className="text-[10px] text-destructive font-medium">{validationErrors.description}</p>
              )}
            </div>
          </div>

          {/* Section 2: Pricing */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1">
              Pricing
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="price" className="text-xs font-semibold text-muted-foreground">Selling Price (INR) *</Label>
                <Input
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g., 2999"
                  className={validationErrors.price ? 'border-destructive ring-1 ring-destructive' : ''}
                />
                {validationErrors.price && (
                  <p className="text-[10px] text-destructive font-medium">{validationErrors.price}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="originalPrice" className="text-xs font-semibold text-muted-foreground">Original Price (INR - Optional)</Label>
                <Input
                  id="originalPrice"
                  type="number"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="e.g., 4999"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Details */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1">
              Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="fabric" className="text-xs font-semibold text-muted-foreground">Fabric Blend *</Label>
                <Input
                  id="fabric"
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  placeholder="e.g., Pure Cotton"
                  className={validationErrors.fabric ? 'border-destructive ring-1 ring-destructive' : ''}
                />
                {validationErrors.fabric && (
                  <p className="text-[10px] text-destructive font-medium">{validationErrors.fabric}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="stateName" className="text-xs font-semibold text-muted-foreground">State of Origin *</Label>
                <Input
                  id="stateName"
                  list="indian-states-list"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="e.g., West Bengal, Maharashtra, Uttar Pradesh"
                  className={validationErrors.state ? 'border-destructive ring-1 ring-destructive' : ''}
                />
                <datalist id="indian-states-list">
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st} />
                  ))}
                </datalist>
                {validationErrors.state && (
                  <p className="text-[10px] text-destructive font-medium">{validationErrors.state}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="region" className="text-xs font-semibold text-muted-foreground">Region *</Label>
                <Select value={region} onValueChange={setRegion}>
                  <SelectTrigger id="region">
                    <SelectValue placeholder="Select Region" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="north">North</SelectItem>
                    <SelectItem value="south">South</SelectItem>
                    <SelectItem value="east">East</SelectItem>
                    <SelectItem value="west">West</SelectItem>
                    <SelectItem value="central">Central</SelectItem>
                    <SelectItem value="northeast">Northeast</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              {/* Season */}
              <div className="space-y-1.5">
                <Label htmlFor="season" className="text-xs font-semibold text-muted-foreground">Season (Optional)</Label>
                <Select value={season} onValueChange={setSeason}>
                  <SelectTrigger id="season">
                    <SelectValue placeholder="Select Season" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="summer">Summer</SelectItem>
                    <SelectItem value="winter">Winter</SelectItem>
                    <SelectItem value="monsoon">Monsoon</SelectItem>
                    <SelectItem value="festive">Festive</SelectItem>
                    <SelectItem value="spring">Spring</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Colors */}
              <div className="space-y-1.5 md:col-span-2">
                <Label htmlFor="colorInput" className="text-xs font-semibold text-muted-foreground">Colors (Type and press Enter) *</Label>
                <div className="flex gap-2">
                  <Input
                    id="colorInput"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    placeholder="e.g. Crimson Red, Gold, Navy Blue"
                    className={(validationErrors.colorInput || validationErrors.colors) ? 'border-destructive ring-1 ring-destructive' : ''}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddColor()
                      }
                    }}
                  />
                  <Button type="button" size="icon" variant="outline" onClick={handleAddColor} className="shrink-0">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {validationErrors.colorInput && (
                  <p className="text-[10px] text-destructive font-medium">{validationErrors.colorInput}</p>
                )}
                {validationErrors.colors && (
                  <p className="text-[10px] text-destructive font-medium">{validationErrors.colors}</p>
                )}
              </div>
            </div>

            {colors.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {colors.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 bg-primary/5 text-primary text-xs px-2.5 py-1 rounded-full font-medium border"
                  >
                    {c}
                    <button
                      type="button"
                      onClick={() => setColors(colors.filter((x) => x !== c))}
                      className="hover:text-red-600 font-bold ml-1 text-sm focus:outline-none"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}


            <div className="space-y-1.5">
              <Label htmlFor="sizeInput" className="text-xs font-semibold text-muted-foreground">Sizes (Type and press Enter)</Label>
              <div className="flex gap-2">
                <Input
                  id="sizeInput"
                  value={sizeInput}
                  onChange={(e) => setSizeInput(e.target.value)}
                  placeholder="e.g. XL, Free Size"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      handleAddSize()
                    }
                  }}
                />
                <Button type="button" size="icon" variant="outline" onClick={handleAddSize} className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {sizes.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sizes.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 bg-primary/5 text-primary text-xs px-2.5 py-1 rounded-full font-medium border"
                    >
                      {s}
                      <button
                        type="button"
                        onClick={() => setSizes(sizes.filter((x) => x !== s))}
                        className="hover:text-red-600 font-bold ml-1 text-sm focus:outline-none"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Media */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1">
              Media & Product Image
            </h4>

            {uploadError && (
              <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 text-xs rounded flex items-center gap-2">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              <div className="space-y-3">
                {/* File Upload Button */}
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-muted-foreground">
                    {isEditMode ? 'Change Product Image' : 'Upload Product Image'}
                  </Label>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUploadingImage}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full flex items-center justify-center gap-2 h-10 border-dashed border-2 hover:bg-accent/50"
                    >
                      {isUploadingImage ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-primary" />
                          <span className="text-xs font-medium">Uploading image...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4 text-primary" />
                          <span className="text-xs font-medium">
                            {isEditMode ? 'Upload & Replace Image' : 'Upload Image File (.png, .jpg, .webp)'}
                          </span>
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Max file size: 5MB. Formats: JPG, PNG, WEBP.
                  </p>
                </div>

                {/* Direct Image URL input */}
                <div className="space-y-1.5 pt-1">
                  <Label htmlFor="image" className="text-xs font-semibold text-muted-foreground">
                    Or Enter Image URL *
                  </Label>
                  <Input
                    id="image"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="e.g., /products/saree-blue.png"
                    className={validationErrors.image ? 'border-destructive ring-1 ring-destructive' : ''}
                  />
                  {validationErrors.image && (
                    <p className="text-[10px] text-destructive font-medium">{validationErrors.image}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold text-muted-foreground">Image Preview</Label>
                <div className="relative aspect-video w-full max-w-xs border rounded-lg overflow-hidden bg-muted flex items-center justify-center border-dashed">
                  {isImageValid ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={image}
                      alt="Preview"
                      className="object-cover w-full h-full"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none'
                      }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-4 text-muted-foreground/45 space-y-1.5">
                      <ImageIcon className="h-8 w-8 text-muted-foreground/30 animate-pulse" />
                      <span className="text-[10px] text-center font-medium">No Image Selected</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>


          {/* Section 5: Status */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-primary border-b pb-1">
              Status
            </h4>
            <div className="flex flex-wrap gap-6 items-center p-3 rounded-lg border bg-muted/20">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="inStock"
                  checked={inStock}
                  onCheckedChange={(checked) => setInStock(!!checked)}
                />
                <Label htmlFor="inStock" className="cursor-pointer text-xs font-bold">In Stock</Label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="isFeatured"
                  checked={isFeatured}
                  onCheckedChange={(checked) => setIsFeatured(!!checked)}
                />
                <Label htmlFor="isFeatured" className="cursor-pointer text-xs font-bold">Featured Product</Label>
              </div>
            </div>
          </div>

        </div>

        {/* Sticky Footer */}
        <DialogFooter className="px-6 py-4 border-t flex gap-2 justify-end bg-background shrink-0">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            className="px-6 h-10 hover:bg-secondary/40 font-medium text-xs rounded"
          >
            Cancel
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting} className="px-6 h-10 font-medium text-xs rounded bg-primary text-primary-foreground hover:bg-primary/95">
            {isSubmitting ? 'Saving...' : isEditMode ? 'Save Product' : 'Add Product'}
          </Button>
        </DialogFooter>

      </DialogContent>
    </Dialog>
  )
}
