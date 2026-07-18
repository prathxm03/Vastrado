import { Product } from './types'
import { getProductImagePath } from './image-config'

/**
 * Image path helper
 * Uses local SVG files in /public/products/ for all product images
 */
const img = getProductImagePath

export const regions = [
  {
    id: 'north',
    name: 'North India',
    states: ['Punjab', 'Uttar Pradesh', 'Haryana', 'Himachal Pradesh'],
    image: '/products/Gemini_Generated_Image_a2yv9da2yv9da2yv.png',
  },
  {
    id: 'south',
    name: 'South India',
    states: ['Kerala', 'Tamil Nadu', 'Karnataka', 'Andhra Pradesh', 'Telangana'],
    image: '/products/Gemini_Generated_Image_oolj10oolj10oolj (2).png',
  },
  {
    id: 'east',
    name: 'East India',
    states: ['West Bengal', 'Odisha', 'Bihar', 'Jharkhand', 'Assam'],
    image: '/products/Gemini_Generated_Image_s5zesms5zesms5ze (1).png',
  },
  {
    id: 'west',
    name: 'West India',
    states: ['Gujarat', 'Maharashtra', 'Goa', 'Rajasthan'],
    image: '/products/Gemini_Generated_Image_s5zesms5zesms5ze.png',
  },
]

export const states = [
  { id: 'punjab', name: 'Punjab', region: 'north', specialty: 'Phulkari, Patiala Suits' },
  { id: 'rajasthan', name: 'Rajasthan', region: 'west', specialty: 'Bandhani, Leheriya, Gota Patti' },
  { id: 'uttar-pradesh', name: 'Uttar Pradesh', region: 'north', specialty: 'Chikankari, Banarasi Silk' },
  { id: 'gujarat', name: 'Gujarat', region: 'west', specialty: 'Patola, Bandhani, Kutchi Work' },
  { id: 'maharashtra', name: 'Maharashtra', region: 'west', specialty: 'Paithani, Nauvari Saree' },
  { id: 'west-bengal', name: 'West Bengal', region: 'east', specialty: 'Baluchari, Tant, Jamdani' },
  { id: 'kerala', name: 'Kerala', region: 'south', specialty: 'Kasavu, Kerala Saree' },
  { id: 'tamil-nadu', name: 'Tamil Nadu', region: 'south', specialty: 'Kanchipuram Silk, Chettinad' },
  { id: 'karnataka', name: 'Karnataka', region: 'south', specialty: 'Mysore Silk, Ilkal' },
  { id: 'andhra-pradesh', name: 'Andhra Pradesh', region: 'south', specialty: 'Pochampally, Uppada' },
  { id: 'odisha', name: 'Odisha', region: 'east', specialty: 'Sambalpuri, Bomkai' },
  { id: 'assam', name: 'Assam', region: 'east', specialty: 'Mekhela Chador, Muga Silk' },
]

export const seasons = [
  { id: 'wedding', name: 'Wedding Season', icon: '💒', description: 'Bridal & Wedding Collection' },
  { id: 'diwali', name: 'Diwali Special', icon: '🪔', description: 'Festival of Lights Collection' },
  { id: 'summer', name: 'Summer Collection', icon: '☀️', description: 'Light & Breathable Fabrics' },
  { id: 'monsoon', name: 'Monsoon Edit', icon: '🌧️', description: 'Quick-dry & Easy Care' },
  { id: 'winter', name: 'Winter Festive', icon: '❄️', description: 'Warm & Rich Textures' },
]

export const categories = [
  { id: 'sarees', name: 'Sarees', count: 250 },
  { id: 'kurtas', name: 'Kurtas', count: 180 },
  { id: 'lehengas', name: 'Lehengas', count: 120 },
  { id: 'suits', name: 'Salwar Suits', count: 200 },
  { id: 'mens', name: "Men's Ethnic", count: 150 },
  { id: 'accessories', name: 'Accessories', count: 80 },
]

export const products: Product[] = [
  {
    id: '1',
    name: 'Banarasi Silk Saree',
    price: 15999,
    sellerName: 'Bharat Textiles',
    originalPrice: 19999,
    image: 'https://www.karagiri.com/cdn/shop/files/KINKHAB-1205-1.jpg?v=1711452218',
    category: 'sarees',
    state: 'Uttar Pradesh',
    region: 'north',
    description: 'Handwoven Banarasi silk saree with intricate gold zari work. Perfect for weddings and special occasions.',
    fabric: 'Pure Silk',
    colors: ['Red', 'Maroon', 'Royal Blue', 'Green'],
    sizes: ['Free Size'],
    rating: 4.8,
    reviews: 245,
    inStock: true,
    season: 'wedding',
    isFeatured: true,
  },
  {
    id: '2',
    name: 'Bandhani Dupatta Set',
    price: 8499,
    sellerName: 'Rajwadi Collections',
    originalPrice: 10999,
    image: 'https://assets.myntassets.com/w_360,q_50,,dpr_2,fl_progressive,f_webp/assets/images/2026/MARCH/14/MK2l4DGI_aa6a2ba62a82476b83581bc88967c78d.jpg',
    category: 'suits',
    state: 'Rajasthan',
    region: 'west',
    description: 'Traditional Rajasthani bandhani tie-dye suit with vibrant colors and mirror work.',
    fabric: 'Cotton',
    colors: ['Yellow', 'Orange', 'Pink', 'Red'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    rating: 4.6,
    reviews: 189,
    inStock: true,
    season: 'summer',
    isFeatured: true,
  },
  {
    id: '3',
    name: 'Kanchipuram Silk Saree',
    price: 24999,
    sellerName: 'Kanchi Weaves',
    originalPrice: 29999,
    image: 'https://5.imimg.com/data5/SELLER/Default/2020/9/BQ/UM/AP/2462496/latest-kanchipuram-silk-sarees-2020-500x500.jpeg',
    category: 'sarees',
    state: 'Tamil Nadu',
    region: 'south',
    description: 'Exquisite Kanchipuram silk saree with temple border and rich pallu. A timeless classic.',
    fabric: 'Pure Silk',
    colors: ['Red', 'Gold', 'Green', 'Purple'],
    sizes: ['Free Size'],
    rating: 4.9,
    reviews: 312,
    inStock: true,
    season: 'wedding',
    isFeatured: true,
  },
  
  {
    id: '5',
    name: 'Kerala Kasavu Saree',
    price: 4999,
    sellerName: 'Kerala Looms',
    originalPrice: 6499,
    image: 'https://medias.utsavfashion.com/media/catalog/product/cache/1/small_image/295x/040ec09b1e35df139433887a97daa66f/h/a/handloom-pure-cotton-kerela-kasavu-saree-in-white-v1-spn7521.jpg',
    category: 'sarees',
    state: 'Kerala',
    region: 'south',
    description: 'Classic Kerala kasavu saree with golden border. Perfect for Onam and other occasions.',
    fabric: 'Cotton Silk',
    colors: ['Cream', 'White'],
    sizes: ['Free Size'],
    rating: 4.7,
    reviews: 203,
    inStock: true,
    season: 'summer',
    isFeatured: true,
  },
  
  {
    id: '7',
    name: 'Chikankari Anarkali',
    price: 9499,
    sellerName: 'Lucknowi Studio',
    originalPrice: 11999,
    image: 'https://thakurbai.com/cdn/shop/files/2Y5A3568copy.jpg?v=1682844483&width=1080',
    category: 'kurtas',
    state: 'Uttar Pradesh',
    region: 'north',
    description: 'Elegant Lucknowi Chikankari hand-embroidered Anarkali suit in pure georgette.',
    fabric: 'Georgette',
    colors: ['White', 'Peach', 'Light Blue', 'Mint Green'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    rating: 4.8,
    reviews: 267,
    inStock: true,
    season: 'diwali',
    isFeatured: true,
  },
  
  {
    id: '9',
    name: 'Sambalpuri Cotton Saree',
    price: 3999,
    sellerName: 'Odisha Handlooms',
    originalPrice: 4999,
    image: 'https://i0.wp.com/utkalikaodisha.com/wp-content/uploads/2021/05/UTKALIKA__tribal-body-bandha-sambalpuri-silk-2__silk_set303_bnrs_side1__2022-11-1-13-55-52__1200X1200.jpg?fit=1200%2C1200&ssl=1',
    category: 'sarees',
    state: 'Odisha',
    region: 'east',
    description: 'Handloom Sambalpuri ikat saree with geometric patterns and tribal motifs.',
    fabric: 'Cotton',
    colors: ['Black', 'Red', 'Maroon', 'Navy'],
    sizes: ['Free Size'],
    rating: 4.5,
    reviews: 145,
    inStock: true,
    season: 'summer',
  },
  {
    id: '10',
    name: 'Paithani Silk Saree',
    price: 35999,
    sellerName: 'Paithani House',
    image: 'https://www.ekdhaga.in/cdn/shop/files/1_691d4563-0aa8-469c-9b7f-d314d361cc9d.jpg?v=1687965530',
    category: 'sarees',
    state: 'Maharashtra',
    region: 'west',
    description: 'Authentic Paithani silk saree with peacock motifs and oblique square design.',
    fabric: 'Pure Silk',
    colors: ['Purple', 'Pink', 'Green', 'Red'],
    sizes: ['Free Size'],
    rating: 4.9,
    reviews: 87,
    inStock: true,
    season: 'wedding',
    isFeatured: true,
  },
  {
    id: '11',
    name: 'Baluchari Silk Saree',
    price: 18999,
    sellerName: 'Bengal Weaves',
    image: 'https://weaverstory.com/cdn/shop/products/SRN13027-2_69414656-0691-48a6-8e4d-072d0761f06f.jpg?v=1734786134&width=3000',
    category: 'sarees',
    state: 'West Bengal',
    region: 'east',
    description: 'Traditional Baluchari saree depicting mythological scenes in intricate weave.',
    fabric: 'Pure Silk',
    colors: ['Red', 'Maroon', 'Black', 'Brown'],
    sizes: ['Free Size'],
    rating: 4.8,
    reviews: 134,
    inStock: true,
    season: 'diwali',
  },
  {
    id: '12',
    name: 'Sherwani Set',
    price: 22999,
    sellerName: 'Royal Grooms',
    originalPrice: 27999,
    image: 'https://pictures.kartmax.in/cover/live/1200x1600/quality=8/sites/9s145MyZrWdIAwpU0JYS/product-images/groom_style_cream_raw_silk_shewani_for_wedding_1736322057iw_02.jpg',
    category: 'mens',
    state: 'Uttar Pradesh',
    region: 'north',
    description: 'Royal Lucknowi sherwani with intricate embroidery. Perfect for groom and wedding guests.',
    fabric: 'Silk Blend',
    colors: ['Ivory', 'Gold', 'Maroon', 'Navy'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    rating: 4.7,
    reviews: 198,
    inStock: true,
    season: 'wedding',
    isFeatured: true,
  },
  {
    id: '13',
    name: 'Designer Lehenga',
    price: 45999,
    sellerName: 'Bridal Atelier',
    originalPrice: 55999,
    image: 'https://dollyjstudio.com/cdn/shop/files/1631_2.jpg?v=1753191959&width=1200',
    category: 'lehengas',
    state: 'Rajasthan',
    region: 'west',
    description: 'Stunning bridal lehenga with gota patti work and intricate embroidery.',
    fabric: 'Velvet',
    colors: ['Red', 'Pink', 'Maroon', 'Royal Blue'],
    sizes: ['S', 'M', 'L', 'XL'],
    rating: 4.9,
    reviews: 276,
    inStock: true,
    season: 'wedding',
    isFeatured: true,
  },
  {
    id: '14',
    name: 'Muga Silk Mekhela',
    price: 16999,
    sellerName: 'Assam Silk Co',
    image: 'https://www.anantexports.in/cdn/shop/files/IMG-20240214-WA0345_165c0eb5-bd7a-4aad-88bb-aba224183179.jpg?v=1774789492&width=1500',
    category: 'sarees',
    state: 'Assam',
    region: 'east',
    description: 'Authentic Assamese Muga silk mekhela chador with traditional motifs.',
    fabric: 'Muga Silk',
    colors: ['Golden', 'Red', 'Green'],
    sizes: ['Free Size'],
    rating: 4.7,
    reviews: 112,
    inStock: true,
    season: 'diwali',
  },
  {
    id: '15',
    name: 'Cotton Kurta Pajama',
    price: 2999,
    sellerName: 'Punjabi Crafted',
    originalPrice: 3999,
    image: 'https://seeaash.in/cdn/shop/files/1_0000s_0145_BBL09491.jpg?v=1744621111&width=1200',
    category: 'mens',
    state: 'Punjab',
    region: 'north',
    description: 'Comfortable cotton kurta pajama set perfect for daily wear and casual occasions.',
    fabric: 'Cotton',
    colors: ['White', 'Beige', 'Light Blue', 'Pink'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    rating: 4.4,
    reviews: 234,
    inStock: true,
    season: 'summer',
  },
  {
    id: '16',
    name: 'Pochampally Ikat Saree',
    price: 5999,
    sellerName: 'Telugu Textiles',
    image: 'https://shrus.com/cdn/shop/files/CCS14009_3_2ece0b3c-9488-4632-a475-b88c94e279e2.jpg?v=1716295800&width=2000',
    category: 'sarees',
    state: 'Andhra Pradesh',
    region: 'south',
    description: 'Beautiful Pochampally ikat saree with geometric patterns in vibrant colors.',
    fabric: 'Cotton Silk',
    colors: ['Blue', 'Red', 'Green', 'Yellow'],
    sizes: ['Free Size'],
    rating: 4.6,
    reviews: 167,
    inStock: true,
    season: 'monsoon',
  },
  {
    id: '17',
    name: 'Phulkari Kurta Set',
    price: 7499,
    sellerName: 'Phulkari House',
    originalPrice: 9499,
    image: 'https://static3.azafashions.com/tr:w-450/uploads/product_gallery/1733151624997_1.jpg',
    category: 'kurtas',
    state: 'Punjab',
    region: 'north',
    description: 'Vibrant Phulkari kurta set featuring traditional Punjabi embroidery and floral motifs, perfect for festive occasions.',
    fabric: 'Cotton',
    colors: ['Multicolor', 'Red', 'Yellow', 'Blue'],
    sizes: ['S', 'M', 'L', 'XL'],
    rating: 4.5,
    reviews: 64,
    inStock: true,
    season: 'diwali',
  },
  {
    id: '18',
    name: 'Patola Silk Dupatta',
    price: 12999,
    sellerName: 'Patan Handlooms',
    image: 'https://cdn.swadeshonline.com/v2/patient-paper-41f385/swad-p/wrkr/products/pictures/item/free/resize-w:1440/swadesh/471007346/1/bByoXK_LBw-471007346001_LS.jpg',
    category: 'accessories',
    state: 'Gujarat',
    region: 'west',
    description: 'Exquisite Patola double ikat silk dupatta from Patan with striking geometric motifs and rich colors.',
    fabric: 'Pure Silk',
    colors: ['Red', 'Blue', 'Green', 'Maroon'],
    sizes: ['Free Size'],
    rating: 4.7,
    reviews: 45,
    inStock: true,
    season: 'wedding',
  },
  {
    id: '19',
    name: 'Mysore Silk Saree',
    price: 9999,
    sellerName: 'Mysore Silks',
    image: 'https://www.prashantisarees.com/cdn/shop/files/NIR0016e.jpg?v=1759928891',
    category: 'sarees',
    state: 'Karnataka',
    region: 'south',
    description: 'Elegant Mysore silk saree with a lustrous finish and delicate zari border — a timeless wardrobe classic.',
    fabric: 'Pure Silk',
    colors: ['Gold', 'Purple', 'Maroon'],
    sizes: ['Free Size'],
    rating: 4.6,
    reviews: 90,
    inStock: true,
    season: 'wedding',
  },
]

export const getCurrentSeason = (): string => {
  const month = new Date().getMonth()
  if (month >= 9 && month <= 11) return 'diwali' // Oct-Dec
  if (month >= 0 && month <= 2) return 'winter' // Jan-Mar
  if (month >= 3 && month <= 5) return 'summer' // Apr-Jun
  if (month >= 6 && month <= 8) return 'monsoon' // Jul-Sep
  return 'wedding'
}

export const getProductsByState = (state: string): Product[] => {
  return products.filter((p) => p.state.toLowerCase() === state.toLowerCase())
}

export const getProductsByRegion = (region: string): Product[] => {
  return products.filter((p) => p.region === region)
}

export const getProductsBySeason = (season: string): Product[] => {
  return products.filter((p) => p.season === season)
}

export const getProductsByCategory = (category: string): Product[] => {
  return products.filter((p) => p.category === category)
}

export const getFeaturedProducts = (): Product[] => {
  return products.filter((p) => p.isFeatured)
}

export const searchProducts = (query: string): Product[] => {
  const lowercaseQuery = query.toLowerCase()
  return products.filter(
    (p) =>
      p.name.toLowerCase().includes(lowercaseQuery) ||
      p.description.toLowerCase().includes(lowercaseQuery) ||
      p.state.toLowerCase().includes(lowercaseQuery) ||
      p.fabric.toLowerCase().includes(lowercaseQuery)
  )
}
