import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MobileBottomNav } from './MobileBottomNav';
import { FloatingWhatsApp } from './FloatingWhatsApp';
import { SizeGuideModal } from './SizeGuideModal';

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const mainRef = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const selector = 'section:not(.hero-reveal), .product-grid, [data-scroll-reveal]';
    let observer: IntersectionObserver | null = null;
    if (!reducedMotion && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer?.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });
    }

    const register = (element: Element) => {
      if (element.classList.contains('scroll-reveal')) return;
      element.classList.add('scroll-reveal');
      if (reducedMotion || !observer) element.classList.add('is-visible');
      else observer.observe(element);
    };
    const scan = (node: Node) => {
      if (!(node instanceof Element)) return;
      if (node.matches(selector)) register(node);
      node.querySelectorAll(selector).forEach(register);
    };

    root.querySelectorAll(selector).forEach(register);
    const mutations = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach(scan));
    });
    mutations.observe(root, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer?.disconnect();
    };
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Navbar />
      <main ref={mainRef} className="flex-1 page-enter">{children}</main>
      <Footer />
      <MobileBottomNav />
      <FloatingWhatsApp />
      <SizeGuideModal />
    </div>
  );
}
