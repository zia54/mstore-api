import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mstore-api.vercel.app';
  const now = new Date();

  const routes = [
    '',
    '/store',
    '/seller',
    '/affiliate',
    '/track',
    '/checkout',
    '/support',
    '/policies',
    '/about',
    '/login',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route === '/store' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : route === '/store' || route === '/seller' ? 0.9 : 0.7,
  }));
}
