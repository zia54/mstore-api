import { redirect } from 'next/navigation';

export default async function LegacyProductRedirect({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; sku?: string }>;
}) {
  const sp = await searchParams;
  const target = sp?.id || sp?.sku || 'featured';
  redirect(`/store/product/${encodeURIComponent(target)}`);
}
