/* ============================================
   HERABELLA — Product Data Store
   ============================================ */

import { supabase } from './supabase.js';

export let products = [];
const { data, error } = await supabase.from('products').select('*');
if (error) {
  console.error('Error fetching products from Supabase:', error);
} else {
  // Normalize: ensure every product has an `images` array
  products = data.map(p => ({
    ...p,
    images: (p.images && p.images.length > 0) ? p.images : [p.image],
  }));
}

export const categories = ['All', 'Silk', 'Satin', 'Cotton', 'Linen', 'Bamboo', 'Cashmere', 'Kids'];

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
    id: 'pyjamas',
    name: 'Pyjamas',
    subtitle: 'Confort & Élégance',
    description: 'Nos ensembles de nuit raffinés, confectionnés dans les plus belles matières pour des nuits luxueuses.',
    productIds: [
      'pink-striped-satin-set', 'flamingo-print-cotton-set', 'cactus-desert-short-set',
      'crimson-triangles-pant-set', 'leopard-print-satin-set', 'lavender-botanicals-pant-set',
      'casablanca-silk-pant-set', 'sage-leaf-bamboo-set', 'sky-blue-leaf-bamboo-set',
      'amethyst-arrows-short-set', 'blush-satin-sleep-set', 'premium-set-add1',
      't-collection', 's-collection', 'y-collection', 'q-collection',
      'o-collection', 'tt-collection', 'u-collection', 'i-collection',
      'n-collection', 'n2-collection', 'n3-collection',
    ],
  },
  {
    id: 'nuisettes',
    name: 'Nuisettes',
    subtitle: 'Séduction & Raffinement',
    description: 'Des pièces délicates et sensuelles, alliant dentelle et soie pour des moments d\'exception.',
    productIds: [
      'midnight-lace-sheer-dress', 'midnight-satin-robe-set',
      'under-c-collection', 'under-d-collection', 'under-n-collection', 'under-r-collection',
    ],
  },
  {
    id: 'pantoufles',
    name: 'Pantoufles',
    subtitle: 'Douceur à Chaque Pas',
    description: 'Des pantoufles ultra-douces pour un confort absolu à la maison.',
    productIds: [
      'warm-steps-grey-slippers', 'premium-charcoal-slippers', 'polar-fleece-beige-slippers',
    ],
  },
  {
    id: 'kids',
    name: 'Enfants',
    subtitle: 'Petits Rêveurs',
    description: 'Une collection adorable et confortable pour les plus petits. Doux, coloré et plein de charme.',
    productIds: [
      'kids-check-pocket-tee', 'kids-polka-dot-marine-tee',
      'kids-bunny-floral-nightdress', 'kids-autumn-fox-tee',
    ],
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
