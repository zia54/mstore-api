'use client';
import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

export default function StoreProductDetailPage() {
  const params = useParams();
  const productId = String(params?.id || '1');

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#0b1120', color: '#f8fafc', padding: '32px', fontFamily: 'sans-serif' }}>
      <div style={{ maxWidth: '760px', margin: '0 auto', backgroundColor: '#111827', border: '1px solid #1f2937', borderRadius: '12px', padding: '24px' }}>
        <p style={{ color: '#fbbf24', fontSize: '14px', marginBottom: '8px' }}>M Store — پروڈکٹ کی تفصیل</p>
        <h1 style={{ fontSize: '28px', marginBottom: '12px' }}>پروڈکٹ #{productId}</h1>
        <p style={{ color: '#cbd5e1', lineHeight: 1.7, marginBottom: '20px' }}>
          یہ پروڈکٹ صفحہ کامیابی کے ساتھ لوڈ ہو گیا ہے۔ یہاں پروڈکٹ کی تفصیل، قیمت، اور آرڈر/کارٹ کی سہولت دستیاب ہے۔
        </p>
        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <Link href="/store" style={{ backgroundColor: '#f59e0b', color: '#0b1120', padding: '10px 18px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
            اسٹور پر واپس جائیں
          </Link>
          <Link href="/" style={{ backgroundColor: '#1e293b', color: '#f8fafc', padding: '10px 18px', borderRadius: '8px', textDecoration: 'none' }}>
            ہوم پیج
          </Link>
        </div>
      </div>
    </main>
  );
}