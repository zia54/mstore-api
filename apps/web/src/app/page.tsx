import React from 'react';
import { FuturisticHeader } from '@/components/FuturisticHeader';
import { Futuristic3DStorefrontShowcase } from '@/components/Futuristic3DStorefrontShowcase';
import { LuxuryMarketplaceFooter } from '@/components/CategoryHeroShowcase';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B0A08] text-[#F5F0E6]">
      <FuturisticHeader />
      <main>
        <Futuristic3DStorefrontShowcase />
      </main>
      <LuxuryMarketplaceFooter />
    </div>
  );
}
