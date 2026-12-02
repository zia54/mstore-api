import Link from 'next/link';

export default function ProductRoutePage() {
  return (
    <main style={{ maxWidth: 760, margin: '40px auto', padding: 24, fontFamily: 'sans-serif', lineHeight: 1.6 }}>
      <h1>M Store Product Details</h1>
      <p>Live product catalog, stock status, pricing, and checkout are available in the main storefront.</p>
      <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
        <Link href="/store" style={{ padding: '10px 16px', background: '#111', color: '#fff', textDecoration: 'none', borderRadius: 6 }}>Back to Storefront</Link>
        <Link href="/" style={{ padding: '10px 16px', border: '1px solid #111', color: '#111', textDecoration: 'none', borderRadius: 6 }}>Home</Link>
      </div>
    </main>
  );
}