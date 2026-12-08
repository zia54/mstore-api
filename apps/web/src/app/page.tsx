'use client';
const product = { id: 'default', name: 'M Store Featured Item', price: 0 };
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
  packaging: 'Original Box' | 'Gift Packing' | 'Fast Delivery';
  stock: number;
  image: string;
  badge: string;
};

const CATEGORIES = [
  'All Categories',
  "Men's Fashion & Apparel",
  "Women's Fashion & Couture",
  'Electronics & Smart Gadgets',
  'Branded Shoes & Sneakers',
  'Daily Essentials & Groceries',
  'Luxury Watches & Jewelry',
  'Perfumes & Personal Care',
  'Home & Kitchen Appliances',
];

const CATALOG_MATRIX: Record<string, { items: { name: string; img: string; price: number }[]; vendor: string }> = {
  "Men's Fashion & Apparel": {
    vendor: 'M Store Men Collection',
    items: [
      { name: "Men's Winter Casual Jacket", img: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80', price: 4500 },
      { name: "Men's Formal Office Blazer", img: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80', price: 6800 },
      { name: "Men's Cotton Casual Shirt", img: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80', price: 2400 },
      { name: "Men's Slim Fit Denim Jeans", img: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80', price: 3200 },
      { name: "Men's Classic Polo T-Shirt", img: 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=600&q=80', price: 1850 },
      { name: "Men's Black Leather Jacket", img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80', price: 8500 },
      { name: "Men's Wool Winter Sweater", img: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=600&q=80', price: 3400 },
      { name: "Men's Fleece Zip Hoodie", img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80', price: 2900 },
      { name: "Men's Three-Piece Suit", img: 'https://images.unsplash.com/photo-1593030761757-71fae45fa0e7?w=600&q=80', price: 12500 },
      { name: "Men's Cotton Chino Trousers", img: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=600&q=80', price: 2700 },
      { name: "Men's White Plain T-Shirt", img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80', price: 1400 },
      { name: "Men's Denim Casual Jacket", img: 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80', price: 4200 },
      { name: "Men's Checkered Flannel Shirt", img: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&q=80', price: 2300 },
      { name: "Men's Formal Dress Shirt", img: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=600&q=80', price: 2600 },
      { name: "Men's Sports Tracksuit Set", img: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&q=80', price: 3800 },
      { name: "Men's Long Winter Overcoat", img: 'https://images.unsplash.com/photo-1544923246-77307dd654cb?w=600&q=80', price: 7900 },
      { name: "Men's Summer Linen Shirt", img: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&q=80', price: 2500 },
      { name: "Men's Cargo Utility Pants", img: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80', price: 3100 },
      { name: "Men's Knitted Cardigan", img: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&q=80', price: 3600 },
      { name: "Men's Silk Tie & Cufflinks Set", img: 'https://images.unsplash.com/photo-1589756823695-278bc923f962?w=600&q=80', price: 1950 }
    ]
  },
  "Women's Fashion & Couture": {
    vendor: 'M Store Women Boutique',
    items: [
      { name: "Women's Long Winter Coat", img: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80', price: 5800 },
      { name: "Women's Party Wear Dress", img: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&q=80', price: 6500 },
      { name: "Women's Embroidered Kurti", img: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80', price: 3200 },
      { name: "Women's Designer Handbag", img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600&q=80', price: 4400 },
      { name: "Women's Casual Summer Top", img: 'https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=600&q=80', price: 2100 },
      { name: "Women's Floral Maxi Dress", img: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&q=80', price: 3900 },
      { name: "Women's Formal Office Blazer", img: 'https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=600&q=80', price: 4900 },
      { name: "Women's Winter Wool Shawl", img: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=600&q=80', price: 2800 },
      { name: "Women's High Waist Jeans", img: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&q=80', price: 3100 },
      { name: "Women's Knit Winter Sweater", img: 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600&q=80', price: 3300 },
      { name: "Women's Leather Shoulder Bag", img: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=600&q=80', price: 4700 },
      { name: "Women's Silk Evening Gown", img: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&q=80', price: 7500 },
      { name: "Women's Pleated Long Skirt", img: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&q=80', price: 2900 },
      { name: "Women's Denim Casual Jacket", img: 'https://images.unsplash.com/photo-1544441893-675973e31985?w=600&q=80', price: 3800 },
      { name: "Women's Bridal Clutch Bag", img: 'https://images.unsplash.com/photo-1566150905458-1bf1fc113f0d?w=600&q=80', price: 2600 },
      { name: "Women's Cotton Casual Suit", img: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&q=80', price: 3500 },
      { name: "Women's Turtleneck Sweater", img: 'https://images.unsplash.com/photo-1516762689617-e1cffcef479d?w=600&q=80', price: 2700 },
      { name: "Women's Leather Crossbody Bag", img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=80', price: 3900 },
      { name: "Women's Festive Dupatta Set", img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80', price: 4200 },
      { name: "Women's Trench Belted Coat", img: 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600&q=80', price: 6200 }
    ]
  },
  'Electronics & Smart Gadgets': {
    vendor: 'M Store Electronics',
    items: [
      { name: 'Wireless Bluetooth Headphones', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', price: 5500 },
      { name: '5G Android Smartphone Pro', img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80', price: 48500 },
      { name: 'Core i7 Business Laptop', img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80', price: 115000 },
      { name: 'Smart Fitness Watch Series 9', img: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80', price: 7800 },
      { name: 'Wireless Noise Cancelling Earbuds', img: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80', price: 4200 },
      { name: 'Mechanical Gaming Keyboard', img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&q=80', price: 6400 },
      { name: 'Portable Bluetooth Speaker', img: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80', price: 4900 },
      { name: 'DSLR Digital Camera 24MP', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80', price: 89000 },
      { name: 'Wireless Gaming Mouse', img: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80', price: 3200 },
      { name: '20000mAh Fast Power Bank', img: 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80', price: 4500 },
      { name: '10-Inch HD Android Tablet', img: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&q=80', price: 34000 },
      { name: 'Wireless Gamepad Controller', img: 'https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=600&q=80', price: 5800 },
      { name: '27-Inch Full HD LED Monitor', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80', price: 42000 },
      { name: 'Smart Wi-Fi Security Camera', img: 'https://images.unsplash.com/photo-1557324232-b8917d3c3dcb?w=600&q=80', price: 5200 },
      { name: 'USB Studio Microphone', img: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=600&q=80', price: 6900 },
      { name: '65W Fast Mobile Charger', img: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80', price: 2400 },
      { name: 'External 1TB Portable Hard Drive', img: 'https://images.unsplash.com/photo-1531492746076-161ca9bcad58?w=600&q=80', price: 11500 },
      { name: '4K Camera Drone Quadcopter', img: 'https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?w=600&q=80', price: 38000 },
      { name: 'Dual Band Wi-Fi Router', img: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80', price: 6200 },
      { name: 'LED Ring Light With Tripod', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80', price: 3500 }
    ]
  },
  'Branded Shoes & Sneakers': {
    vendor: 'M Store Footwear',
    items: [
      { name: "Men's Red Running Sneakers", img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80', price: 5400 },
      { name: "Men's White Casual Sneakers", img: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80', price: 4800 },
      { name: "Men's Brown Leather Loafers", img: 'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=600&q=80', price: 6200 },
      { name: "Men's Sports Gym Trainers", img: 'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80', price: 5100 },
      { name: "Men's Black Formal Dress Shoes", img: 'https://images.unsplash.com/photo-1449505278894-297fdb3edbc1?w=600&q=80', price: 6800 },
      { name: "Men's High-Top Basketball Shoes", img: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600&q=80', price: 7400 },
      { name: "Men's Suede Chelsea Boots", img: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=600&q=80', price: 7900 },
      { name: "Women's Stylish High Heels", img: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&q=80', price: 4600 },
      { name: "Men's Classic Canvas Sneakers", img: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=600&q=80', price: 3200 },
      { name: "Men's Breathable Jogging Shoes", img: 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=600&q=80', price: 4900 },
      { name: "Men's Leather Hiking Boots", img: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=600&q=80', price: 8200 },
      { name: "Women's Pink Walking Sneakers", img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&q=80', price: 4500 },
      { name: "Men's Lightweight Mesh Runners", img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=600&q=80', price: 4700 },
      { name: "Men's Slip-On Casual Loafers", img: 'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=600&q=80', price: 4300 },
      { name: "Women's Summer Flat Sandals", img: 'https://images.unsplash.com/photo-1562273138-f46be4ebdf33?w=600&q=80', price: 2800 },
      { name: "Men's Black & White Street Shoes", img: 'https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=600&q=80', price: 5300 },
      { name: "Men's Leather Oxford Shoes", img: 'https://images.unsplash.com/photo-1531310197839-ccf54634509e?w=600&q=80', price: 7100 },
      { name: "Women's Ankle Leather Boots", img: 'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=600&q=80', price: 6400 },
      { name: "Men's Daily Comfort Trainers", img: 'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=600&q=80', price: 4400 },
      { name: "Kids Sport Running Shoes", img: 'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=600&q=80', price: 2900 }
    ]
  },
  'Daily Essentials & Groceries': {
    vendor: 'M Store Grocery Mart',
    items: [
      { name: 'Extra Virgin Olive Oil 1L', img: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=600&q=80', price: 2450 },
      { name: 'Pure Natural Honey Jar 500g', img: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80', price: 1650 },
      { name: 'Roasted Coffee Beans 500g', img: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80', price: 2100 },
      { name: 'Organic Almonds & Dry Fruits 1kg', img: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?w=600&q=80', price: 3200 },
      { name: 'Super Kernel Basmati Rice 5kg', img: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&q=80', price: 1950 },
      { name: 'Green Tea Herbal Pack 100 Bags', img: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=600&q=80', price: 950 },
      { name: 'Himalayan Pink Salt Grinder', img: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=600&q=80', price: 650 },
      { name: 'Premium Dark Chocolate Box', img: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?w=600&q=80', price: 1450 },
      { name: 'Stainless Steel Water Bottle 1L', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80', price: 1550 },
      { name: 'Mixed Kitchen Spices Jar Set', img: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?w=600&q=80', price: 1850 },
      { name: 'Organic Oats Breakfast Pack 1kg', img: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=600&q=80', price: 890 },
      { name: 'Peanut Butter Crunchy Jar 500g', img: 'https://images.unsplash.com/photo-1590301157890-4810ed352733?w=600&q=80', price: 980 },
      { name: 'Cashew Nuts Roasted Pack 500g', img: 'https://images.unsplash.com/photo-1536591375667-f3606790d629?w=600&q=80', price: 2300 },
      { name: 'Pure Desi Ghee Glass Jar 1kg', img: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&q=80', price: 2950 },
      { name: 'Airtight Glass Storage Jars (6 Pc)', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=600&q=80', price: 2400 },
      { name: 'Organic Chia Seeds Pack 500g', img: 'https://images.unsplash.com/photo-1514733670139-4d87a1941d55?w=600&q=80', price: 1150 },
      { name: 'Whole Wheat Pasta Family Pack', img: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?w=600&q=80', price: 750 },
      { name: 'Natural Coconut Oil Jar 500ml', img: 'https://images.unsplash.com/photo-1526947425960-945c6e72858f?w=600&q=80', price: 1350 },
      { name: 'Fresh Dates Gift Box 1kg', img: 'https://images.unsplash.com/photo-1596560548464-f010549b84d7?w=600&q=80', price: 1750 },
      { name: 'Lunch Box Tiffin Steel Set', img: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80', price: 2200 }
    ]
  },
  'Luxury Watches & Jewelry': {
    vendor: 'M Store Watch House',
    items: [
      { name: "Men's Classic Leather Watch", img: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80', price: 8500 },
      { name: "Men's Stainless Steel Chronograph", img: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=600&q=80', price: 12500 },
      { name: "Women's Rose Gold Wrist Watch", img: 'https://images.unsplash.com/photo-1548169874-53e85f753f1e?w=600&q=80', price: 9200 },
      { name: "Men's Black Dial Luxury Watch", img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80', price: 11000 },
      { name: "Women's Gold Plated Necklace", img: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80', price: 4800 },
      { name: "Women's Diamond Style Ring", img: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80', price: 3900 },
      { name: "Women's Pearl Drop Earrings", img: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=600&q=80', price: 2600 },
      { name: "Men's Gold Edition Analog Watch", img: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&q=80', price: 14500 },
      { name: "Women's Crystal Chain Bracelet", img: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=600&q=80', price: 3200 },
      { name: "Men's Automatic Skeleton Watch", img: 'https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=600&q=80', price: 18500 },
      { name: "Women's Bridal Jewelry Set", img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80', price: 9800 },
      { name: "Men's Silver Chain Bracelet", img: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600&q=80', price: 2900 },
      { name: "Men's Minimalist Blue Dial Watch", img: 'https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=600&q=80', price: 7900 },
      { name: "Women's Silver Pendant Locket", img: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=600&q=80', price: 3400 },
      { name: "Men's Sports Waterproof Watch", img: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=600&q=80', price: 6800 },
      { name: "Women's Gold Bangles Set (4 Pc)", img: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&q=80', price: 5400 },
      { name: "Men's Brown Strap Classic Watch", img: 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=600&q=80', price: 8200 },
      { name: "Luxury Watch Organizer Box", img: 'https://images.unsplash.com/photo-1584302179602-e4c3d3fd629d?w=600&q=80', price: 3600 },
      { name: "Women's Heart Charm Bracelet", img: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?w=600&q=80', price: 2800 },
      { name: "Men's Silver Ring Classic", img: 'https://images.unsplash.com/photo-1603561591411-07134e71a2a9?w=600&q=80', price: 2400 }
    ]
  },
  'Perfumes & Personal Care': {
    vendor: 'M Store Fragrances',
    items: [
      { name: "Men's Woody Oud Perfume 100ml", img: 'https://images.unsplash.com/photo-1541643600914-78b084683601?w=600&q=80', price: 4800 },
      { name: "Women's Floral Eau De Parfum", img: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?w=600&q=80', price: 5200 },
      { name: 'Vitamin C Face Serum 30ml', img: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&q=80', price: 2200 },
      { name: "Men's Fresh Aqua Cologne 100ml", img: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=600&q=80', price: 4400 },
      { name: 'Daily Moisturizing Face Cream', img: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=600&q=80', price: 1850 },
      { name: 'Luxury Makeup Brush Kit (12 Pc)', img: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80', price: 2600 },
      { name: "Men's Beard Grooming Oil & Comb", img: 'https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&q=80', price: 1750 },
      { name: 'Argan Oil Hair Repair Shampoo', img: 'https://images.unsplash.com/photo-1535585209827-a15fcdbc4c2d?w=600&q=80', price: 1650 },
      { name: "Women's Rose & Vanilla Perfume", img: 'https://images.unsplash.com/photo-1588405748880-12d1d2a59f75?w=600&q=80', price: 4900 },
      { name: 'SPF 50 Sunblock Lotion 100ml', img: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600&q=80', price: 1450 },
      { name: 'Matte Velvet Lipstick Gift Set', img: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=600&q=80', price: 2900 },
      { name: 'Charcoal Deep Clean Face Wash', img: 'https://images.unsplash.com/photo-1556228852-80b6e5eeff06?w=600&q=80', price: 1150 },
      { name: 'Arabian Musk Concentrated Attar', img: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&q=80', price: 2400 },
      { name: 'Aloe Vera Soothing Skin Gel', img: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=600&q=80', price: 950 },
      { name: "Men's Electric Hair Trimmer", img: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=600&q=80', price: 3800 },
      { name: 'Lavender Relaxing Body Lotion', img: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?w=600&q=80', price: 1550 },
      { name: 'Night Repair Anti-Aging Cream', img: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b15?w=600&q=80', price: 2700 },
      { name: 'Professional Ionic Hair Dryer', img: 'https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=600&q=80', price: 4600 },
      { name: 'Rosewater Facial Toner Spray', img: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600&q=80', price: 1100 },
      { name: 'Travel Perfume Mini Gift Pack', img: 'https://images.unsplash.com/photo-1563170351-be82bc888aa4?w=600&q=80', price: 3200 }
    ]
  },
  'Home & Kitchen Appliances': {
    vendor: 'M Store Home Appliances',
    items: [
      { name: 'Digital Air Fryer 6 Liter', img: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=600&q=80', price: 18500 },
      { name: 'Espresso Coffee Maker Machine', img: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=600&q=80', price: 24500 },
      { name: 'Non-Stick Cookware Set (10 Pc)', img: 'https://images.unsplash.com/photo-1584990347449-a5d9f800a783?w=600&q=80', price: 14800 },
      { name: 'Electric Stainless Steel Kettle', img: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600&q=80', price: 4200 },
      { name: 'High-Speed Juicer & Blender', img: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=600&q=80', price: 8900 },
      { name: 'Steam Clothes Iron Ceramic', img: 'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80', price: 4600 },
      { name: 'Microwave Oven 25 Liter Digital', img: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=600&q=80', price: 26500 },
      { name: 'Robot Floor Vacuum Cleaner', img: 'https://images.unsplash.com/photo-1518640467707-6811f4a6ab73?w=600&q=80', price: 32000 },
      { name: '2-Slice Pop-Up Bread Toaster', img: 'https://images.unsplash.com/photo-1583778176476-4a8b02a64c01?w=600&q=80', price: 3900 },
      { name: 'Kitchen Knife Block Set (6 Pc)', img: 'https://images.unsplash.com/photo-1593618998160-e34014e67546?w=600&q=80', price: 3400 },
      { name: 'Stand Cake & Dough Mixer', img: 'https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=600&q=80', price: 19500 },
      { name: 'Room Air Purifier HEPA Filter', img: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&q=80', price: 22000 },
      { name: 'Dinner Plate Ceramic Set (24 Pc)', img: 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=600&q=80', price: 11200 },
      { name: 'Sandwich & Grill Maker', img: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=600&q=80', price: 4800 },
      { name: 'Modern LED Study Table Lamp', img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&q=80', price: 2900 },
      { name: 'Digital Kitchen Food Scale', img: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=600&q=80', price: 1650 },
      { name: 'Electric Rice Cooker 2.8L', img: 'https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?w=600&q=80', price: 6800 },
      { name: 'Sofa Velvet Cushion Covers (5 Pc)', img: 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=600&q=80', price: 2400 },
      { name: 'Hand Electric Egg Beater', img: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=600&q=80', price: 2700 },
      { name: 'Wall Decorative Analog Clock', img: 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=600&q=80', price: 3100 }
    ]
  }
};

const INITIAL_PRODUCTS: Product[] = (() => {
  const list: Product[] = [];
  const catList = CATEGORIES.slice(1);
  const packOptions: Product['packaging'][] = ['Original Box', 'Gift Packing', 'Fast Delivery'];
  for (let itemIdx = 0; itemIdx < 20; itemIdx++) {
    for (let catIdx = 0; catIdx < catList.length; catIdx++) {
      const category = catList[catIdx];
      const meta = CATALOG_MATRIX[category];
      const entry = meta.items[itemIdx];
      const seq = list.length + 1;
      list.push({
        id: `MS-${1000 + seq}`,
        title: entry.name,
        category,
        price: entry.price,
        oldPrice: Math.round(entry.price * 1.22),
        rating: Number((4.6 + ((seq % 5) * 0.1)).toFixed(1)),
        reviews: 35 + ((seq * 13) % 290),
        vendor: meta.vendor,
        packaging: packOptions[(itemIdx + catIdx) % packOptions.length],
        stock: 15 + ((seq * 3) % 45),
        image: entry.img,
        badge: seq % 4 === 0 ? 'Top Rated' : seq % 3 === 0 ? 'Best Seller' : 'In Stock',
      });
    }
  }
  return list;
})();

function HeaderAccountBox() {
  const [u, setU] = useState<any>(null);

  useEffect(() => {
    const syncSession = () => {
      try {
        const ls = localStorage.getItem('mstore_user');
        if (ls) {
          const parsed = JSON.parse(ls);
          if (parsed?.email) {
            const hasCookie = /(?:^|;\s*)mstore_auth=/.test(document.cookie);
            if (!hasCookie) {
              const payload = encodeURIComponent(JSON.stringify({ user: parsed, token: localStorage.getItem('mstore_token') || 'mstore-verified-session' }));
              const secureFlag = window.location.protocol === 'https:' ? '; Secure' : '';
              document.cookie = `mstore_auth=${payload}; path=/; max-age=2592000; SameSite=Lax${secureFlag}`;
            }
            setU(parsed);
            return;
          }
        }
        const c = document.cookie.match(/(?:^|;\s*)mstore_auth=([^;]+)/);
        if (c) {
          const p = JSON.parse(decodeURIComponent(c[1]));
          const cu = p?.user || p;
          if (cu?.email) {
            localStorage.setItem('mstore_user', JSON.stringify(cu));
            setU(cu);
            return;
          }
        }
        setU(null);
      } catch {}
    };
    syncSession();
    window.addEventListener('mstore-auth-changed', syncSession);
    window.addEventListener('storage', syncSession);
    window.addEventListener('focus', syncSession);
    return () => {
      window.removeEventListener('mstore-auth-changed', syncSession);
      window.removeEventListener('storage', syncSession);
      window.removeEventListener('focus', syncSession);
    };
  }, []);

  if (!u?.email) {
    return (
      <HeaderAccountBox />
    );
  }

  const displayName = u.fullName || u.name || u.email.split('@')[0] || 'Member';
  const initials = displayName
    .trim()
    .split(/\s+/)
    .map((part: string) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase() || 'ZS';
  const avatarUrl = u.avatar || u.avatarUrl || u.image || u.photoURL || '';

  return (
    <div className="inline-flex items-center gap-2.5 rounded-2xl border border-amber-400/60 bg-slate-950/95 backdrop-blur-xl px-3 py-1.5 text-xs text-white shadow-[0_0_25px_rgba(245,158,11,0.22)]">
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={displayName}
          loading="lazy"
          className="h-8 w-8 rounded-full object-cover ring-2 ring-amber-400"
        />
      ) : (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 font-black text-xs text-slate-950 ring-2 ring-amber-300/60">
          {initials}
        </span>
      )}
      <div className="flex flex-col leading-tight text-left">
        <span className="font-extrabold text-amber-300 capitalize">{displayName}</span>
        <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Signed In • {u.role || 'CUSTOMER'}
        </span>
      </div>
      <Link
        href="/account"
        className="ml-1 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3 py-1.5 font-black text-slate-950 hover:brightness-110 transition"
      >
        Dashboard
      </Link>
      <button
        type="button"
        onClick={() => {
          document.cookie = 'mstore_auth=; path=/; max-age=0; SameSite=Lax';
          localStorage.removeItem('mstore_user');
          localStorage.removeItem('mstore_token');
          window.dispatchEvent(new Event('mstore-auth-changed'));
          window.location.reload();
        }}
        className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-2.5 py-1.5 text-[10px] font-bold text-rose-300 hover:bg-rose-500/20 transition"
      >
        Sign Out
      </button>
    </div>
  );
}

export default function MStoreEnterpriseMarketplace() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<{ product: Product; qty: number }[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [showPinModal, setShowPinModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null); const [selectedProduct, setSelectedProduct] = useState<Product | null>(null); const [photoIndex, setPhotoIndex] = useState(0); const [wishlistIds, setWishlistIds] = useState<string[]>([]); const [compareIds, setCompareIds] = useState<string[]>([]);
  const [toast, setToast] = useState('');

  const apiBase = process.env.NEXT_PUBLIC_API_URL || '';

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      ['v1', 'v2', 'v3', 'v4', 'v5', 'v6'].forEach((v) => localStorage.removeItem(`mstore_custom_catalog_${v}`));
      const saved = localStorage.getItem('mstore_custom_catalog_v7');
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
      localStorage.setItem('mstore_custom_catalog_v7', JSON.stringify(products));
    }
  }, [products]);

  const filtered = products.filter((p) => {
    const matchCat = selectedCategory === 'All Categories' || p.category === selectedCategory;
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
    notify(`Added "${product.title}" to Cart`);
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
      notify('Product Updated!');
    } else {
      setProducts((prev) => [editingProduct, ...prev]);
      fetch(`${apiBase}/catalog/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-admin-pin': '2026' },
        body: JSON.stringify(editingProduct),
      }).catch(() => {});
      notify('New Product Added!');
    }
    setEditingProduct(null);
  };

  const openNewProductForm = () => {
    setEditingProduct({
      id: `MS-${Date.now().toString().slice(-4)}`,
      title: '',
      category: "Men's Fashion & Apparel",
      price: 3500,
      oldPrice: 4200,
      rating: 4.9,
      reviews: 10,
      vendor: 'M Store Official',
      packaging: 'Original Box',
      stock: 25,
      image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80',
      badge: 'New Arrival',
    });
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 font-sans"><div className="pointer-events-none fixed inset-0 z-0 overflow-hidden"><div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full bg-amber-500/20 blur-3xl animate-pulse" /><div className="absolute top-1/2 -right-32 w-[520px] h-[520px] rounded-full bg-indigo-600/20 blur-3xl animate-bounce" style={{animationDuration:"9s"}} /><div className="absolute bottom-0 left-1/3 w-[450px] h-[450px] rounded-full bg-amber-400/15 blur-3xl animate-pulse" /></div>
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
            <a href="/product" className="hover:text-amber-400 transition">Featured Items</a>
            <a href="/checkout" className="hover:text-amber-400 transition">Checkout</a>
            <a href="/policies" className="hover:text-amber-400 transition">Policies & Legal</a>
            <a href="/system-health" className="hover:text-amber-400 transition">System Health</a>
            <a href="/portals" className="text-amber-400 font-bold hover:underline">Seller & Help Center</a>
            <a href="/login" className="text-emerald-400 font-bold hover:underline">Login / Register</a> <a href="/affiliate" className="hover:text-amber-400 transition">Affiliate Portal</a> <a href="/finance" className="hover:text-amber-400 transition">Finance Ledger</a> <a href="/logistics" className="hover:text-amber-400 transition">Logistics</a> <a href="/support" className="hover:text-amber-400 transition">Support</a> <a href="/store" className="hover:text-amber-400 transition">Storefronts</a> <a href="/admin-governance" className="text-amber-300 font-bold hover:underline">Admin KYC & Audit</a> <a href="/seller" className="hover:text-amber-400 transition">Seller Portal</a>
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

      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#0B1120] via-[#1E1B11] to-[#0B1120] border-b border-amber-400/40 shadow-[0_0_30px_rgba(245,158,11,0.2)] px-4 py-4"><div className="bg-gradient-to-r from-amber-500 via-yellow-300 to-amber-500 text-slate-950 text-[11px] font-black text-center py-1 tracking-wide">ROYAL GRAND LAUNCH  FREE NATIONWIDE DELIVERY ON ORDERS ABOVE PKR 5,000 | 100% ESCROW PROTECTED</div>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-600 via-yellow-300 to-amber-500 p-[2px] shadow-[0_0_28px_rgba(251,191,36,0.65)] animate-pulse"><div className="w-full h-full bg-[#090D16] rounded-2xl flex flex-col items-center justify-center"><span className="text-[9px] text-amber-400 leading-none"></span><span className="text-lg font-black bg-gradient-to-r from-amber-300 via-yellow-100 to-amber-400 bg-clip-text text-transparent leading-tight">MS</span></div></div>
            <div>
              <h1 className="text-xl font-black tracking-wide text-white">M STORE</h1>
              <p className="text-[10px] tracking-widest text-amber-400 uppercase">Luxury Global Marketplace</p>
            </div>
          </div>

          <div className="flex-1 max-w-xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 160 products, brands, or categories..."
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
              My Cart ({cart.reduce((s, i) => s + i.qty, 0)})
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
        <div className="bg-gradient-to-r from-[#0F172A] via-[#131C31] to-[#0B1120] border border-amber-400/35 shadow-[0_8px_32px_rgba(245,158,11,0.12)] rounded-3xl p-6 md:p-10 flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <span className="inline-block bg-amber-400/15 text-amber-300 border border-amber-400/30 text-[11px] font-bold px-3.5 py-1 rounded-full">
              Verified Multi-Vendor Ecosystem | Tamper-Proof Packaging | Escrow Protected
            </span>
            <h2 className="text-3xl md:text-4xl font-black text-white leading-tight">
              Shop Quality Products Across Pakistan with Cash on Delivery
            </h2>
            <p className="text-xs md:text-sm text-slate-300">
              Easy shopping with Cash on Delivery, JazzCash, EasyPaisa, and fast nationwide home delivery.
            </p>
          </div>
          <div className="flex gap-3">
            <a href="/login" className="text-emerald-400 font-bold hover:underline">Login / Register</a> <a href="/affiliate" className="hover:text-amber-400 transition">Affiliate Portal</a> <a href="/finance" className="hover:text-amber-400 transition">Finance Ledger</a> <a href="/logistics" className="hover:text-amber-400 transition">Logistics</a> <a href="/support" className="hover:text-amber-400 transition">Support</a> <a href="/store" className="hover:text-amber-400 transition">Storefronts</a> <a href="/admin-governance" className="text-amber-300 font-bold hover:underline">Admin KYC & Audit</a> <a href="/seller" className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-6 py-3 rounded-xl shadow-lg">
              Sell Any Product Worldwide
            </a>
            <a href="/track" className="bg-slate-900 hover:bg-slate-800 text-white border border-slate-700 font-bold text-xs px-6 py-3 rounded-xl">
              Track Shipment
            </a>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-8"><section className="max-w-7xl mx-auto px-4 pt-5"><div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-gradient-to-r from-[#0F172A]/95 via-[#1C1917]/95 to-[#0F172A]/95 border border-amber-400/40 rounded-2xl p-4 shadow-[0_10px_40px_rgba(245,158,11,0.18)]"><div className="flex items-center gap-3"><span className="text-xl"></span><div><p className="text-xs font-black text-amber-300">100% ESCROW PROTECTION</p><p className="text-[11px] text-slate-300">Payment released only after delivery verification</p></div></div><div className="flex items-center gap-3"><span className="text-xl"></span><div><p className="text-xs font-black text-amber-300">EXPRESS INSURED SHIPPING</p><p className="text-[11px] text-slate-300">24-48h dispatch across Pakistan & Global DHL</p></div></div><div className="flex items-center gap-3"><span className="text-xl"></span><div><p className="text-xs font-black text-amber-300">VIP CONCIERGE & 7-DAY RETURN</p><p className="text-[11px] text-slate-300">Dedicated support & instant refund guarantee</p></div></div></div></section>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-extrabold text-white">
            {selectedCategory} ({filtered.length} Products)
          </h3>
          <span className="text-xs text-slate-400">Click any card for 4 photos & full details</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filtered.map((product) => (
            <div key={product.id} onClick={() => { setSelectedProduct(product); setPhotoIndex(0); }} className="cursor-pointer bg-gradient-to-b from-[#11192E]/95 to-[#0A0F1D]/95 backdrop-blur-xl backdrop-blur-md shadow-xl transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_12px_35px_rgba(245,158,11,0.22)] border border-slate-800 hover:border-amber-400/40 rounded-2xl overflow-hidden flex flex-col justify-between transition group">
              <div>
                <div className="relative h-52 bg-slate-950 overflow-hidden">
                  <img loading="lazy" src={product.image} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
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
                    <span className="text-xs text-slate-400 line-through">PKR {product.oldPrice.toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="px-4 pb-4 space-y-2">
                <button onClick={(e) => { e.stopPropagation(); addToCart(product); }}
                  className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-2.5 rounded-xl text-xs transition"
                >
                  Add to Cart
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
                        notify('Product Removed!');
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

            {selectedProduct && (() => {
        const GALLERY_MAP: Record<string, string[]> = {
          jacket: [
            "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80",
            "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600&q=80",
            "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80",
            "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=600&q=80",
            "https://images.unsplash.com/photo-1544441893-675973e31985?w=600&q=80"
          ],
          coat: [
            "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=600&q=80",
            "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?w=600&q=80",
            "https://images.unsplash.com/photo-1544923246-77307dd654cb?w=600&q=80",
            "https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600&q=80",
            "https://images.unsplash.com/photo-1548624313-0396c75e4b1a?w=600&q=80"
          ],
          headphones: [
            "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
            "https://images.unsplash.com/photo-1583394838336-acd977736f90?w=600&q=80",
            "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&q=80",
            "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&q=80",
            "https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=600&q=80"
          ],
          sneakers: [
            "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
            "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&q=80",
            "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=600&q=80",
            "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600&q=80",
            "https://images.unsplash.com/photo-1512374382149-233c42b6a83b?w=600&q=80"
          ],
          watch: [
            "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80",
            "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=600&q=80",
            "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
            "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&q=80",
            "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?w=600&q=80"
          ]
        };
        const titleLow = selectedProduct.title.toLowerCase();
        const foundKey = Object.keys(GALLERY_MAP).find((k) => titleLow.includes(k));
        const variants = foundKey ? GALLERY_MAP[foundKey].filter((u) => u !== selectedProduct.image) : [selectedProduct.image, selectedProduct.image, selectedProduct.image, selectedProduct.image];
        const photos = [selectedProduct.image, variants[0] || selectedProduct.image, variants[1] || selectedProduct.image, variants[2] || selectedProduct.image, variants[3] || selectedProduct.image];
        return (
          <div onClick={() => setSelectedProduct(null)} className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <div onClick={(e) => e.stopPropagation()} className="bg-[#0F172A] border border-amber-400/40 rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2">
              <div className="bg-slate-950 p-4 flex flex-col justify-between gap-3">
                <div className="relative h-72 md:h-80 rounded-2xl overflow-hidden border border-slate-800">
                  <img loading="lazy" src={photos[photoIndex]} alt={selectedProduct.title} className="w-full h-full object-cover transition duration-300" />
                  <span className="absolute top-3 left-3 bg-amber-400 text-slate-950 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                    Style {photoIndex + 1} of 5
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {photos.map((src, i) => (
                    <button key={i} type="button" onClick={() => setPhotoIndex(i)} className={`h-14 rounded-xl overflow-hidden border-2 transition ${photoIndex === i ? 'border-amber-400 scale-105' : 'border-slate-800 opacity-70 hover:opacity-100'}`}>
                      <img loading="lazy" src={src} alt={`Style ${i + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-6 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-amber-400 uppercase">{selectedProduct.category}</span>
                      <h3 className="text-xl font-black text-white mt-1">{selectedProduct.title}</h3>
                    </div>
                    <button onClick={() => setSelectedProduct(null)} className="bg-slate-800 hover:bg-slate-700 text-white px-3 py-1 rounded-lg text-xs font-bold">Close</button>
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="bg-amber-400/20 text-amber-300 px-2.5 py-1 rounded-full font-bold">Rating {selectedProduct.rating} / 5 ({selectedProduct.reviews} Reviews)</span>
                    <span className="text-emerald-400 font-bold">In Stock ({selectedProduct.stock})</span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl font-black text-amber-400">PKR {selectedProduct.price.toLocaleString()}</span>
                    <span className="text-sm text-slate-400 line-through">PKR {selectedProduct.oldPrice.toLocaleString()}</span>
                  </div>
                  <div className="flex flex-wrap gap-2 py-1">
                    {["Camel Brown", "Midnight Black", "Denim Blue", "Charcoal Grey", "Classic Edition"].map((clr, ci) => (
                      <button key={clr} type="button" onClick={() => setPhotoIndex(ci)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${photoIndex === ci ? "bg-amber-400 text-slate-950 border-amber-300" : "bg-slate-900 text-slate-200 border-slate-700 hover:border-amber-400"}`}>{clr}</button>
                    ))}
                  </div>
                  <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 space-y-2 text-xs text-slate-300">
                    <p className="font-bold text-amber-300">Product Details & Description</p>
                    <p>{selectedProduct.description}</p>
                    <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-1">
                      <li>Seller: {selectedProduct.vendor}</li>
                      <li>Delivery: 2 to 4 Working Days across Pakistan & Worldwide</li>
                      <li>Payment: Cash on Delivery, EasyPaisa, JazzCash & Cards</li>
                    </ul>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => { addToCart(selectedProduct); setSelectedProduct(null); }} className="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3 rounded-xl text-xs transition">Add to Cart</button><div className="flex gap-1.5 mt-1.5"><button type="button" onClick={(e) => { e.stopPropagation(); setWishlistIds((w) => w.includes(product.id) ? w.filter((x) => x !== product.id) : [...w, product.id]); }} className="flex-1 bg-slate-900 border border-slate-700 hover:border-amber-400 text-[10px] font-bold py-1 rounded-lg text-amber-300">{wishlistIds.includes(product.id) ? "Saved in Wishlist" : "+ Wishlist"}</button><button type="button" onClick={(e) => { e.stopPropagation(); setCompareIds((cList) => cList.includes(product.id) ? cList.filter((x) => x !== product.id) : [...cList.slice(-2), product.id]); }} className="flex-1 bg-slate-900 border border-slate-700 hover:border-sky-400 text-[10px] font-bold py-1 rounded-lg text-sky-300">{compareIds.includes(product.id) ? "Comparing" : "+ Compare"}</button></div>
                  <button onClick={() => { addToCart(selectedProduct); window.location.href = '/checkout'; }} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-5 py-3 rounded-xl text-xs transition">Buy Now</button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <form onSubmit={verifyAdminPin} className="bg-[#0F172A] border border-amber-400/40 shadow-2xl rounded-2xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-bold text-white">Security Admin Verification</h3>
            <p className="text-xs text-slate-400">Enter Security PIN to manage products, prices & photos.</p>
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
          <form onSubmit={handleSaveProduct} className="bg-[#0F172A] border border-amber-400/40 shadow-2xl rounded-2xl p-6 max-w-md w-full space-y-3">
            <h3 className="text-lg font-bold text-white">Add or Edit Product</h3>
            <input
              required
              value={editingProduct.title}
              onChange={(e) => setEditingProduct({ ...editingProduct, title: e.target.value })}
              placeholder="Product Name"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white"
            />
            <input required list="all-world-cats" value={editingProduct.category} onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })} placeholder="Type Any Category in the World (e.g. Fashion, Electronics, Auto, Home, Sports, Books, Toys...)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white" /><datalist id="all-world-cats">{CATEGORIES.slice(1).map((c) => <option key={c} value={c} />)}<option value="All-in-One Global Products" /><option value="Automobiles & Bikes" /><option value="Sports & Fitness" /><option value="Books & Stationery" /><option value="Toys & Baby Care" /><option value="Furniture & Decor" /><option value="Real Estate & Services" /></datalist>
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
              <option value="Original Box">Original Box</option>
              <option value="Gift Packing">Gift Packing</option>
              <option value="Fast Delivery">Fast Delivery</option>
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
              <button type="submit" className="flex-1 bg-amber-400 text-slate-950 font-bold py-2.5 rounded-xl text-xs">Save Product</button>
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
                <h3 className="text-lg font-extrabold text-white">Shopping Cart</h3>
                <button onClick={() => setCartOpen(false)} className="text-slate-400 hover:text-white text-sm">Close</button>
              </div>
              {cart.length === 0 ? (
                <p className="text-xs text-slate-400 py-10 text-center">Your cart is empty.</p>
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
                <span>Total Amount</span>
                <span className="text-amber-400">PKR {cartTotal.toLocaleString()}</span>
              </div>
              <button
                onClick={() => { window.location.href = '/checkout'; }}
                className="w-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold py-3 rounded-xl text-xs"
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}




