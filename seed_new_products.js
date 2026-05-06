import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

const newProducts = [
  // --- PYJAMAS ---
  {
    id: "pink-striped-satin-set",
    name: "Pink Striped Satin Set",
    category: "Satin",
    price: 125,
    originalPrice: 150,
    image: "/images/a.png",
    images: ["/images/a.png", "/images/a3.png", "/images/a5.png"],
    color: "Pink/White",
    colorHex: "#ffb6c1",
    description: "Classic and elegant pink and white striped satin pajamas. Features a button-down short sleeve top and matching shorts for a comfortable and chic night's sleep.",
    features: ["Premium Satin Blend", "Button-down Front", "Contrast Piping", "Elastic Waistband"],
    sizes: ["S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 124,
    badge: "Bestseller",
    material: "95% Polyester, 5% Spandex",
    care: "Machine wash cold on delicate, lay flat to dry"
  },
  {
    id: "flamingo-print-cotton-set",
    name: "Flamingo Print Cotton Set",
    category: "Cotton",
    price: 95,
    originalPrice: null,
    image: "/images/b.png",
    images: ["/images/b.png", "/images/b1.png", "/images/b3.png", "/images/b4.jpeg", "/images/b5.png", "/images/b6.png", "/images/b7.png"],
    color: "Pink Flamingo",
    colorHex: "#ff99aa",
    description: "A fun and playful pink flamingo print set. Made from soft, breathable cotton, perfect for warm nights and lazy weekend lounging.",
    features: ["100% Breathable Cotton", "Playful Print", "Relaxed Fit", "Short Sleeves"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 210,
    badge: "Épuisé",
    material: "100% Cotton",
    care: "Machine wash warm, tumble dry low"
  },
  {
    id: "cactus-desert-short-set",
    name: "Cactus Desert Short Set",
    category: "Cotton",
    price: 85,
    originalPrice: null,
    image: "/images/d.png",
    images: ["/images/d.png", "/images/d2.jpeg", "/images/d3.jpeg", "/images/d4.png"],
    color: "Pink/Green",
    colorHex: "#e3c7c7",
    description: "Stay cool with our quirky cactus and floral print short set. Lightweight and breezy, designed for maximum comfort during the warmer seasons.",
    features: ["Lightweight Cotton Blend", "Desert Print", "Adjustable Drawstring", "V-Neck Collar"],
    sizes: ["S", "M", "L"],
    rating: 4.7,
    reviews: 88,
    badge: "Épuisé",
    material: "100% Cotton",
    care: "Machine wash cold"
  },
  {
    id: "crimson-triangles-pant-set",
    name: "Crimson Triangles Pant Set",
    category: "Cotton",
    price: 110,
    originalPrice: 135,
    image: "/images/f.png",
    images: ["/images/f.png"],
    color: "Pink/Red",
    colorHex: "#d18c94",
    description: "A modern geometric take on classic pajamas. This soft pink set features a dark red triangle pattern, bringing a touch of contemporary style to your sleepwear.",
    features: ["Soft Touch Cotton", "Geometric Pattern", "Full-length Pants", "Notched Collar"],
    sizes: ["XS", "S", "M", "L"],
    rating: 4.6,
    reviews: 56,
    badge: "Épuisé",
    material: "100% Cotton",
    care: "Machine wash cold, tumble dry low"
  },
  {
    id: "leopard-print-satin-set",
    name: "Leopard Print Satin Set",
    category: "Satin",
    price: 130,
    originalPrice: null,
    image: "/images/g.png",
    images: ["/images/g.png"],
    color: "Leopard",
    colorHex: "#c59b6d",
    description: "Unleash your wild side with our luxurious leopard print satin short set. Glossy, smooth, and incredibly comfortable.",
    features: ["Silky Smooth Finish", "Leopard Print", "Black Piping Details", "Comfortable Fit"],
    sizes: ["S", "M", "L", "XL"],
    rating: 4.9,
    reviews: 142,
    badge: "Trending",
    material: "95% Polyester, 5% Spandex",
    care: "Hand wash recommended"
  },
  {
    id: "lavender-botanicals-pant-set",
    name: "Lavender Botanicals Pant Set",
    category: "Cotton",
    price: 115,
    originalPrice: null,
    image: "/images/j.png",
    images: ["/images/j.png", "/images/l.png"],
    color: "White/Lavender",
    colorHex: "#e6e6fa",
    description: "Breathe in the calm with this delicate lavender botanical print. Designed with long pants and short sleeves for the perfect transitional weather set.",
    features: ["Botanical Print", "Soft Cotton Weave", "Relaxed Trousers", "Chest Pocket"],
    sizes: ["XS", "S", "M", "L"],
    rating: 4.8,
    reviews: 95,
    badge: null,
    material: "100% Cotton",
    care: "Machine wash warm"
  },
  {
    id: "casablanca-silk-pant-set",
    name: "Casablanca Silk Pant Set",
    category: "Silk",
    price: 245,
    originalPrice: 280,
    image: "/images/p1.jpeg",
    images: ["/images/p1.jpeg", "/images/p2.jpeg", "/images/p3.jpeg", "/images/p4.jpeg", "/images/p5.jpeg", "/images/p6.jpeg", "/images/p7.jpeg"],
    color: "Orange/Teal",
    colorHex: "#d97843",
    description: "Travel to exotic locales from the comfort of your bedroom. This premium silk set features a stunning, intricate Casablanca-inspired architectural print.",
    features: ["100% Mulberry Silk", "Vibrant Exotic Print", "Thermoregulating", "Luxurious Drape"],
    sizes: ["S", "M", "L"],
    rating: 5.0,
    reviews: 42,
    badge: "Exclusive",
    material: "100% Mulberry Silk",
    care: "Dry clean only"
  },
  {
    id: "sage-leaf-bamboo-set",
    name: "Sage Leaf Short Set",
    category: "Bamboo",
    price: 105,
    originalPrice: null,
    image: "/images/z.jpeg",
    images: ["/images/z.jpeg"],
    color: "Sage Green",
    colorHex: "#9caf93",
    description: "Ultra-breathable bamboo viscose decorated with a subtle white leaf pattern. Perfect for hot sleepers.",
    features: ["Moisture Wicking Bamboo", "Cooling Fabric", "Leaf Motif", "Elastic Waist"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.7,
    reviews: 118,
    badge: null,
    material: "95% Bamboo Viscose, 5% Spandex",
    care: "Machine wash cold"
  },
  {
    id: "sky-blue-leaf-bamboo-set",
    name: "Sky Blue Leaf Short Set",
    category: "Bamboo",
    price: 250,
    originalPrice: null,
    image: "/images/v.jpeg",
    images: ["/images/v.jpeg"],
    color: "Sky Blue",
    colorHex: "#a8c0d8",
    description: "A serene sky blue variant of our cooling bamboo short set, featuring a delicate white leaf pattern.",
    features: ["Hypoallergenic Bamboo", "Soft Touch", "Breathable", "Relaxed Fit"],
    sizes: ["XS", "S", "M", "L", "XL"],
    rating: 4.8,
    reviews: 76,
    badge: "New",
    material: "95% Bamboo Viscose, 5% Spandex",
    care: "Machine wash cold"
  },
  {
    id: "amethyst-arrows-short-set",
    name: "Amethyst Arrows Short Set",
    category: "Cotton",
    price: 90,
    originalPrice: null,
    image: "/images/x.png",
    images: ["/images/x.png"],
    color: "White/Purple",
    colorHex: "#d5c5e8",
    description: "Crisp white cotton accented with light purple arrow motifs and matching purple piping. Simple, fresh, and comfortable.",
    features: ["Crisp Cotton", "Purple Piping", "Short Sleeves", "Lightweight"],
    sizes: ["S", "M", "L"],
    rating: 4.5,
    reviews: 64,
    badge: "Épuisé",
    material: "100% Cotton",
    care: "Machine wash warm"
  },
  {
    id: "blush-satin-sleep-set",
    name: "Blush Satin Sleep Set",
    category: "Satin",
    price: 140,
    originalPrice: null,
    image: "/images/yy.png",
    images: ["/images/yy.png"],
    color: "Blush Pink",
    colorHex: "#ffdfdf",
    description: "The ultimate pampering experience. This delicate blush pink satin set brings pure luxury to your nighttime routine.",
    features: ["Lustrous Satin", "Soft Blush Tone", "Delicate Lace Trims", "Comfortable Fit"],
    sizes: ["S", "M", "L"],
    rating: 4.9,
    reviews: 135,
    badge: "Bestseller",
    material: "95% Polyester, 5% Spandex",
    care: "Machine wash delicate"
  },

  // --- NUISETTES (Lingerie) ---
  {
    id: "midnight-lace-sheer-dress",
    name: "Midnight Lace Sheer Dress",
    category: "Silk", // Grouping under premium
    price: 85,
    originalPrice: 110,
    image: "/images/Under-a.png",
    images: ["/images/Under-a.png"],
    color: "Black",
    colorHex: "#000000",
    description: "Dare to Dazzle. Unleash your confident and feminine side with our lightweight lace mesh collection. Elegantly detailed for a romantic touch.",
    features: ["Delicate Lace Details", "Sheer & Sexy Mesh", "Thong Included", "Floor Length"],
    sizes: ["One Size"],
    rating: 4.9,
    reviews: 215,
    badge: "Limited Stock",
    material: "Mesh & Lace",
    care: "Hand wash cold only"
  },
  {
    id: "midnight-satin-robe-set",
    name: "Midnight Satin Robe Set",
    category: "Satin",
    price: 165,
    originalPrice: null,
    image: "/images/Under-b.png",
    images: ["/images/Under-b.png"],
    color: "Black",
    colorHex: "#1a1a1a",
    description: "Sleek, mysterious, and beautifully crafted. A stunning black satin robe paired with a matching lace-trimmed bralette and shorts.",
    features: ["3-Piece Set", "Matching Robe", "Lace Accents", "Adjustable Straps"],
    sizes: ["S", "M", "L"],
    rating: 4.8,
    reviews: 178,
    badge: "Exclusive",
    material: "95% Polyester, 5% Spandex",
    care: "Machine wash delicate, hang dry"
  },

  // --- PANTOUFLES (Slippers) ---
  {
    id: "warm-steps-grey-slippers",
    name: "Warm Steps Grey Slippers",
    category: "Cotton", // Grouping under cotton/fabric
    price: 45,
    originalPrice: null,
    image: "/images/sh-a.png",
    images: ["/images/sh-a.png"],
    color: "Grey",
    colorHex: "#808080",
    description: "Warm steps, soft life. Step into comfort every day with our ultra-soft plush wool-like slippers. Your new go-to indoor footwear.",
    features: ["Ultra Soft Wool-like Fabric", "Warm & Cozy", "Non-slip Sole", "Lightweight"],
    sizes: ["One Size Fits Most"],
    rating: 4.7,
    reviews: 340,
    badge: "Bestseller",
    material: "Plush Fabric",
    care: "Spot clean only"
  },
  {
    id: "premium-charcoal-slippers",
    name: "Premium Charcoal Slippers",
    category: "Linen", // Grouping
    price: 55,
    originalPrice: 65,
    image: "/images/Sh-b.png",
    images: ["/images/Sh-b.png"],
    color: "Charcoal",
    colorHex: "#36454f",
    description: "Élégance & confort au quotidien. Premium charcoal slippers offering an elegant design with maximum warmth. Comme à la maison, partout.",
    features: ["Léger et Confortable", "Matières Respirantes", "Semelle Antidérapante", "Design Épuré"],
    sizes: ["One Size Fits Most"],
    rating: 4.8,
    reviews: 185,
    badge: "Sale",
    material: "Premium Wool Blend",
    care: "Spot clean only"
  },
  {
    id: "polar-fleece-beige-slippers",
    name: "Polar Fleece Beige Slippers",
    category: "Cotton",
    price: 50,
    originalPrice: null,
    image: "/images/Sh-c.png",
    images: ["/images/Sh-c.png"],
    color: "Beige Speckled",
    colorHex: "#e2d6c8",
    description: "Confort Polaire. Designed for those ultra-soft moments. Keeps your feet warm even on the coldest winter days.",
    features: ["Douceur Polaire", "Chaleur Garantie", "Légères à Porter", "Semelle Sécurisée"],
    sizes: ["One Size Fits Most"],
    rating: 4.9,
    reviews: 260,
    badge: "Popular",
    material: "Polar Fleece",
    care: "Spot clean only"
  }
];

async function seed() {
  for (const product of newProducts) {
    const productData = {
      ...product,
      images: product.images || [product.image],
    };

    const { error } = await supabase
      .from('products')
      .upsert([productData], { onConflict: 'id' });

    if (error) console.error("Error upserting", product.name, error);
    else console.log("Upserted", product.name);
  }
  console.log("Done seeding products.");
}

seed();
