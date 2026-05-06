-- ============================================
-- HERABELLA — Update Kids Collection Prices
-- Run this in Supabase Dashboard SQL Editor
-- ============================================

UPDATE public.products
SET price = 129
WHERE category = 'Kids';
