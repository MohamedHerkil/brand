/* ============================================
   WA RIIIDER — Product Data Store
   ============================================ */

import { supabase } from './supabase.js';

// --- Full product catalog (local fallback) ---
const localProducts = [
  {
    id: 'wr-classic-black',
    name: 'Classic Black Tee',
    category: 'Tees',
    price: 280,
    originalPrice: null,
    image: '/images/wr-classic-black.png',
    images: ['/images/wr-classic-black.png'],
    rating: 5.0,
    reviews: 47,
    badge: 'New',
    color: 'Black',
    colorHex: '#1D1D1F',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description: 'The signature WA RIIIDER oversized tee. Premium 280gsm heavyweight cotton, relaxed drop-shoulder fit, and embroidered logo on chest. Built for the bold.',
    features: ['280gsm Heavyweight Cotton', 'Oversized Drop-Shoulder Fit', 'Embroidered Logo', 'Pre-Shrunk Fabric'],
    material: '100% Premium Combed Cotton, 280gsm',
    care: 'Machine wash cold. Tumble dry low. Do not bleach.',
  },
  {
    id: 'wr-smoke-tee',
    name: 'Smoke Edition Tee',
    category: 'Tees',
    price: 250,
    originalPrice: null,
    image: '/images/wr-smoke-tee.png',
    images: ['/images/wr-smoke-tee.png'],
    rating: 4.9,
    reviews: 33,
    badge: 'New',
    color: 'Smoke Grey',
    colorHex: '#4A4A4A',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Muted smoke grey with tonal branding. Same premium heavyweight cotton, same unbeatable fit. Subtle but powerful.',
    features: ['280gsm Heavyweight Cotton', 'Tonal Print Detail', 'Relaxed Fit', 'Reinforced Collar'],
    material: '100% Premium Combed Cotton, 280gsm',
    care: 'Machine wash cold. Hang dry recommended.',
  },
  {
    id: 'wr-white-varsity',
    name: 'White Varsity Tee',
    category: 'Tees',
    price: 250,
    originalPrice: 320,
    image: '/images/wr-white-lookbook.png',
    images: ['/images/wr-white-lookbook.png'],
    rating: 4.8,
    reviews: 28,
    badge: 'Sale',
    color: 'White',
    colorHex: '#F5F5F5',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description: 'Clean white with varsity-inspired graphics. A street essential that goes with everything. Limited drop.',
    features: ['240gsm Cotton', 'Varsity Print', 'Oversized Fit', 'Screen-Printed Graphics'],
    material: '100% Cotton, 240gsm',
    care: 'Machine wash cold inside out. Do not iron on print.',
  },
  {
    id: 'wr-gym-tee',
    name: 'Gym Edition Tee',
    category: 'Tees',
    price: 250,
    originalPrice: null,
    image: '/images/wr-gym.png',
    images: ['/images/wr-gym.png'],
    rating: 4.9,
    reviews: 52,
    badge: 'New',
    color: 'Black',
    colorHex: '#1D1D1F',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Engineered for movement. Moisture-wicking performance blend with bold WA RIIIDER branding. From the gym to the streets.',
    features: ['Performance Blend Fabric', 'Moisture-Wicking', 'Athletic Fit', 'Reflective Logo'],
    material: '92% Cotton, 8% Elastane, 220gsm',
    care: 'Machine wash cold. Do not tumble dry.',
  },
  {
    id: 'wr-duo-black',
    name: 'Duo Pack — Black',
    category: 'Tees',
    price: 450,
    originalPrice: 560,
    image: '/images/wr-duo-black.jpg',
    images: ['/images/wr-duo-black.jpg'],
    rating: 5.0,
    reviews: 19,
    badge: 'Exclusive',
    color: 'Black',
    colorHex: '#1D1D1F',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Two of our signature black tees in one pack. The ultimate everyday essential. Save 110 MAD.',
    features: ['2x Classic Black Tees', 'Premium Value Pack', '280gsm Each', 'Gift-Ready Packaging'],
    material: '100% Premium Combed Cotton, 280gsm',
    care: 'Machine wash cold. Tumble dry low.',
  },
  {
    id: 'wr-oversized-logo',
    name: 'Oversized Logo Tee',
    category: 'Tees',
    price: 290,
    originalPrice: null,
    image: '/images/wr-classic-black.png',
    images: ['/images/wr-classic-black.png'],
    rating: 4.7,
    reviews: 41,
    badge: null,
    color: 'Midnight',
    colorHex: '#0F0A18',
    sizes: ['M', 'L', 'XL', 'XXL'],
    description: 'Oversized cut with bold back logo print. Heavy cotton, dropped shoulders, extra-long body. A WA RIIIDER statement piece.',
    features: ['300gsm Ultra-Heavy Cotton', 'Large Back Print', 'Extra Oversized Fit', 'Ribbed Collar'],
    material: '100% Organic Cotton, 300gsm',
    care: 'Machine wash cold inside out. Do not bleach.',
  },
  {
    id: 'wr-street-black',
    name: 'Street Black Tee',
    category: 'Tees',
    price: 260,
    originalPrice: null,
    image: '/images/wr-smoke-tee.png',
    images: ['/images/wr-smoke-tee.png'],
    rating: 4.8,
    reviews: 36,
    badge: null,
    color: 'Washed Black',
    colorHex: '#2C2C2C',
    sizes: ['S', 'M', 'L', 'XL'],
    description: 'Pre-washed for that lived-in feel from day one. Soft hand feel with minimal branding. Effortlessly cool.',
    features: ['Garment-Washed Finish', 'Vintage Look', 'Soft Hand Feel', 'Minimal Branding'],
    material: '100% Cotton, 250gsm, Garment-Washed',
    care: 'Machine wash cold. Hang dry.',
  },
  {
    id: 'wr-riders-tee',
    name: 'Riders Edition Tee',
    category: 'Tees',
    price: 290,
    originalPrice: null,
    image: '/images/wr-gym.png',
    images: ['/images/wr-gym.png'],
    rating: 5.0,
    reviews: 24,
    badge: 'Premium',
    color: 'Black',
    colorHex: '#1D1D1F',
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    description: 'Limited edition — only 200 made. Features embossed rubber logo patch and satin interior label. For the real riders.',
    features: ['Limited to 200 Pieces', 'Rubber Logo Patch', 'Satin Interior Label', 'Numbered Edition'],
    material: '100% Premium Combed Cotton, 300gsm',
    care: 'Hand wash recommended. Do not tumble dry.',
  },
];

export let products = [...localProducts];

// Try enhancing from Supabase (non-blocking — local data already available)
try {
  const { data, error } = await supabase.from('products').select('*');
  if (!error && data && data.length > 0) {
    products = data.map(p => ({
      ...p,
      images: (p.images && p.images.length > 0) ? p.images : [p.image],
    }));
  }
} catch (err) {
  // Supabase unavailable — local data already loaded above
}

export const categories = ['All', 'Tees', 'Hoodies', 'Joggers', 'Accessories'];

export const sortOptions = [
  { value: 'featured', label: 'Featured' },
  { value: 'price-low', label: 'Price: Low to High' },
  { value: 'price-high', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'newest', label: 'Newest' },
];

/* ============================================
   COLLECTIONS — organise products into groups
   ============================================ */
export const collections = [
  {
    id: 'tees',
    name: 'Tees',
    subtitle: 'Oversized & Bold',
    description: 'Premium heavyweight oversized tees — the WA RIIIDER signature.',
    productIds: [
      'wr-classic-black', 'wr-smoke-tee', 'wr-white-varsity', 'wr-gym-tee',
      'wr-duo-black', 'wr-oversized-logo', 'wr-street-black', 'wr-riders-tee',
    ],
  },
  {
    id: 'hoodies',
    name: 'Hoodies',
    subtitle: 'Heavy & Warm',
    description: 'Thick fleece-lined hoodies for every season — built to last.',
    productIds: [],
  },
  {
    id: 'joggers',
    name: 'Joggers',
    subtitle: 'Move Different',
    description: 'Relaxed fit joggers built for movement and style.',
    productIds: [],
  },
  {
    id: 'accessories',
    name: 'Accessories',
    subtitle: 'Complete the Fit',
    description: 'Caps, bags, socks & gear to finish the look.',
    productIds: [],
  },
];

export function getCollectionProducts(collectionId) {
  const col = collections.find(c => c.id === collectionId);
  if (!col) return [];
  return col.productIds.map(pid => products.find(p => p.id === pid)).filter(Boolean);
}

export function getProductById(id) {
  return products.find(p => p.id === id);
}

export function getProductsByCategory(category) {
  if (category === 'All') return products;
  return products.filter(p => p.category === category);
}

export function sortProducts(productList, sortBy) {
  const sorted = [...productList];
  switch (sortBy) {
    case 'price-low':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-high':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating);
    case 'newest':
      return sorted.sort((a, b) => (b.badge === 'New' ? 1 : 0) - (a.badge === 'New' ? 1 : 0));
    default:
      return sorted;
  }
}
