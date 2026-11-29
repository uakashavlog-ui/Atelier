import React from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { SizeGuideModal } from './SizeGuideModal';

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Navbar />
      <main className="flex-1 page-enter">{children}</main>
      <Footer />
      <MobileBottomNav />
      <FloatingWhatsApp />
      <SizeGuideModal />
    </div>
  );
}
