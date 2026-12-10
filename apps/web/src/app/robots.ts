import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mstore-api.vercel.app';
  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/store', '/about', '/seller', '/affiliate', '/track', '/policies', '/support'],
        disallow: ['/admin', '/admin-governance', '/orders-admin', '/finance', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
