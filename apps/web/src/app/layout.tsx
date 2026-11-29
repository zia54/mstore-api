import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'M Store | Enterprise Multi-Vendor Marketplace | Pakistan & Global',
  description: 'Shop verified luxury fashion, electronics, branded shoes, watches, perfumes, and daily essentials with 100% Escrow Buyer Protection, Raast, JazzCash, Easypaisa & COD.',
  keywords: ['M Store', 'Pakistan Online Shopping', 'Escrow Marketplace', 'Branded Shoes', 'Electronics', 'Luxury Watches', 'Raast Payment'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#070B14] text-slate-100 antialiased">
        {children}
        <a
          href="https://wa.me/923472310484?text=Assalam-o-Alaikum%20M%20Store%20Support%2C%20I%20need%20help%20with%20an%20order."
          target="_blank"
          rel="noopener noreferrer"
          aria-label="WhatsApp Live Support"
          className="fixed bottom-5 left-5 z-50 flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-4 py-3 rounded-full shadow-2xl transition"
        >
          <span> | WhatsApp Concierge</span>
        </a>
      </body>
    </html>
  );
}