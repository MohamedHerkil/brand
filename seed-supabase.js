import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import fs from 'fs';

dotenv.config();

// We'll replace this with the URL you provide
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  console.error('ERROR: Set VITE_SUPABASE_URL and SUPABASE_SECRET_KEY in your .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseSecretKey);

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

async function seedProducts() {
  if (supabaseUrl === 'YOUR_SUPABASE_URL') {
    console.error('ERROR: Please provide your Supabase URL first.');
    return;
  }

  console.log('Seeding products to Supabase...');
  
  // First, clear existing products (optional, to avoid duplicates)
  const { error: deleteError } = await supabase.from('products').delete().neq('id', 'placeholder');
  if (deleteError) {
    console.warn('Warning: Could not clear existing products (or table is empty). Error:', deleteError.message);
  }

  // Insert new WA RIIIDER products
  const { data, error } = await supabase.from('products').insert(localProducts);
  
  if (error) {
    console.error('Error inserting products:', error);
  } else {
    console.log(`Successfully inserted ${localProducts.length} WA RIIIDER products into Supabase!`);
  }
}

seedProducts();
