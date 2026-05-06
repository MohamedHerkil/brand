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
