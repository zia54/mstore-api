export interface MStoreCategoryDef {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  heroImage: string;
  accent: string;
  animationType: 'perfumes' | 'clothing' | 'watches' | 'shoes' | 'electronics' | 'cosmetics';
}

export const MSTORE_6_CATEGORIES: MStoreCategoryDef[] = [
  {
    id: 'cat-perfumes',
    slug: 'perfumes',
    name: 'PERFUMES',
    tagline: 'Signature Oud, Arabic & French-Inspired Elixirs',
    description: 'Luxury men, women & unisex Eau de Parfum, pure oud oils, French-inspired blends, and velvet gift sets.',
    heroImage: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=85',
    accent: '#F5D061',
    animationType: 'perfumes',
  },
  {
    id: 'cat-clothing',
    slug: 'clothing',
    name: 'CLOTHING',
    tagline: 'Couture Formal, Streetwear & Heritage Apparel',
    description: 'Tailored menswear, luxury women’s fashion, premium shirts, jackets, traditional outfits, and seasonal collections.',
    heroImage: 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=85',
    accent: '#E2B857',
    animationType: 'clothing',
  },
  {
    id: 'cat-watches',
    slug: 'watches',
    name: 'WATCHES',
    tagline: 'Precision Horology & Smart Chronographs',
    description: 'Automatic luxury watches, classic dress dials, rugged sports chronographs, minimalist pieces, and smartwatches.',
    heroImage: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85',
    accent: '#D4AF37',
    animationType: 'watches',
  },
  {
    id: 'cat-shoes',
    slug: 'shoes',
    name: 'SHOES',
    tagline: 'Handcrafted Leather, Sneakers & Performance Footwear',
    description: 'Men’s & women’s sneakers, formal oxfords, running shoes, luxury boots, loafers, and everyday silhouettes.',
    heroImage: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=85',
    accent: '#F0C95A',
    animationType: 'shoes',
  },
  {
    id: 'cat-electronics',
    slug: 'electronics',
    name: 'ELECTRONICS',
    tagline: 'Flagship Devices, Audio & Smart Home Tech',
    description: 'Smartphones, wireless earbuds, studio headphones, speakers, power banks, chargers, and futuristic smart gear.',
    heroImage: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=85',
    accent: '#38BDF8',
    animationType: 'electronics',
  },
  {
    id: 'cat-cosmetics',
    slug: 'cosmetics-makeup',
    name: 'COSMETICS & MAKEUP',
    tagline: 'Luxe Beauty, Skincare & Artistry Essentials',
    description: 'Pro makeup kits, velvet lipsticks, foundations, mascaras, eyeliners, skincare serums, brushes, and beauty gift sets.',
    heroImage: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=85',
    accent: '#F472B6',
    animationType: 'cosmetics',
  },
];

const CATEGORY_TITLES: Record<string, string[]> = {
  'cat-perfumes': [
    'Royal Oud Noir EDP', 'Velvet Rose Parisienne', 'Amber Mirage Arabic Oil', 'Imperial Saffron Extrait',
    'Obsidian Leather Cologne', 'White Musk Sanctuary', 'Golden Cedarwood EDP', 'Midnight Jasmine Elixir',
    'Desert Rose Oud Intense', 'Sovereign Vetiver Pour Homme', 'Lumiere Silk Women EDT', 'Black Cardamom Reserve',
    'Royal Gift Set (3x50ml)', 'Smoked Vanilla Luxe EDP', 'Emerald Bergamot Unisex', 'Mystic Sandalwood Pure',
    'Diamond Peony Mist', 'Grand Heritage Oud Collection',
  ],
  'cat-clothing': [
    'Tailored Obsidian Tuxedo Blazer', 'Cashmere Blend Overcoat', 'Royal Silk Formal Shirt', 'Minimalist Pima Cotton Tee',
    'Embroidered Heritage Kurta', 'Structured Leather Biker Jacket', 'Pleated Executive Trousers', 'Velvet Evening Shawl Gown',
    'Merino Wool Turtleneck', 'Sovereign Linen Summer Suit', 'Women’s Satin Draped Dress', 'Heavyweight Luxury Hoodie',
    'Classic Slim Chino Trousers', 'Double-Breasted Wool Coat', 'Festive Gold-Thread Sherwani', 'Oversized Denim Utility Jacket',
    'Crisp Egyptian Cotton Dress Shirt', 'Winter Quilted Puffer Parka',
  ],
  'cat-watches': [
    'Aurelius Tourbillon Gold', 'Chronos Titanium Diver 300m', 'Minimalist Sapphire Mesh', 'Vortex Smart Pro Amoled',
    'Noir Ceramic Chronograph', 'Classic Leather Dress Watch', 'Rose Gold Skeleton Automatic', 'Tactical Solar Sports Watch',
    'Heritage Roman Numeral Quartz', 'Executive Steel Dual-Time', 'Women’s Pearl Dial Bracelet', 'Digital Stealth Matte Black',
    'Emerald Sunburst Automatic', 'Aviation Pilot GMT Master', 'Ultra-Slim Obsidian Minimal', 'Pulse Fitness Smart Watch',
    'Sovereign Gold Bezel Classic', 'Carbon Fiber Racing Chrono',
  ],
  'cat-shoes': [
    'Apex Leather Low Sneakers', 'Obsidian Oxford Formal Shoes', 'Velocity Knit Running Shoes', 'Milano Suede Penny Loafers',
    'Women’s Metallic Stiletto Heels', 'Heritage Chelsea Leather Boots', 'AirGlide Sport Court Trainers', 'Velvet Evening Dress Loafers',
    'CloudFoam Everyday Sneakers', 'Executive Monk Strap Brogues', 'TrailMaster Waterproof Boots', 'Minimalist White Calfskin Sneakers',
    'Women’s Platform Fashion Boots', 'Grand Touring Driving Moc', 'Carbon Plate Marathon Runners', 'Brushed Nubuck Desert Boots',
    'Classic Black Patent Derbies', 'Luxury Knit Slip-On Trainers',
  ],
  'cat-electronics': [
    'Titanium X Pro Smartphone 5G', 'AeroPods ANC Wireless Earbuds', 'StudioMax Over-Ear Headphones', 'Pulse 360 Bluetooth Speaker',
    'GaN 140W Fast Wall Charger', 'MagCore 20,000mAh Power Bank', 'Nova Smart Home Hub Display', 'ProKeys Mechanical Wireless Keyboard',
    'Precision Ergonomic Gaming Mouse', 'UltraWide 4K USB-C Dock', 'Smart LED Ambient Light Bar', 'Titanium Wireless Charging Pad',
    'Acoustic Soundbar Home Theater', 'Pocket Thermal Label Printer', 'Smart Wi-Fi Security Camera 2K', 'Hi-Res DAC Audio Adapter',
    'Foldable Travel MagSafe Stand', 'Creator RGB Studio Mic Kit',
  ],
  'cat-cosmetics': [
    '24-Shade Couture Eyeshadow Kit', 'Velvet Matte Lipstick Trio', 'Silk Glow Liquid Foundation', 'Translucent HD Setting Powder',
    'HyperCurl Waterproof Mascara', 'Precision Ink Winged Eyeliner', '24K Gold Vitamin C Serum', 'Pro 12-Piece Makeup Brush Set',
    'Rose Quartz Hydrating Face Mist', 'Luxury Bridal Beauty Gift Set', 'Satin Finish Liquid Blush', 'Peptide Night Repair Cream',
    'Soft Focus Concealer Palette', 'Brow Sculpt Laminating Gel', 'Diamond Shimmer Lip Gloss Set', 'Niacinamide Pore Refining Toner',
    'Velvet Beauty Blending Sponges', 'Complete Glamour Vanity Box',
  ],
};

const CATEGORY_IMAGES: Record<string, string[]> = {
  'cat-perfumes': [
    'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?auto=format&fit=crop&w=900&q=80',
  ],
  'cat-clothing': [
    'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
  ],
  'cat-watches': [
    'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=900&q=80',
  ],
  'cat-shoes': [
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?auto=format&fit=crop&w=900&q=80',
  ],
  'cat-electronics': [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
  ],
  'cat-cosmetics': [
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=900&q=80',
  ],
};

function slugify(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const MSTORE_108_NEW_PRODUCTS = MSTORE_6_CATEGORIES.flatMap((cat, cIdx) => {
  const titles = CATEGORY_TITLES[cat.id] || [];
  const imgs = CATEGORY_IMAGES[cat.id] || [cat.heroImage];
  return titles.map((name, idx) => {
    const seq = cIdx * 18 + idx + 1;
    const basePrice = cat.slug === 'electronics' ? 12500 + idx * 4200
      : cat.slug === 'watches' ? 14500 + idx * 3500
      : cat.slug === 'shoes' ? 6800 + idx * 1450
      : cat.slug === 'clothing' ? 4900 + idx * 1300
      : cat.slug === 'perfumes' ? 5500 + idx * 1200
      : 2200 + idx * 650;
    const salePrice = Math.round(basePrice * 0.85);
    const id = `mst-${cat.slug}-${String(idx + 1).padStart(2, '0')}`;
    const slug = `${slugify(name)}-${String(idx + 1).padStart(2, '0')}`;
    const mainImg = imgs[idx % imgs.length];
    return {
      id,
      sku: `MST-${cat.slug.slice(0, 3).toUpperCase()}-${String(seq).padStart(3, '0')}`,
      slug,
      name,
      category: cat.name,
      categorySlug: cat.slug,
      subcategory: cat.tagline.split('&')[0].trim(),
      brand: ['M STORE Atelier', 'Aurelius', 'Maison Noir', 'Vortex', 'Valenti', 'Lumiere'][seq % 6],
      ownerType: 'admin',
      sellerName: 'M STORE Official Flagship',
      isDemo: true,
      description: `${name} — Sample/demo catalog item from our official ${cat.name} collection. Crafted for luxury aesthetics, verified quality, and global presentation.`,
      specifications: [
        { label: 'Category', value: cat.name },
        { label: 'Catalog Type', value: 'Verified Demo / Sample Item' },
        { label: 'SKU', value: `MST-${cat.slug.slice(0, 3).toUpperCase()}-${String(seq).padStart(3, '0')}` },
        { label: 'Dispatch', value: 'Insured 24-48h Express' },
        { label: 'Return Policy', value: '7-Day Easy Return & Exchange' },
      ],
      sellingPrice: basePrice,
      discountedPrice: salePrice,
      purchaseCost: Math.round(basePrice * 0.55),
      taxPercent: 2,
      shippingFee: 0,
      stockQuantity: 12 + (seq % 28),
      reorderLevel: 5,
      colors: cat.slug === 'cosmetics-makeup' ? ['Ruby Velvet', 'Nude Silk', 'Rose Glow']
        : cat.slug === 'perfumes' ? ['50ml EDP', '100ml EDP', 'Luxury Gift Box']
        : ['Obsidian Black', 'Champagne Gold', 'Pearl Ivory'],
      sizes: cat.slug === 'clothing' ? ['S', 'M', 'L', 'XL']
        : cat.slug === 'shoes' ? ['40', '41', '42', '43', '44']
        : ['Standard'],
      images: [mainImg, imgs[(idx + 1) % imgs.length]],
      status: 'published',
      placements: {
        homepage: idx < 2,
        featured: idx < 4,
        trending: idx % 2 === 0,
        bestSeller: idx % 3 === 0,
        newArrival: idx < 3,
        exclusive: idx === 0,
      },
      shippingInfo: 'Insured Express Delivery (2-4 Business Days across Pakistan)',
      returnPolicy: '7-Day Hassle-Free Return & Exchange Policy',
      updatedAt: '2026-12-18T15:00:00.000Z',
    };
  });
});
