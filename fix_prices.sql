-- ============================================
-- Fix Product Prices, Images & Coming Soon
-- Run in Supabase Dashboard → SQL Editor
-- ============================================

-- === 1. Update specific product prices ===

-- Product A (a.png) → 180 MAD
UPDATE public.products SET price = 180, "originalPrice" = NULL WHERE id = 'pink-striped-satin-set';

-- Product B (b.png) → 160 MAD
UPDATE public.products SET price = 160, "originalPrice" = NULL WHERE id = 'flamingo-print-cotton-set';

-- Product D (d.png) → 279 MAD
UPDATE public.products SET price = 279, "originalPrice" = NULL WHERE id = 'cactus-desert-short-set';

-- Product L (l.png) → 179 MAD
UPDATE public.products SET price = 179, "originalPrice" = NULL WHERE id = 'lavender-botanicals-pant-set';

-- Product P (p1.jpeg) → 250 MAD
UPDATE public.products SET price = 250, "originalPrice" = NULL WHERE id = 'casablanca-silk-pant-set';

-- Product Under-B (Under-b.png) → 499 MAD
UPDATE public.products SET price = 499, "originalPrice" = NULL WHERE id = 'midnight-satin-robe-set';

-- === 2. Fix broken image refs for Product D ===
-- d2.jpeg and d3.jpeg don't exist anymore, only d.png and d4.png
UPDATE public.products SET images = ARRAY['/images/d.png', '/images/d4.png'] WHERE id = 'cactus-desert-short-set';

-- === 3. Set all other products to price 0 + "Coming Soon" badge ===
UPDATE public.products 
SET price = 0, "originalPrice" = NULL, badge = 'Coming Soon'
WHERE id NOT IN (
  'pink-striped-satin-set',
  'flamingo-print-cotton-set',
  'cactus-desert-short-set',
  'lavender-botanicals-pant-set',
  'casablanca-silk-pant-set',
  'midnight-satin-robe-set'
);
