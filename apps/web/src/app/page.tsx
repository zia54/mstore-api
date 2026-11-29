'use client';
import React, { useState, useMemo } from 'react';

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

const INITIAL_PRODUCTS: Product[] = Array.from({ length: 160 }, (_, i) => {
  const catList = CATEGORIES.slice(1);
  const category = catList[i % catList.length];
  const catalogData: Record<string, { names: string[]; imgs: string[]; basePrice: number; vendor: string }> = {
    "Men's Fashion & Apparel": {
      names: ['Royal Cashmere Men Overcoat', 'Tailored Oxford Formal Blazer', 'Premium Egyptian Cotton Kurta', 'Slim Fit Merino Men Sweater', 'Executive Charcoal Waistcoat', 'Classic Polo & Denim Set'],
      imgs: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80', 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80', 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=600&q=80'],
      basePrice: 6500,
      vendor: 'Aurelia Men Flagship',
    },
    "Women's Fashion & Couture": {
      names: ['Italian Silk Evening Dress', 'Designer Embroidered Velvet Shawl', 'Luxury Chiffon Festive Suit', 'Tailored Women Trench Coat', 'Royal Banarasi Silk Ensemble', 'Cashmere Winter Wrap'],
      imgs: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80', 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80', 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80'],
      basePrice: 8200,
      vendor: 'Zoya Couture Studio',
    },
    'Electronics & Smart Gadgets': {
      names: ['Studio ANC Wireless Headphones', 'UltraBook Pro 16" Workstation', '4K OLED Smart Flagship Phone', 'MagSafe Titanium Power Bank', 'Mechanical RGB Pro Keyboard', '4K Ultra HD Smart Security Cam'],
      imgs: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80', 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80'],
      basePrice: 24500,
      vendor: 'TechVault Official',
    },
    'Branded Shoes & Sneakers': {
      names: ['AirStride Carbon Branded Sneakers', 'Handcrafted Italian Leather Loafers', 'Urban High-Top Court Trainers', 'Suede Chelsea Formal Boots', 'CloudFoam Pro Running Shoes', 'Classic Oxford Executive Shoes'],
      imgs: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80', 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80', 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80'],
      basePrice: 11500,
      vendor: 'Veloce Branded Footwear',
    },
    'Daily Essentials & Groceries': {
      names: ['Organic Extra Virgin Olive Oil 1L', 'Himalayan Pink Salt & Spice Box', 'Premium Roasted Arabica Coffee Beans', 'Pure Sidr Mountain Honey 500g', 'Family Daily Care Hygiene Pack', 'Insulated Stainless Steel Flask'],
      imgs: ['https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80', 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80', 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80'],
      basePrice: 2400,
      vendor: 'M Store Daily Mart',
    },
    'Luxury Watches & Jewelry': {
      names: ['Geneva Chronograph Gold Edition', 'Sapphire Automatic Skeleton Watch', '18K Gold Plated Cuff Bracelet', 'Classic Leather Dress Watch', 'Diamond Cut Solitaire Pendant', 'Diver 300M Ceramic Bezel'],
      imgs: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80', 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80', 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&q=80'],
      basePrice: 32000,
      vendor: 'Chronos Royal',
    },
    'Perfumes & Personal Care': {
      names: ['Oud Imperial Royal Elixir 100ml', 'Velvet Rose & Amber Eau de Parfum', '24K Gold Hydrating Face Serum', 'Midnight Saffron Signature Scent', 'Botanical Luxury Skincare Kit', 'Beard & Grooming Essential Set'],
      imgs: ['https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80', 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80', 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80'],
      basePrice: 7800,
      vendor: 'Maison de Scent',
    },
    'Home & Kitchen Appliances': {
      names: ['Digital Air Fryer Pro 6L', 'Espresso Barista Coffee Machine', 'Smart Robotic Vacuum Cleaner', 'Non-Stick Granite Cookware Set', 'HEPA Air Purifier Tower', 'Cordless Steam Garment Iron'],
      imgs: ['https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80', 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600&q=80', 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80'],
      basePrice: 18500,
      vendor: 'HomeLux Official',
    },
  };
  const info = catalogData[category];
  const idx = Math.floor(i / catList.length);
  const name = `${info.names[idx % info.names.length]} #${i + 1}`;
  const price = info.basePrice + ((i % 7) * 950);
  const packOptions: Product['packaging'][] = ['Verified Sealed Box', 'Luxury Gift Wrap', 'Express Tamper-Proof'];
  return {
    id: `MS-${1001 + i}`,
    title: name,
    category,
    price,
    oldPrice: Math.round(price * 1.25),
    rating: Number((4.6 + (i % 5) * 0.1).toFixed(1)),
    reviews: 45 + (i * 7) % 320,
    vendor: info.vendor,
    packaging: packOptions[i % packOptions.length],
    stock: 15 + (i % 45),
    image: info.imgs[idx % info.imgs.length],
    badge: i % 4 === 0 ? 'Top Rated' : i % 3 === 0 ? 'Escrow Verified' : 'Flagship Choice',
  };
});

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('mstore_custom_catalog_v2');
      if (saved) {
        try { return JSON.parse(saved); } catch {}
      }
    }
    return INITIAL_PRODUCTS;
  });

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('mstore_custom_catalog_v2', JSON.stringify(products));
    }
  }, [products]);
  const [selectedCat, setSelectedCat] = useState<string>('All Portions');
  const [search, setSearch] = useState<string>('');
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'https://mstore-api-srzk.vercel.app/api/v1';

  React.useEffect(() => {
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
  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === 'All Portions' || p.category === selectedCat;
      const matchSearch =
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.vendor.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCat, search]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const found = prev.find((item) => item.product.id === product.id);
      if (found) return prev.map((item) => (item.product.id === product.id ? { ...item, qty: item.qty + 1 } : item));
      return [...prev, { product, qty: 1 }];
    });
    notify(`Added "${product.title}" to Escrow Cart`);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    if (isAddingNew) {
      setProducts([editingProduct, ...products]);
      fetch(${apiBase}/catalog/products, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-admin-pin': '2026' }, body: JSON.stringify(editingProduct) }).catch(() => {}); notify('New Custom Product Published to Live Server!');
    } else {
      setProducts(products.map((p) => (p.id === editingProduct.id ? editingProduct : p)));
      fetch(${apiBase}/catalog/products/, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'x-admin-pin': '2026' }, body: JSON.stringify(editingProduct) }).catch(() => {}); notify('Product & Packaging Synced to Server!');
    }
    setEditingProduct(null);
    setIsAddingNew(false);
  };

  const openNewModal = () => {
    setIsAddingNew(true);
    setEditingProduct({
      id: `MS-${Date.now().toString().slice(-4)}`,
      title: '',
      category: "Men's Fashion & Apparel",
      price: 5000,
      oldPrice: 6500,
      rating: 5.0,
      reviews: 1,
      vendor: 'M Store Flagship',
      packaging: 'Verified Sealed Box',
      stock: 25,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80',
      badge: 'New Arrival',
    });
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-amber-400 text-slate-950 font-semibold px-5 py-3 rounded-xl shadow-2xl border border-amber-300">
          {toast}
        </div>
      )}

      {/* Security Top Bar */}
      <div className="bg-[#0B1120] border-b border-slate-800/80 text-xs text-slate-300 py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>256-Bit SSL Encrypted ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ Escrow Buyer Protection ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ Nationwide & Global Delivery</span>
          <div className="flex items-center gap-4">
            <a href="/orders-admin" className="hover:text-amber-400 transition">Order Control</a><a href="/track" className="hover:text-amber-400 transition">Track Order</a><a href="/product" className="hover:text-amber-400 transition">Flagship Showcase</a><a href="/checkout" className="hover:text-amber-400 transition">Checkout</a><a href="/policies" className="hover:text-amber-400 transition">Policies & Legal</a><a href="/system-health" className="hover:text-amber-400 transition">System Health</a>
            <a href="/portals" className="text-amber-400 font-bold hover:underline">7 Enterprise Portals</a><a href="/seller" className="hover:text-amber-400 transition">Seller Portal</a>
            {adminUnlocked ? (
              <button onClick={openNewModal} className="bg-emerald-500 text-slate-950 font-bold px-3 py-1 rounded-md hover:bg-emerald-400">
                + Add Custom Product
              </button>
            ) : (
              <button onClick={() => setShowPinModal(true)} className="bg-slate-800 hover:bg-slate-700 text-amber-400 px-3 py-1 rounded-md border border-amber-400/30">
                Security Admin Mode
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Luxury Header */}
      <header className="sticky top-0 z-40 bg-[#070B14]/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 font-black text-xl flex items-center justify-center shadow-lg">
              M
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-wide text-white">M STORE</h1>
              <p className="text-[11px] uppercase tracking-widest text-amber-400">Luxury Global Marketplace</p>
            </div>
          </div>

          <div className="flex-1 max-w-xl">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 100+ flagship products, brands, or portions..."
              className="w-full bg-[#0F172A] border border-slate-700 focus:border-amber-400 rounded-xl px-4 py-2.5 text-sm text-white outline-none"
            />
          </div>

          <button
            onClick={() => setCartOpen(true)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-sm shadow-lg transition"
          >
            Escrow Cart ({cart.reduce((s, i) => s + i.qty, 0)})
          </button>
        </div>

        {/* Category Portions Bar */}
        <div className="max-w-7xl mx-auto px-4 pb-3 flex items-center gap-2 overflow-x-auto">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                selectedCat === cat
                  ? 'bg-amber-400 text-slate-950 shadow'
                  : 'bg-[#0F172A] text-slate-300 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </header>

      {/* Luxury Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 pt-6">
        <div className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#131C31] to-[#1E1B18] border border-amber-400/20 p-6 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <span className="inline-block bg-amber-400/15 text-amber-300 border border-amber-400/30 text-xs font-semibold px-3 py-1 rounded-full">
              Verified Multi-Vendor Ecosystem ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ Tamper-Proof Packaging ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ Escrow Protected
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-white leading-tight">
              Shop Direct From Verified Flagship Brands Across Pakistan
            </h2>
            <p className="text-sm text-slate-300">
              Pay securely via Cash on Delivery, EasyPaisa, JazzCash, or Raast Instant Transfer with real-time sealed packaging verification.
            </p>
          </div>
          <div className="flex gap-3">
            <a href="/seller" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-5 py-3 rounded-xl text-sm">
              Sell on M Store
            </a>
            <a href="/track" className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-semibold px-5 py-3 rounded-xl text-sm">
              Track Shipment
            </a>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">
            {selectedCat} <span className="text-amber-400">({filtered.length} Items)</span>
          </h3>
          {adminUnlocked && (
            <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 rounded-full">
              Admin Security Unlocked: Edit & Packaging Controls Active
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <div key={product.id} className="bg-[#0F172A] border border-slate-800 hover:border-amber-400/50 rounded-2xl overflow-hidden flex flex-col justify-between transition shadow-lg">
              <div>
                <div className="relative h-52 bg-slate-900 overflow-hidden">
                  <img src={product.image} alt={product.title} className="w-full h-full object-cover hover:scale-105 transition duration-300" />
                  <span className="absolute top-3 left-3 bg-slate-950/85 text-amber-400 text-[11px] font-bold px-2.5 py-1 rounded-md border border-amber-400/30">
                    {product.badge}
                  </span>
                  <span className="absolute bottom-2 right-2 bg-emerald-950/90 text-emerald-300 text-[10px] font-semibold px-2 py-0.5 rounded border border-emerald-500/30">
                    {product.packaging}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{product.category}</span>
                    <span className="text-amber-400 font-semibold">ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¹ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦ÃƒÂ¢Ã¢â€šÂ¬Ã…â€œÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ {product.rating} ({product.reviews})</span>
                  </div>
                  <h4 className="font-bold text-white text-sm line-clamp-1">{product.title}</h4>
                  <p className="text-xs text-slate-400">Sold by: <span className="text-slate-200">{product.vendor}</span> ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ Stock: {product.stock}</p>
                  <div className="flex items-baseline gap-2 pt-1">
                    <span className="text-lg font-extrabold text-amber-400">PKR {product.price.toLocaleString()}</span>
                    <span className="text-xs text-slate-500 line-through">PKR {product.oldPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 pt-0 space-y-2">
                <button
                  onClick={() => addToCart(product)}
                  className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold py-2 rounded-xl text-xs transition"
                >
                  Add to Escrow Cart
                </button>
                {adminUnlocked && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setIsAddingNew(false); setEditingProduct(product); }}
                      className="flex-1 bg-slate-800 hover:bg-slate-700 text-amber-300 py-1.5 rounded-lg text-xs font-semibold"
                    >
                      Edit / Packaging
                    </button>
                    <button
                      onClick={() => { setProducts(products.filter((p) => p.id !== product.id)); fetch(${apiBase}/catalog/products/, { method: 'DELETE', headers: { 'x-admin-pin': '2026' } }).catch(() => {}); notify('Product Removed from Live Server!'); }}
                      className="bg-red-950 hover:bg-red-900 text-red-300 px-3 py-1.5 rounded-lg text-xs font-semibold"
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

      {/* Security PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0F172A] border border-amber-400/30 rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-white">Security Verification</h3>
            <p className="text-xs text-slate-300">Enter Admin Security PIN to unlock custom product creation, editing, and packaging controls (Default PIN: <span className="text-amber-400 font-bold">2026</span>).</p>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Enter Security PIN"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-2 text-white text-sm"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowPinModal(false)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
              <button
                onClick={() => {
                  if (pinInput === '2026') {
                    setAdminUnlocked(true);
                    setShowPinModal(false);
                    setPinInput('');
                    notify('Security Admin Controls Unlocked!');
                  } else {
                    notify('Invalid Security PIN');
                  }
                }}
                className="bg-amber-400 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs"
              >
                Unlock Controls
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Add / Edit / Packaging Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <form onSubmit={handleSaveProduct} className="bg-[#0F172A] border border-amber-400/40 rounded-2xl p-6 max-w-md w-full space-y-3">
            <h3 className="text-lg font-bold text-white">{isAddingNew ? 'Add Custom Product' : 'Edit Product & Packaging'}</h3>
            <input
              required
              value={editingProduct.title}
              onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
              placeholder="Product Name"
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
                type="number"
                required
                value={editingProduct.price}
                onChange={(e) => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                placeholder="Price (PKR)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                required
                value={editingProduct.stock}
                onChange={(e) => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                placeholder="Stock Qty"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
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
              <label className="text-xs text-amber-400 font-semibold block">Upload Product Image (From Laptop/Mobile) or Paste URL:</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file && editingProduct) {
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') {
                        setEditingProduct({ ...editingProduct, image: reader.result });
                      }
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
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 text-xs text-slate-400">Cancel</button>
              <button type="submit" className="bg-amber-400 text-slate-950 font-bold px-5 py-2 rounded-xl text-xs">Save Changes</button>
            </div>
          </form>
        </div>
      )}

      {/* Escrow Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex justify-end">
          <div className="bg-[#0F172A] border-l border-slate-800 w-full max-w-md p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <h3 className="text-lg font-bold text-white">Escrow Protected Cart</h3>
                <button onClick={() => setCartOpen(false)} className="text-slate-400 hover:text-white">ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¦ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â¦ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã¢â‚¬Å“ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢</button>
              </div>
              <div className="py-4 space-y-3 max-h-[65vh] overflow-y-auto">
                {cart.length === 0 ? (
                  <p className="text-sm text-slate-400">Your cart is empty.</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.product.id} className="flex items-center justify-between bg-slate-900 p-3 rounded-xl">
                      <div>
                        <p className="text-sm font-semibold text-white">{item.product.title}</p>
                        <p className="text-xs text-amber-400">PKR {item.product.price.toLocaleString()} ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã‚Â ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬ÃƒÂ¢Ã¢â‚¬Å¾Ã‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Â ÃƒÂ¢Ã¢â€šÂ¬Ã¢â€žÂ¢ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¬Ãƒâ€¦Ã‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã†â€™ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â {item.qty}</p>
                      </div>
                      <button onClick={() => setCart(cart.filter((c) => c.product.id !== item.product.id))} className="text-xs text-red-400">Remove</button>
                    </div>
                  ))
                )}
              </div>
            </div>
            {cart.length > 0 && (
              <div className="border-t border-slate-800 pt-4 space-y-3">
                <div className="flex justify-between font-bold text-white">
                  <span>Total (Escrow Protected):</span>
                  <span className="text-amber-400">PKR {totalAmount.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => { window.location.href = "/checkout"; }}
                  className="w-full bg-amber-400 text-slate-950 font-bold py-3 rounded-xl text-sm"
                >
                  Proceed to Secure Enterprise Checkout ÃƒÆ’Ã†â€™Ãƒâ€ Ã¢â‚¬â„¢ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¡Ãƒâ€šÃ‚Â¬ÃƒÆ’Ã‚Â¢ÃƒÂ¢Ã¢â€šÂ¬Ã…Â¾Ãƒâ€šÃ‚Â¢
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}