import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function fix() {
  // 1. Fix lavender product — remove j.png, keep only l.png
  const { error: err1 } = await supabase
    .from('products')
    .update({ image: '/images/l.png', images: ['/images/l.png'] })
    .eq('id', 'lavender-botanicals-pant-set');

  if (err1) console.error('Error fixing lavender:', err1);
  else console.log('✅ Lavender Botanicals fixed — now uses only l.png');

  // 2. Add j.png to leopard product as additional image
  const { error: err2 } = await supabase
    .from('products')
    .update({ images: ['/images/g.png', '/images/j.png'] })
    .eq('id', 'leopard-print-satin-set');

  if (err2) console.error('Error fixing leopard:', err2);
  else console.log('✅ Leopard Print fixed — now includes j.png as second image');

  // Verify
  const { data } = await supabase
    .from('products')
    .select('id, name, image, images')
    .in('id', ['lavender-botanicals-pant-set', 'leopard-print-satin-set']);

  console.log('\nVerification:');
  data.forEach(p => console.log(`  ${p.name}: image=${p.image}, images=${JSON.stringify(p.images)}`));
}

fix();
