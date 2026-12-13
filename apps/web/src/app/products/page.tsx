import { redirect } from 'next/navigation';

export default async function ProductsIndexRedirect({
  searchParams,
}: {
  searchParams: Promise<{ id?: string; sku?: string }>;
}) {
  const sp = await searchParams;
  if (sp?.id || sp?.sku) {
    redirect(`/store/product/${encodeURIComponent(sp.id || sp.sku || '')}`);
  }
  redirect('/store');
}
