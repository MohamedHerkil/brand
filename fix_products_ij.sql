-- Fix: Split product I (j.png) and product J (l.png) into separate products
-- j.png = leopard print (currently wrongly in lavender product images)
-- l.png = lavender botanicals (correct product)

-- 1. Fix the lavender product to only use l.png
UPDATE public.products
SET image = '/images/l.png',
    images = ARRAY['/images/l.png']
WHERE id = 'lavender-botanicals-pant-set';

-- 2. Update the leopard product to also include j.png as an additional image
UPDATE public.products
SET images = ARRAY['/images/g.png', '/images/j.png']
WHERE id = 'leopard-print-satin-set';
