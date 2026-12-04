'use client';
import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function StoreProductDetailPage() {
  const params = useParams();
  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif', background: '#0f172a', color: '#f8fafc', minHeight: '100vh' }}>
      <h1>M Store Product</h1>
      <p>Product ID: {String(params?.id || 'item')}</p>
      <Link href="/store" style={{ color: '#fbbf24' }}>Back to Store</Link>
    </div>
  );
}