-- ============================================
-- Add Promo/Sale Prices to Selected Products
-- Run in Supabase Dashboard → SQL Editor
-- ============================================

-- Pink Striped Satin Set: was 220, now 180 (save 40 MAD, ~18% off)
UPDATE public.products 
SET "originalPrice" = 220 
WHERE id = 'pink-striped-satin-set';

-- Cactus Desert Short Set: was 349, now 279 (save 70 MAD, ~20% off)
UPDATE public.products 
SET "originalPrice" = 349 
WHERE id = 'cactus-desert-short-set';

-- Casablanca Silk Pant Set: was 320, now 250 (save 70 MAD, ~22% off)
UPDATE public.products 
SET "originalPrice" = 320 
WHERE id = 'casablanca-silk-pant-set';

-- Midnight Satin Robe Set: was 649, now 499 (save 150 MAD, ~23% off)
UPDATE public.products 
SET "originalPrice" = 649 
WHERE id = 'midnight-satin-robe-set';
