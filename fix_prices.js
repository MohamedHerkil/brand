import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function fix() {
  // === 1. Update specific product prices ===
  const priceUpdates = [
    { id: 'lavender-botanicals-pant-set', price: 179, originalPrice: null },        // L
    { id: 'cactus-desert-short-set', price: 279, originalPrice: null },              // D
    { id: 'flamingo-print-cotton-set', price: 160, originalPrice: null },            // B
    { id: 'casablanca-silk-pant-set', price: 250, originalPrice: null },             // P
    { id: 'midnight-satin-robe-set', price: 499, originalPrice: null },              // Under-B
    { id: 'pink-striped-satin-set', price: 180, originalPrice: null },               // A
  ];

  for (const update of priceUpdates) {
    const { error } = await supabase
      .from('products')
      .update({ price: update.price, originalPrice: update.originalPrice })
      .eq('id', update.id);
    if (error) console.error(`❌ Error updating ${update.id}:`, error);
    else console.log(`✅ ${update.id} → ${update.price} MAD`);
  }

  // === 2. Fix broken image refs for Product D (d2.jpeg, d3.jpeg don't exist) ===
  const { error: imgErr } = await supabase
    .from('products')
    .update({ images: ['/images/d.png', '/images/d4.png'] })
    .eq('id', 'cactus-desert-short-set');
  if (imgErr) console.error('❌ Error fixing D images:', imgErr);
  else console.log('✅ Product D images fixed → d.png, d4.png');

  // === 3. Set all OTHER products price to 0 (will show "Coming Soon" on frontend) ===
  const pricedIds = priceUpdates.map(u => u.id);
  const { data: allProducts } = await supabase.from('products').select('id, name, price');
  
  const unpricedIds = allProducts
    .filter(p => !pricedIds.includes(p.id))
    .map(p => p.id);

  for (const id of unpricedIds) {
    const { error } = await supabase
      .from('products')
      .update({ price: 0, originalPrice: null, badge: 'Coming Soon' })
      .eq('id', id);
    if (error) console.error(`❌ Error setting ${id} to Coming Soon:`, error);
    else console.log(`🏷️  ${id} → Coming Soon`);
  }

  // === Verify ===
  console.log('\n--- Verification ---');
  const { data: final } = await supabase.from('products').select('id, name, price, badge, images');
  final.forEach(p => console.log(`  ${p.name}: ${p.price} MAD | badge: ${p.badge} | images: ${p.images?.length}`));
}

fix();
