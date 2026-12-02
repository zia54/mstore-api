import Link from 'next/link';

export default function ProductFallbackPage() {
  return (
    <main style={{ maxWidth: 720, margin: '40px auto', padding: 24, fontFamily: 'sans-serif' }}>
      <h1>M Store Product View</h1>
      <p>Product details and checkout are available on the main storefront.</p>
      <Link href="/store">Back to Storefront</Link>
    </main>
  );
}
