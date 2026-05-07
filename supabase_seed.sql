-- ============================================
-- HERABELLA — Full Product Seed SQL
-- Run this in Supabase Dashboard SQL Editor
-- ============================================

-- Step 0: Ensure images column exists
ALTER TABLE public.products ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}';

-- Step 1: Clear existing products (fresh start)
DELETE FROM public.products;

-- Step 2: Insert all products
INSERT INTO public.products (id, name, category, price, "originalPrice", image, images, color, "colorHex", description, features, sizes, rating, reviews, badge, material, care)
VALUES

-- =============================================
-- PYJAMAS
-- =============================================

('pink-striped-satin-set', 'Pink Striped Satin Set', 'Satin', 0, NULL, '/images/a.png',
  ARRAY['/images/a.png', '/images/a3.png', '/images/a5.png'],
  'Pink/White', '#ffb6c1',
  'Classic and elegant pink and white striped satin pajamas. Features a button-down short sleeve top and matching shorts for a comfortable and chic night''s sleep.',
  ARRAY['Premium Satin Blend', 'Button-down Front', 'Contrast Piping', 'Elastic Waistband'],
  ARRAY['S', 'M', 'L', 'XL'],
  4.8, 124, 'Bestseller', '95% Polyester, 5% Spandex', 'Machine wash cold on delicate, lay flat to dry'),

('flamingo-print-cotton-set', 'Flamingo Print Cotton Set', 'Cotton', 200, NULL, '/images/b.png',
  ARRAY['/images/b.png', '/images/b1.png', '/images/b3.png', '/images/b4.jpeg', '/images/b5.png', '/images/b6.png', '/images/b7.png'],
  'Pink Flamingo', '#ff99aa',
  'A fun and playful pink flamingo print set. Made from soft, breathable cotton, perfect for warm nights and lazy weekend lounging.',
  ARRAY['100% Breathable Cotton', 'Playful Print', 'Relaxed Fit', 'Short Sleeves'],
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  4.9, 210, 'Épuisé', '100% Cotton', 'Machine wash warm, tumble dry low'),

('cactus-desert-short-set', 'Cactus Desert Short Set', 'Cotton', 279, NULL, '/images/d.png',
  ARRAY['/images/d.png', '/images/d2.jpeg', '/images/d3.jpeg', '/images/d4.png'],
  'Pink/Green', '#e3c7c7',
  'Stay cool with our quirky cactus and floral print short set. Lightweight and breezy, designed for maximum comfort during the warmer seasons.',
  ARRAY['Lightweight Cotton Blend', 'Desert Print', 'Adjustable Drawstring', 'V-Neck Collar'],
  ARRAY['S', 'M', 'L'],
  4.7, 88, 'Épuisé', '100% Cotton', 'Machine wash cold'),

('crimson-triangles-pant-set', 'Crimson Triangles Pant Set', 'Cotton', 180, NULL, '/images/f.png',
  ARRAY['/images/f.png'],
  'Pink/Red', '#d18c94',
  'A modern geometric take on classic pajamas. This soft pink set features a dark red triangle pattern, bringing a touch of contemporary style to your sleepwear.',
  ARRAY['Soft Touch Cotton', 'Geometric Pattern', 'Full-length Pants', 'Notched Collar'],
  ARRAY['XS', 'S', 'M', 'L'],
  4.6, 56, 'Épuisé', '100% Cotton', 'Machine wash cold, tumble dry low'),

('leopard-print-satin-set', 'Leopard Print Satin Set', 'Satin', 199, NULL, '/images/g.png',
  ARRAY['/images/g.png', '/images/j.png'],
  'Leopard', '#c59b6d',
  'Unleash your wild side with our luxurious leopard print satin short set. Glossy, smooth, and incredibly comfortable.',
  ARRAY['Silky Smooth Finish', 'Leopard Print', 'Black Piping Details', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  4.9, 142, 'Trending', '95% Polyester, 5% Spandex', 'Hand wash recommended'),

('lavender-botanicals-pant-set', 'Lavender Botanicals Pant Set', 'Cotton', 200, NULL, '/images/l.png',
  ARRAY['/images/l.png'],
  'White/Lavender', '#e6e6fa',
  'Breathe in the calm with this delicate lavender botanical print. Designed with long pants and short sleeves for the perfect transitional weather set.',
  ARRAY['Botanical Print', 'Soft Cotton Weave', 'Relaxed Trousers', 'Chest Pocket'],
  ARRAY['XS', 'S', 'M', 'L'],
  4.8, 95, 'Épuisé', '100% Cotton', 'Machine wash warm'),

('casablanca-silk-pant-set', 'Casablanca Silk Pant Set', 'Silk', 250, NULL, '/images/p1.jpeg',
  ARRAY['/images/p1.jpeg', '/images/p2.jpeg', '/images/p3.jpeg', '/images/p4.jpeg', '/images/p5.jpeg', '/images/p6.jpeg', '/images/p7.jpeg'],
  'Orange/Teal', '#d97843',
  'Travel to exotic locales from the comfort of your bedroom. This premium silk set features a stunning, intricate Casablanca-inspired architectural print.',
  ARRAY['100% Mulberry Silk', 'Vibrant Exotic Print', 'Thermoregulating', 'Luxurious Drape'],
  ARRAY['S', 'M', 'L'],
  5.0, 42, 'Exclusive', '100% Mulberry Silk', 'Dry clean only'),

('sage-leaf-bamboo-set', 'Sage Leaf Short Set', 'Bamboo', 0, NULL, '/images/z.jpeg',
  ARRAY['/images/z.jpeg'],
  'Sage Green', '#9caf93',
  'Ultra-breathable bamboo viscose decorated with a subtle white leaf pattern. Perfect for hot sleepers.',
  ARRAY['Moisture Wicking Bamboo', 'Cooling Fabric', 'Leaf Motif', 'Elastic Waist'],
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  4.7, 118, NULL, '95% Bamboo Viscose, 5% Spandex', 'Machine wash cold'),

('sky-blue-leaf-bamboo-set', 'Sky Blue Leaf Short Set', 'Bamboo', 250, NULL, '/images/v.jpeg',
  ARRAY['/images/v.jpeg'],
  'Sky Blue', '#a8c0d8',
  'A serene sky blue variant of our cooling bamboo short set, featuring a delicate white leaf pattern.',
  ARRAY['Hypoallergenic Bamboo', 'Soft Touch', 'Breathable', 'Relaxed Fit'],
  ARRAY['XS', 'S', 'M', 'L', 'XL'],
  4.8, 76, 'New', '95% Bamboo Viscose, 5% Spandex', 'Machine wash cold'),

('amethyst-arrows-short-set', 'Amethyst Arrows Short Set', 'Cotton', 180, NULL, '/images/x.png',
  ARRAY['/images/x.png'],
  'White/Purple', '#d5c5e8',
  'Crisp white cotton accented with light purple arrow motifs and matching purple piping. Simple, fresh, and comfortable.',
  ARRAY['Crisp Cotton', 'Purple Piping', 'Short Sleeves', 'Lightweight'],
  ARRAY['S', 'M', 'L'],
  4.5, 64, 'Épuisé', '100% Cotton', 'Machine wash warm'),

('blush-satin-sleep-set', 'Blush Satin Sleep Set', 'Satin', 599, NULL, '/images/yy.png',
  ARRAY['/images/yy.png'],
  'Blush Pink', '#ffdfdf',
  'The ultimate pampering experience. This delicate blush pink satin set brings pure luxury to your nighttime routine.',
  ARRAY['Lustrous Satin', 'Soft Blush Tone', 'Delicate Lace Trims', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L'],
  4.9, 135, 'Bestseller', '95% Polyester, 5% Spandex', 'Machine wash delicate'),

-- =============================================
-- NUISETTES (Lingerie)
-- =============================================

('midnight-lace-sheer-dress', 'Midnight Lace Sheer Dress', 'Silk', 150, NULL, '/images/Under-a.png',
  ARRAY['/images/Under-a.png'],
  'Black', '#000000',
  'Dare to Dazzle. Unleash your confident and feminine side with our lightweight lace mesh collection. Elegantly detailed for a romantic touch.',
  ARRAY['Delicate Lace Details', 'Sheer & Sexy Mesh', 'Thong Included', 'Floor Length'],
  ARRAY['One Size'],
  4.9, 215, 'Limited Stock', 'Mesh & Lace', 'Hand wash cold only'),

('midnight-satin-robe-set', 'Midnight Satin Robe Set', 'Satin', 499, NULL, '/images/Under-b.png',
  ARRAY['/images/Under-b.png'],
  'Black', '#1a1a1a',
  'Sleek, mysterious, and beautifully crafted. A stunning black satin robe paired with a matching lace-trimmed bralette and shorts.',
  ARRAY['3-Piece Set', 'Matching Robe', 'Lace Accents', 'Adjustable Straps'],
  ARRAY['S', 'M', 'L'],
  4.8, 178, 'Exclusive', '95% Polyester, 5% Spandex', 'Machine wash delicate, hang dry'),

-- =============================================
-- PANTOUFLES (Slippers)
-- =============================================

('warm-steps-grey-slippers', 'Warm Steps Grey Slippers', 'Cotton', 350, NULL, '/images/sh-a.png',
  ARRAY['/images/sh-a.png'],
  'Grey', '#808080',
  'Warm steps, soft life. Step into comfort every day with our ultra-soft plush wool-like slippers. Your new go-to indoor footwear.',
  ARRAY['Ultra Soft Wool-like Fabric', 'Warm & Cozy', 'Non-slip Sole', 'Lightweight'],
  ARRAY['One Size Fits Most'],
  4.7, 340, 'Bestseller', 'Plush Fabric', 'Spot clean only'),

('premium-charcoal-slippers', 'Premium Charcoal Slippers', 'Linen', 0, NULL, '/images/Sh-b.png',
  ARRAY['/images/Sh-b.png'],
  'Charcoal', '#36454f',
  'Élégance & confort au quotidien. Premium charcoal slippers offering an elegant design with maximum warmth. Comme à la maison, partout.',
  ARRAY['Léger et Confortable', 'Matières Respirantes', 'Semelle Antidérapante', 'Design Épuré'],
  ARRAY['One Size Fits Most'],
  4.8, 185, 'Sale', 'Premium Wool Blend', 'Spot clean only'),

('polar-fleece-beige-slippers', 'Polar Fleece Beige Slippers', 'Cotton', 0, NULL, '/images/Sh-c.png',
  ARRAY['/images/Sh-c.png'],
  'Beige Speckled', '#e2d6c8',
  'Confort Polaire. Designed for those ultra-soft moments. Keeps your feet warm even on the coldest winter days.',
  ARRAY['Douceur Polaire', 'Chaleur Garantie', 'Légères à Porter', 'Semelle Sécurisée'],
  ARRAY['One Size Fits Most'],
  4.9, 260, 'Popular', 'Polar Fleece', 'Spot clean only'),

('premium-set-add1', 'Versailles Silk Lounge Set', 'Silk', 499, 750, '/images/add1.png',
  ARRAY['/images/add1.png'],
  'Multi', '#000000',
  'Exclusive premium pyjama set.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'Offre limitée', 'Silk', 'Dry clean only'),

('under-c-collection', 'Under Noir Silk Set', 'Silk', 499, NULL, '/images/Under-c.png',
  ARRAY['/images/Under-c.png'],
  'Black', '#1a1a1a',
  'Bold and sophisticated. A luxurious black silk set with delicate lace accents for effortless evening elegance.',
  ARRAY['Premium Silk', 'Lace Accents', 'Adjustable Fit', 'Elegant Design'],
  ARRAY['S', 'M', 'L'],
  4.9, 28, 'New', 'Silk & Lace', 'Hand wash cold'),

('under-d-collection', 'Under Opale Dream Set', 'Silk', 499, NULL, '/images/under-d.jpg',
  ARRAY['/images/under-d.jpg'],
  'Ivory', '#f5f0e8',
  'Ethereal and romantic. A delicate ivory ensemble crafted from the finest silk, designed for dreamy nights.',
  ARRAY['100% Silk', 'Romantic Cut', 'Soft Lace Trim', 'Breathable'],
  ARRAY['S', 'M', 'L'],
  5.0, 15, 'New', 'Silk & Lace', 'Hand wash cold'),

('under-n-collection', 'Under Velvet Night Set', 'Satin', 499, NULL, '/images/under-n.jpg',
  ARRAY['/images/under-n.jpg'],
  'Deep Plum', '#4a2040',
  'Mysterious and alluring. A sumptuous satin set in deep velvet tones, perfect for unforgettable evenings.',
  ARRAY['Luxe Satin Finish', 'Deep Color', 'Flattering Silhouette', 'Lace Details'],
  ARRAY['S', 'M', 'L'],
  4.8, 12, 'New', 'Satin & Lace', 'Hand wash cold'),

('under-r-collection', 'Under Rose Blush Set', 'Silk', 499, NULL, '/images/under-r.jpg',
  ARRAY['/images/under-r.jpg'],
  'Rose', '#e8a0b0',
  'Soft and feminine. A blush rose silk set with intricate lace detailing, crafted for pure romantic indulgence.',
  ARRAY['Mulberry Silk', 'Rose Lace Trim', 'Delicate Straps', 'Premium Finish'],
  ARRAY['S', 'M', 'L'],
  4.9, 18, 'New', 'Silk & Lace', 'Hand wash cold'),

('t-collection', 'Toscana Lounge Set', 'Cotton', 280, NULL, '/images/t.jpg',
  ARRAY['/images/t.jpg'],
  'Multi', '#000000',
  'Exclusive new Toscana collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Cotton', 'Machine wash cold'),

('s-collection', 'Sorrento Sleep Set', 'Cotton', 250, NULL, '/images/s.jpg',
  ARRAY['/images/s.jpg'],
  'Multi', '#000000',
  'Exclusive new Sorrento collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Cotton', 'Machine wash cold'),

('y-collection', 'Verona Cotton Set', 'Cotton', 250, NULL, '/images/y.jpg',
  ARRAY['/images/y.jpg'],
  'Multi', '#000000',
  'Exclusive new Verona collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Cotton', 'Machine wash cold'),

('q-collection', 'Milano Classic Set', 'Cotton', 250, NULL, '/images/q.jpg',
  ARRAY['/images/q.jpg'],
  'Multi', '#000000',
  'Exclusive new Milano collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Cotton', 'Machine wash cold'),

('o-collection', 'Olympia Silk Set', 'Silk', 250, NULL, '/images/o.png',
  ARRAY['/images/o.png'],
  'Multi', '#000000',
  'Exclusive new Olympia collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Silk', 'Dry clean only'),

('tt-collection', 'Treviso Silk Sleepwear', 'Silk', 280, NULL, '/images/tt.png',
  ARRAY['/images/tt.png'],
  'Multi', '#000000',
  'Exclusive new Treviso collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Silk', 'Dry clean only'),

('u-collection', 'Umbria Classic Lounge', 'Cotton', 250, NULL, '/images/u.png',
  ARRAY['/images/u.png'],
  'Multi', '#000000',
  'Exclusive new Umbria collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Cotton', 'Machine wash cold'),

('i-collection', 'Imperia Elegance Set', 'Cotton', 290, NULL, '/images/i.png',
  ARRAY['/images/i.png'],
  'Multi', '#000000',
  'Exclusive new Imperia collection.',
  ARRAY['Premium Quality', 'Comfortable Fit'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Cotton', 'Machine wash cold'),

('n-collection', 'Napoli Satin Lounge Set', 'Satin', 399, NULL, '/images/n.png',
  ARRAY['/images/n.png'],
  'Multi', '#000000',
  'Raffinement à l''italienne. Un ensemble lounge en satin doux et fluide, inspiré de l''élégance napolitaine pour des nuits inoubliables.',
  ARRAY['Satin Premium', 'Coupe Fluide', 'Confort Absolu', 'Finitions Soignées'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Satin', 'Machine wash delicate'),

('n2-collection', 'Novara Silk Dream Set', 'Silk', 399, NULL, '/images/n2.png',
  ARRAY['/images/n2.png'],
  'Multi', '#000000',
  'L''art du sommeil luxueux. Un ensemble en soie soyeuse inspiré de la douceur de Novara, pour celles qui ne font aucun compromis sur le style.',
  ARRAY['Soie Luxueuse', 'Toucher Soyeux', 'Design Exclusif', 'Confort Premium'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Silk', 'Hand wash cold'),

('n3-collection', 'Nizza Cotton Comfort Set', 'Cotton', 399, NULL, '/images/n3.png',
  ARRAY['/images/n3.png'],
  'Multi', '#000000',
  'Douceur méditerranéenne. Un ensemble en coton ultra-doux qui allie confort et élégance, inspiré du charme côtier de Nice.',
  ARRAY['Coton Ultra-Doux', 'Respirant', 'Coupe Relaxée', 'Style Méditerranéen'],
  ARRAY['S', 'M', 'L', 'XL'],
  5.0, 10, 'New', 'Cotton', 'Machine wash cold'),

-- =============================================
-- KIDS COLLECTION
-- =============================================

('kids-check-pocket-tee', 'Kids Check Pocket T-Shirt', 'Kids', 129, NULL, '/images/Kids1.png',
  ARRAY['/images/Kids1.png'],
  'Teal', '#008080',
  'Confort quotidien, style sans effort. Un t-shirt parfait pour les petits avec sa poche à carreaux tendance. Doux, respirant et facile à entretenir.',
  ARRAY['100% Coton Doux', 'Poche à Carreaux', 'Tissu Léger', 'Lavable en Machine'],
  ARRAY['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
  4.8, 45, 'New', '100% Cotton', 'Machine wash cold'),

('kids-polka-dot-marine-tee', 'Kids Polka Dot Marine T-Shirt', 'Kids', 129, NULL, '/images/kids2.png',
  ARRAY['/images/kids2.png'],
  'Navy Blue', '#1a2744',
  'Un mélange ludique de pois et de charme marin. Parfait pour le style quotidien et le confort des petits aventuriers.',
  ARRAY['Coton Doux', 'Coupe Confortable', 'Design Marin', 'Qualité Durable'],
  ARRAY['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
  4.9, 62, 'New', '100% Cotton', 'Machine wash cold'),

('kids-bunny-floral-nightdress', 'Kids Bunny Floral Nightdress', 'Kids', 129, NULL, '/images/kids3.png',
  ARRAY['/images/kids3.png'],
  'Rose Pink', '#e8a0b0',
  'Mignon, confortable et irrésistible. Une chemise de nuit douce en coton avec un imprimé lapin et fleurs pour des nuits douces et des rêves enchantés.',
  ARRAY['Coton 100% Doux', 'Imprimé Adorable', 'Col Classique', 'Respirant'],
  ARRAY['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
  4.9, 78, 'Popular', '100% Cotton', 'Machine wash cold'),

('kids-autumn-fox-tee', 'Kids Autumn Fox T-Shirt', 'Kids', 129, NULL, '/images/kids4.png',
  ARRAY['/images/kids4.png'],
  'Sky Blue', '#a8d8e8',
  'La Collection Renard d''Automne. Un t-shirt adorable avec des petits renards, parfait pour les aventuriers en herbe. Doux, durable et plein de charme.',
  ARRAY['Tissu Doux', 'Respirant', 'Qualité Durable', 'Cadeau Parfait'],
  ARRAY['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
  5.0, 34, 'New', '100% Cotton', 'Machine wash cold')

ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  price = EXCLUDED.price,
  "originalPrice" = EXCLUDED."originalPrice",
  image = EXCLUDED.image,
  images = EXCLUDED.images,
  color = EXCLUDED.color,
  "colorHex" = EXCLUDED."colorHex",
  description = EXCLUDED.description,
  features = EXCLUDED.features,
  sizes = EXCLUDED.sizes,
  rating = EXCLUDED.rating,
  reviews = EXCLUDED.reviews,
  badge = EXCLUDED.badge,
  material = EXCLUDED.material,
  care = EXCLUDED.care;
