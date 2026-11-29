'use client';
import React, { useEffect, useState } from 'react';

type Product = {
  id: string;
  title: string;
  category: string;
  price: number;
  oldPrice: number;
  rating: number;
  reviews: number;
  vendor: string;
  packaging: 'Verified Sealed Box' | 'Luxury Gift Wrap' | 'Express Tamper-Proof';
  stock: number;
  image: string;
  badge: string;
};

const CATEGORIES = [
  'All Portions',
  "Men's Fashion & Apparel",
  "Women's Fashion & Couture",
  'Electronics & Smart Gadgets',
  'Branded Shoes & Sneakers',
  'Daily Essentials & Groceries',
  'Luxury Watches & Jewelry',
  'Perfumes & Personal Care',
  'Home & Kitchen Appliances',
];

const CATALOG_MATRIX: Record<string, { items: string[]; imgs: string[]; base: number; step: number; vendor: string }> = {
  "Men's Fashion & Apparel": {
    items: [
      'Royal Cashmere Overcoat', 'Tailored Oxford Formal Blazer', 'Egyptian Cotton Festive Kurta', 'Merino Wool Crewneck Sweater',
      'Executive Charcoal Waistcoat', 'Selvedge Slim Fit Denim Jeans', 'Italian Linen Summer Shirt', 'Quilted Suede Bomber Jacket',
      'Classic Pique Polo T-Shirt', 'Three-Piece Wedding Tuxedo', 'Handwoven Boski Shalwar Suit', 'Double-Breasted Trench Coat',
      'Ribbed Cotton Henley Tee', 'Pleated Tailored Dress Trousers', 'Cashmere Scarf & Gloves Set', 'Heritage Embroidered Sherwani',
      'Lightweight Windbreaker Jacket', 'Stretch Chino Office Pants', 'Pure Silk Formal Necktie Set', 'Winter Thermal Fleece Hoodie'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80',
      'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80',
      'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80',
      'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=600&q=80',
      'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=600&q=80'
    ],
    base: 4800,
    step: 750,
    vendor: 'Aurelia Men Flagship'
  },
  "Women's Fashion & Couture": {
    items: [
      'Italian Silk Evening Gown', 'Embroidered Pashmina Velvet Shawl', 'Chiffon Festive Three-Piece Suit', 'Belted Camel Wool Trench Coat',
      'Royal Banarasi Silk Saree', 'Cashmere Winter Cape Wrap', 'Organza Bridal Dupatta Ensemble', 'Pleated Satin Midi Skirt',
      'Handcrafted Zardozi Formal Shirt', 'Tailored Linen Co-Ord Set', 'Pearl Embellished Party Clutch', 'Floral Georgette Maxi Dress',
      'Raw Silk Embroidered Trouser Suit', 'Soft Knit Turtleneck Sweater', 'Velvet Evening Kaftan Dress', 'Printed Lawn Summer Collection',
      'Structured Office Blazer Suit', 'Chanderi Silk Festive Kurti', 'Swarovski Crystal Hijab Pin Set', 'Designer Bridal Lehnga Choli'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80',
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80',
      'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80',
      'https://images.unsplash.com/photo-1550614000-4895a10e1bfd?w=600&q=80'
    ],
    base: 5900,
    step: 920,
    vendor: 'Zoya Couture Studio'
  },
  'Electronics & Smart Gadgets': {
    items: [
      'Studio ANC Wireless Headphones', 'UltraBook Pro 16 Workstation', 'Flagship 5G OLED Smartphone', 'MagSafe Titanium Power Bank 20K',
      'Mechanical RGB Gaming Keyboard', '4K Ultra HD Wi-Fi Security Cam', 'Active Noise Cancelling Earbuds', 'Smart AMOLED Fitness Watch',
      'Portable Bluetooth Party Speaker', 'USB-C 10-in-1 Thunderbolt Hub', '4K HDR Streaming Media Box', 'Ergonomic Wireless Vertical Mouse',
      'GaN 100W Fast Wall Charger', '14-Inch Portable FHD Monitor', 'Smart Wi-Fi LED Ambient Strip', 'Noise-Isolating Podcast Mic',
      'High-Speed NVMe 2TB SSD Drive', 'Foldable 3-in-1 Wireless Stand', 'Smart Digital Door Lock Pro', 'Mini Pocket Laser Projector'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80',
      'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&q=80',
      'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80'
    ],
    base: 14500,
    step: 2100,
    vendor: 'TechVault Official'
  },
  'Branded Shoes & Sneakers': {
    items: [
      'AirStride Carbon Running Sneakers', 'Handcrafted Italian Leather Loafers', 'Urban High-Top Court Trainers', 'Suede Chelsea Formal Boots',
      'CloudFoam Marathon Runners', 'Classic Oxford Executive Dress Shoes', 'Breathable Mesh Gym Trainers', 'Monk Strap Calfskin Leather Shoes',
      'Retro Low-Top Street Sneakers', 'Waterproof Trail Hiking Boots', 'Cushioned Daily Walking Slip-Ons', 'Peshawari Handstitched Chappal',
      'Women Block Heel Evening Sandals', 'Luxury Velvet Driving Moccasins', 'Canvas Vulcanized Skate Shoes', 'Orthopedic Memory Foam Sneakers',
      'Pointed Toe Stiletto Pumps', 'All-Terrain Trekking Sandals', 'Limited Edition Gold Trim Runners', 'Kids Light-Up Sport Trainers'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80',
      'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80',
      'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80',
      'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=80',
      'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&q=80'
    ],
    base: 7200,
    step: 850,
    vendor: 'Veloce Branded Footwear'
  },
  'Daily Essentials & Groceries': {
    items: [
      'Extra Virgin Olive Oil 1L Tin', 'Himalayan Pink Salt & Spice Caddy', 'Roasted Arabica Coffee Beans 500g', 'Pure Sidr Mountain Honey Jar',
      'Family Hygiene & Care Mega Box', 'Vacuum Insulated Steel Flask 1L', 'Organic Almonds & Walnuts Pack', 'Premium Basmati Super Kernel 5kg',
      'Cold-Pressed Coconut Oil 500ml', 'Green Tea & Herbal Infusion Box', 'Eco-Friendly Bamboo Tissue Pack', 'Multivitamin Daily Wellness Jar',
      'Natural Shea Butter Hand Wash', 'Airtight Glass Pantry Jar Set', 'Imported Dark Chocolate Assortment', 'Organic Chia & Flax Seeds Pack',
      'Antibacterial Kitchen Wipes Tub', 'Pure Desi Ghee Glass Jar 1kg', 'Travel First-Aid Emergency Kit', 'Stainless Steel Lunch Bento Box'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80',
      'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80',
      'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80',
      'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&q=80',
      'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&q=80'
    ],
    base: 1450,
    step: 320,
    vendor: 'M Store Daily Mart'
  },
  'Luxury Watches & Jewelry': {
    items: [
      'Geneva Chronograph Gold Edition', 'Sapphire Automatic Skeleton Watch', '18K Gold Plated Cuff Bracelet', 'Classic Leather Strap Dress Watch',
      'Solitaire Cubic Zirconia Pendant', 'Diver 300M Ceramic Bezel Watch', 'Rose Gold Mesh Ladies Timepiece', 'Sterling Silver Signet Ring',
      'Dual-Time GMT Executive Watch', 'Pearl Drop Bridal Earrings Set', 'Titanium Minimalist Field Watch', 'Tennis Diamond Cut Bracelet',
      'Vintage Roman Numeral Pocket Watch', 'Luxury Watch Winder Storage Box', 'Emerald Cut Halo Cocktail Ring', 'Chronometer Steel Link Watch',
      'Layered Gold Chain Necklace', 'Smart Hybrid Classic Timepiece', 'Cufflinks & Tie Bar Gift Box', 'Platinum Plated Eternity Band'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80',
      'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&q=80',
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80',
      'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80'
    ],
    base: 16500,
    step: 2400,
    vendor: 'Chronos Royal'
  },
  'Perfumes & Personal Care': {
    items: [
      'Oud Imperial Royal Elixir 100ml', 'Velvet Rose & Amber Parfum', '24K Gold Hydrating Face Serum', 'Midnight Saffron Signature Scent',
      'Botanical Luxury Skincare Kit', 'Sandalwood Beard & Grooming Set', 'French Bergamot Eau de Cologne', 'Hyaluronic Acid Night Cream',
      'White Musk Concentrated Attar Oil', 'Vitamin C Brightening Cleanser', 'Cedarwood & Leather Men Parfum', 'Keratin Argan Hair Repair Mask',
      'Jasmine & Vanilla Body Mist', 'Charcoal Deep Pore Face Scrub', 'Ocean Breeze Summer Eau de Toilette', 'SPF 50 Invisible Matte Sunscreen',
      'Royal Mukhallat Arabian Perfume', 'Retinol Anti-Aging Eye Gel', 'Travel Miniature Perfume Discovery Set', 'Organic Rosewater Facial Toner'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80',
      'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80',
      'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80',
      'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=80',
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&q=80'
    ],
    base: 4200,
    step: 580,
    vendor: 'Maison de Scent'
  },
  'Home & Kitchen Appliances': {
    items: [
      'Digital Air Fryer Pro 6.5L', 'Espresso Barista Coffee Machine', 'Smart Robotic Vacuum Cleaner', 'Non-Stick Granite Cookware 12-Pc',
      'HEPA True Air Purifier Tower', 'Cordless Steam Garment Iron', 'High-Speed Smoothie Blender 1500W', 'Electric Kettle Temperature Control',
      'Stand Planetary Cake Mixer', 'Induction Infrared Single Cooker', 'Ultrasonic Aroma Diffuser Lamp', 'Stainless Steel Knife Block Set',
      'Automatic Bread & Dough Maker', 'Cordless Stick Cyclone Vacuum', 'Digital Kitchen Precision Scale', 'Ceramic Dinnerware 24-Piece Set',
      'Electric Sandwich & Waffle Grill', 'Smart Wi-Fi Table Desk Lamp', 'Cold Press Slow Juicer Machine', 'Velvet Luxury Cushion Cover Set'
    ],
    imgs: [
      'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80',
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600&q=80',
      'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80',
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?w=600&q=80'
    ],
    base: 9500,
    step: 1450,
    vendor: 'HomeLux Official'
  }
};

const INITIAL_PRODUCTS: Product[] = (() => {
  const list: Product[] = [];
  const catList = CATEGORIES.slice(1);
  const packOptions: Product['packaging'][] = ['Verified Sealed Box', 'Luxury Gift Wrap', 'Express Tamper-Proof'];
  for (let itemIdx = 0; itemIdx < 20; itemIdx++) {
    for (let catIdx = 0; catIdx < catList.length; catIdx++) {
      const category = catList[catIdx];
      const meta = CATALOG_MATRIX[category];
      const seq = list.length + 1;
      const price = meta.base + itemIdx * meta.step;
      list.push({
        id: `MS-${1000 + seq}`,
        title: meta.items[itemIdx],
        category,
        price,
        oldPrice: Math.round(price * 1.22),
        rating: Number((4.6 + ((seq % 5) * 0.1)).toFixed(1)),
        reviews: 38 + ((seq * 11) % 340),
        vendor: meta.vendor,
        packaging: packOptions[(itemIdx + catIdx) % packOptions.length],
        stock: 12 + ((seq * 3) % 48),
        image: `https://loremflickr.com/600/500/${encodeURIComponent(meta.items[itemIdx].split(" ").slice(-2).join(","))}/all?lock=${seq}`,
        badge: seq % 4 === 0 ? 'Top Rated' : seq % 3 === 0 ? 'Escrow Verified' : 'Flagship Choice',
      });
    }
  }
  return list;
})();

export default function MStoreEnterpriseMarketplace() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('All Portions');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzk.vercel.app/api/v1';

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('mstore_custom_catalog_v1');
      localStorage.removeItem('mstore_custom_catalog_v2');
      const saved = localStorage.getItem('mstore_custom_catalog_v5');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) setProducts(parsed);
        } catch {}
      }
    }
    fetch(`${apiBase}/catalog/products`)
      .then((r) => r.json())
      .then((data) => {
        if (data?.products?.length > 0) {
          setProducts((prev) => {
            const map = new Map(prev.map((p) => [p.id, p]));
            data.products.forEach((sp: Product) => map.set(sp.id, sp));
            return Array.from(map.values());
          });
        }
      })
      .catch(() => {});
  }, [apiBase]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mstore_custom_catalog_v5', JSON.stringify(products));
    }
  }, [products]);

  const filtered = products.filter((p) => {
    const matchCat = selectedCategory === 'All Portions' || p.category === selectedCategory;
    const q = search.toLowerCase().trim();
    const matchSearch = !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.vendor.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.product.id === product.id);
      if (found) return prev.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      return [...prev, { product, qty: 1 }];
    });
    notify(`Added "${product.title}" to Escrow Cart`);
  };

  const cartTotal = cart.reduce((sum, i) => sum + i.product.price * i.qty, 0);

  const verifyAdminPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === '2026') {
      setAdminMode(true);
      setShowPinModal(false);
      setPinInput('');
      notify('Security Admin Mode Unlocked');
    } else {
      notify('Invalid Security PIN');
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const exists = products.some((p) => p.id === editingProduct.id);
    if (exists) {
      setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? editingProduct : p)));
      fetch(`${apiBase}/catalog/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': '2026' },
        body: JSON.stringify(editingProduct),
      }).catch(() => {});
      notify('Product & Packaging Synced to Server!');
    } else {
      setProducts((prev) => [editingProduct, ...prev]);
      fetch(`${apiBase}/catalog/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': '2026' },
        body: JSON.stringify(editingProduct),
      }).catch(() => {});
      notify('New Custom Product Published to Live Server!');
    }
    setEditingProduct(null);
  };

  const openNewProductForm = () => {
    setEditingProduct({
      id: `MS-${Date.now().toString().slice(-4)}`,
      title: '',
      category: "Men's Fashion & Apparel",
      price: 5500,
      oldPrice: 6800,
      rating: 4.9,
      reviews: 12,
      vendor: 'M Store Official',
      packaging: 'Verified Sealed Box',
      stock: 30,
      image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80',
      badge: 'New Arrival',
    });
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-amber-400 text-slate-950 font-bold px-5 py-3 rounded-xl shadow-2xl text-xs">
          {toast}
        </div>
      )}

      <div className="bg-[#0B1120] border-b border-slate-800 px-4 py-2.5 text-[11px] text-slate-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>256-Bit SSL Encrypted | 100% Escrow Buyer Protection | Nationwide & Global Delivery</span>
          <div className="flex flex-wrap items-center gap-3">
            <a href="/orders-admin" className="hover:text-amber-400 transition">Order Control</a>
            <a href="/track" className="hover:text-amber-400 transition">Track Order</a>
            <a href="/product" className="hover:text-amber-400 transition">Flagship Showcase</a>
            <a href="/checkout" className="hover:text-amber-400 transition">Checkout</a>
            <a href="/policies" className="hover:text-amber-400 transition">Policies & Legal</a>
            <a href="/system-health" className="hover:text-amber-400 transition">System Health</a>
            <a href="/portals" className="text-amber-400 font-bold hover:underline">7 Enterprise Portals</a>
            <a href="/seller" className="hover:text-amber-400 transition">Seller Portal</a>
            {adminMode ? (
              <button onClick={() => setAdminMode(false)} className="bg-emerald-500 text-slate-950 font-bold px-3 py-1 rounded-lg">
                Admin Active (Lock)
              </button>
            ) : (
              <button onClick={() => setShowPinModal(true)} className="bg-slate-800 hover:bg-slate-700 text-amber-400 px-3 py-1 rounded-lg border border-amber-400/30">
                Security Admin Mode
              </button>
            )}
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 bg-[#070B14]/95 backdrop-blur border-b border-slate-800 px-4 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-950 font-black text-xl flex items-center justify-center shadow-lg">M</div>
            <div>
              <h1 className="text-xl font-black tracking-wide text-white">M STORE</h1>
              <p className="text-[10px] tracking-widest text-amber-400 uppercase">Luxury Global Marketplace</p>
            </div>
          </div>

          <div className="flex-1 max-w-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 160 unique flagship products, brands, or portions..."
              className="w-full bg-[#0F172A] border border-slate-700 focus:border-amber-400 rounded-full px-5 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            {adminMode && (
              <button onClick={openNewProductForm} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs px-4 py-2.5 rounded-xl">
                + Add Custom Product
              </button>
            )}
            <button onClick={() => setCartOpen(true)} className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-lg">
              Escrow Cart ({cart.reduce((s, i) => s + i.qty, 0)})
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto pt-4 pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-bold transition ${
                selectedCategory === cat
                  ? 'bg-amber-400 text-slate-950'
                  : 'bg-[#0F172A] text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      <section className="max-w-7xl mx-auto px-4 pt-6">
        <div className="bg-gradient-to-r from-[#0F172A] via-[#131C31] to-[#0B1120] border border-amber-400/20 rounded-3xl p-6 md:p-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-bold px-3.5 py-1 rounded-full">
              Verified Multi-Vendor Ecosystem | Tamper-Proof Packaging | Escrow Protected
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
              Shop Direct From Verified Flagship Brands Across Pakistan
            </h2>
            <p className="text-xs md:text-sm text-slate-300">
              Pay securely via Cash on Delivery, EasyPaisa, JazzCash, Cards, or Raast Instant Transfer with real-time sealed packaging verification.
            </p>
          </div>
          <div className="flex gap-3">
            <a href="/seller" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-6 py-3 rounded-xl shadow-lg">
              Sell on M Store
            </a>
            <a href="/track" className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-bold text-xs px-6 py-3 rounded-xl">
              Track Shipment
            </a>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-extrabold text-white">
            {selectedCategory} ({filtered.length} Unique Items)
          </h3>
          <span className="text-xs text-slate-400">Showing verified flagship inventory</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <div key={product.id} className="bg-[#0F172A] border border-slate-800 hover:border-amber-400/40 rounded-2xl overflow-hidden flex flex-col justify-between transition group">
              <div>
                <div className="relative h-52 bg-slate-950 overflow-hidden">
                  <img src={product.image} alt={product.title} onError={(e) => { (e.currentTarget as HTMLImageElement).src = `https://picsum.photos/seed/${product.id}/600/500`; }} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                  <span className="absolute top-3 left-3 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                    {product.badge}
                  </span>
                  <span className="absolute bottom-3 right-3 bg-emerald-950/90 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    {product.packaging}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span className="truncate max-w-[160px]">{product.category}</span>
                    <span className="text-amber-400 font-bold">Rating {product.rating} ({product.reviews})</span>
                  </div>
                  <h4 className="font-bold text-white text-sm line-clamp-1">{product.title}</h4>
                  <p className="text-[11px] text-slate-400">Vendor: {product.vendor} | Stock: {product.stock}</p>
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-base font-black text-amber-400">PKR {product.price.toLocaleString()}</span>
                    <span className="text-xs text-slate-500 line-through">PKR {product.oldPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 space-y-2">
                <button
                  onClick={() => addToCart(product)}
                  className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-2.5 rounded-xl text-xs transition"
                >
                  Add to Escrow Cart
                </button>
                {adminMode && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEditingProduct(product)}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-bold py-1.5 rounded-lg"
                    >
                      Edit / Packaging
                    </button>
                    <button
                      onClick={() => {
                        setProducts((prev) => prev.filter((p) => p.id !== product.id));
                        fetch(`${apiBase}/catalog/products/${product.id}`, {
                          method: 'DELETE',
                          headers: { 'x-admin-pin': '2026' },
                        }).catch(() => {});
                        notify('Product Removed from Live Server!');
                      }}
                      className="bg-red-950 hover:bg-red-900 text-red-300 text-[11px] font-bold px-3 py-1.5 rounded-lg"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>

      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={verifyAdminPin} className="bg-[#0F172A] border border-amber-400/40 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-white">Security Admin Verification</h3>
            <p className="text-xs text-slate-400">Enter Security PIN to manage catalog, prices, images & packaging.</p>
            <input
              type="password"
              required
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Admin PIN"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white"
            />
            <div className="flex gap-2">
              <button type="submit" className="flex-1 bg-amber-400 text-slate-950 font-bold py-2 rounded-xl text-xs">Unlock</button>
              <button type="button" onClick={() => setShowPinModal(false)} className="bg-slate-800 text-white px-4 py-2 rounded-xl text-xs">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSaveProduct} className="bg-[#0F172A] border border-amber-400/40 rounded-2xl p-6 max-w-md w-full space-y-3">
            <h3 className="text-lg font-bold text-white">Manage Flagship Product & Packaging</h3>
            <input
              required
              value={editingProduct.title}
              onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
              placeholder="Product Title"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
            />
            <select
              value={editingProduct.category}
              onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
            >
              {CATEGORIES.slice(1).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                type="number"
                value={editingProduct.price}
                onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                placeholder="Price (PKR)"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
              <input
                required
                type="number"
                value={editingProduct.stock}
                onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                placeholder="Stock"
                className="bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>
            <select
              value={editingProduct.packaging}
              onChange={(e) => setEditingProduct({ ...editingProduct, packaging: e.target.value as Product['packaging'] })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
            >
              <option value="Verified Sealed Box">Verified Sealed Box</option>
              <option value="Luxury Gift Wrap">Luxury Gift Wrap</option>
              <option value="Express Tamper-Proof">Express Tamper-Proof</option>
            </select>
            <div className="space-y-1">
              <label className="text-xs text-amber-400 font-semibold block">Upload Product Image (Laptop/Mobile) or Paste URL:</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && editingProduct) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') setEditingProduct({ ...editingProduct, image: reader.result });
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-slate-300"
              />
            </div>
            <input
              required
              value={editingProduct.image}
              onChange={(e) => setEditingProduct({ ...editingProduct, image: e.target.value })}
              placeholder="Image URL"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
            <div className="flex gap-2 pt-2">
              <button type="submit" className="flex-1 bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs">Save Changes</button>
              <button type="button" onClick={() => setEditingProduct(null)} className="bg-slate-800 text-white px-4 py-2.5 rounded-xl text-xs">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex justify-end">
          <div className="bg-[#0B1120] border-l border-slate-800 w-full max-w-md p-6 flex flex-col justify-between">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-lg font-extrabold text-white">Escrow Protected Cart</h3>
                <button onClick={() => setCartOpen(false)} className="text-slate-400 hover:text-white text-sm">Close</button>
              </div>
              {cart.length === 0 ? (
                <p className="text-xs text-slate-400 py-10 text-center">Your cart is empty. Add flagship items to checkout.</p>
              ) : (
                cart.map((item) => (
                  <div key={item.product.id} className="bg-[#0F172A] p-3 rounded-xl flex items-center justify-between gap-3 border border-slate-800">
                    <div>
                      <p className="text-xs font-bold text-white">{item.product.title}</p>
                      <p className="text-[11px] text-amber-400">PKR {item.product.price.toLocaleString()} x {item.qty}</p>
                    </div>
                    <button
                      onClick={() => setCart((prev) => prev.filter((i) => i.product.id !== item.product.id))}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="border-t border-slate-800 pt-4 space-y-3">
              <div className="flex justify-between text-sm font-extrabold">
                <span>Total Escrow Amount</span>
                <span className="text-amber-400">PKR {cartTotal.toLocaleString()}</span>
              </div>
              <button
                onClick={() => { window.location.href = '/checkout'; }}
                className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3 rounded-xl text-xs"
              >
                Proceed to Secure Enterprise Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}