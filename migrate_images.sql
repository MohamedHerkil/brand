-- Migration: Add images column to products table
-- Run this in Supabase Dashboard SQL Editor

-- Step 1: Add the images column
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}';

-- Step 2: Backfill existing products — copy the single `image` into the `images` array
UPDATE public.products 
SET images = ARRAY[image] 
WHERE images = '{}' OR images IS NULL;
