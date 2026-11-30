import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchBanners,
  fetchCategories,
  fetchProducts,
  fetchRecentApprovedReviews,
  subscribeNewsletter,
} from '../services/storeBackend';
import { useStore } from '../store/StoreContext';
import { formatPKR, formatShortDate } from '../lib/format';
import { Banner, Category, Product, Review } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { ProductCard } from '../components/storefront/ProductCard';
import { ProductCardSkeleton, SafeImage } from '../components/common/CommonUi';

export function HomePage() {
  const { settings, brandDisplayName, showToast } = useStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchBanners(),
      fetchCategories(),
      fetchProducts(),
      fetchRecentApprovedReviews(),
    ])
      .then(([b, c, p, r]) => {
        if (!active) return;
        setBanners(b);
        setCategories(c);
        setProducts(p);
        setReviews(r);
      })
      .catch(() => {
        if (active) {
          setLoadError(true);
          showToast('Some store content could not be loaded. Please refresh and try again.', 'error');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [banners.length]);


  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('[data-motion-section]');
    if (!('IntersectionObserver' in window)) {
      sections.forEach((section) => section.classList.add('motion-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('motion-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const currentBanner = banners[activeSlide] || banners[0];
  const heroTitleLines = (currentBanner?.title || 'New Season.\nNew Style.').split('\n');
  const newArrivals = products.filter((p) => p.is_new).slice(0, 4);
  const bestSellers = products.filter((p) => p.is_best_seller).slice(0, 4);
  const womenPick = products
    .filter((p) => p.gender === 'women' || p.gender === 'unisex')
    .slice(0, 4);
  const menPick = products
    .filter((p) => p.gender === 'men' || p.gender === 'unisex')
    .slice(0, 4);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await subscribeNewsletter(newsletterEmail);
      setNewsletterEmail('');
      showToast('Subscribed! Welcome to early drops & seasonal offers.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Subscription failed.', 'error');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <StorefrontLayout>
      {/* HERO BANNER CAROUSEL */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-4 lg:pt-6 hero-reveal">
        <div className="relative rounded-2xl overflow-hidden bg-inverse-surface text-white min-h-[380px] sm:min-h-[460px] lg:min-h-[520px] flex items-end shadow-lg">
          {currentBanner && (
            <div key={currentBanner.id} className="hero-banner-curtain">
              <SafeImage
                src={currentBanner.image_url}
                alt={currentBanner.title}
                className="hero-image-motion absolute inset-0 w-full h-full object-cover object-center"
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-on-surface/85 via-on-surface/40 to-transparent lg:bg-gradient-to-r lg:from-on-surface/85 lg:via-on-surface/45 lg:to-transparent" />

          <div className="relative z-10 p-6 sm:p-10 lg:p-14 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-brand-whatsapp" />
              <span>{brandDisplayName} • Pakistan COD Ready</span>
            </div>

            <h1
              key={`${currentBanner?.id || 'default'}-hero-title`}
              className="font-display-hero text-display-hero-mobile lg:text-display-hero"
            >
              {heroTitleLines.map((line, index) => (
                <span
                  key={`${currentBanner?.id || 'default'}-${index}`}
                  className="hero-title-line block"
                  style={{ animationDelay: `${index * 150}ms` }}
                >
                  {line}
                </span>
              ))}
            </h1>

            <p
              key={`${currentBanner?.id || 'default'}-hero-copy`}
              className="text-body-md lg:text-body-lg text-white/90 max-w-xl hero-copy-reveal"
              style={{ animationDelay: `${heroTitleLines.length * 150}ms` }}
            >
              {currentBanner?.subtitle ||
                'Contemporary silhouettes delivered nationwide with Cash on Delivery.'}
            </p>

            <div
              key={`${currentBanner?.id || 'default'}-hero-cta`}
              className="flex flex-wrap items-center gap-3 pt-2 hero-cta-reveal"
              style={{ animationDelay: `${heroTitleLines.length * 150 + 150}ms` }}
            >
              <Link
                to={currentBanner?.button_link || '/category/new-arrivals'}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container hover:bg-primary-hover text-white font-label-button text-sm font-semibold shadow-md transition-colors"
              >
                <span>{currentBanner?.button_text || 'Shop Now'}</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
              <Link
                to="/category/sale"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-sm font-semibold transition-colors"
              >
                <span>Explore Sale</span>
              </Link>
            </div>
          </div>

          {banners.length > 1 && (
            <div className="absolute bottom-5 right-6 z-10 flex items-center gap-2">
              {banners.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`View banner ${idx + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeSlide ? 'w-7 bg-white' : 'w-2 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {loadError && !loading && (
        <div data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-6">
          <div className="rounded-xl border border-border-subtle bg-white p-4 text-sm text-muted-text" role="status">
            Store collections are temporarily unavailable. Please refresh the page to retry.
          </div>
        </div>
      )}

      {/* CATEGORY CHIPS */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-6">
        <div className="flex items-center gap-2.5 overflow-x-auto pb-2">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-border-subtle hover:border-primary-container hover:text-primary-container text-sm font-semibold text-on-surface whitespace-nowrap transition-colors shadow-2xs shrink-0"
            >
              <span>{cat.name}</span>
            </Link>
          ))}
          <Link
            to="/category/sale"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-status-sale/10 border border-status-sale/25 text-status-sale text-sm font-semibold whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">local_offer</span>
            <span>Sale</span>
          </Link>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-10 lg:pt-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
              Fresh Drop
            </p>
            <h2 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              New Arrivals
            </h2>
          </div>
          <Link
            to="/category/new-arrivals"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary-container hover:underline shrink-0"
          >
            <span>View All</span>
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        </div>

        <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {loading
            ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
            : newArrivals.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* BEST SELLERS */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-12 lg:pt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
              Most Loved Across Pakistan
            </p>
            <h2 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              Best Sellers
            </h2>
          </div>
          <Link
            to="/category/best-sellers"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary-container hover:underline shrink-0"
          >
            <span>View All</span>
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        </div>

        <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {loading
            ? [1, 2, 3, 4].map((n) => <ProductCardSkeleton key={n} />)
            : bestSellers.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>

      {/* PROMO COD & FREE SHIPPING BANNER */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-12 lg:pt-16">
        <div className="rounded-2xl bg-gradient-to-r from-primary to-primary-container text-white p-6 sm:p-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 text-[11px] font-bold uppercase tracking-wider">
              Cash on Delivery Nationwide
            </span>
            <h2 className="font-headline-lg lg:font-headline-xl text-2xl lg:text-3xl font-bold">
              Free Shipping on Orders Above {formatPKR(settings.free_shipping_min)}
            </h2>
            <p className="text-sm sm:text-base text-white/85">
              Shipping below this threshold is {formatPKR(settings.shipping_fee)}. Enter an active coupon code at checkout for any available offer. Pay cash when your parcel arrives.
            </p>
          </div>
          <Link
            to="/category/all"
            className="px-6 py-3 rounded-lg bg-white text-primary-container font-semibold text-sm hover:bg-surface-secondary transition-colors shrink-0"
          >
            Shop Full Collection
          </Link>
        </div>
      </section>

      {/* WOMEN'S & MEN'S CURATED ROWS */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-12 lg:pt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
              Curated Fits
            </p>
            <h2 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              Women&apos;s Edit
            </h2>
          </div>
          <Link
            to="/category/womens"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary-container hover:underline shrink-0"
          >
            <span>Shop Women</span>
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        </div>
        <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {womenPick.map((product) => (
            <ProductCard key={`w-${product.id}`} product={product} />
          ))}
        </div>
      </section>

      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-12 lg:pt-16">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
              Heavyweight Essentials
            </p>
            <h2 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              Men&apos;s Edit
            </h2>
          </div>
          <Link
            to="/category/mens"
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary-container hover:underline shrink-0"
          >
            <span>Shop Men</span>
            <span className="material-symbols-outlined text-[18px]">chevron_right</span>
          </Link>
        </div>
        <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {menPick.map((product) => (
            <ProductCard key={`m-${product.id}`} product={product} />
          ))}
        </div>
      </section>

      {/* SHOP BY CATEGORY HANGER TILES */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-12 lg:pt-16">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
            Browse Departments
          </p>
          <h2 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
            Shop by Category
          </h2>
        </div>

        <div className="grid product-grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group flex flex-col items-center transition-transform duration-200 hover:-translate-y-1"
            >
              <div className="-mb-2 relative z-10 text-outline-variant group-hover:text-primary-container transition-colors">
                <svg width="36" height="18" viewBox="0 0 36 18" fill="none">
                  <path
                    d="M18 2C19.8 2 21 3.3 21 4.8C21 6.1 20 7 18.8 7.5L18 8V10M18 10L4 16.5H32L18 10Z"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div className="w-full hanger-card-pivot relative aspect-[4/3] rounded-xl overflow-hidden border border-border-subtle bg-white shadow-xs group-hover:shadow-lg transition-shadow duration-200">
                <SafeImage
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-on-surface/75 via-on-surface/15 to-transparent flex items-end p-3.5">
                  <div className="flex items-center justify-between w-full text-white">
                    <span className="font-headline-sm font-bold text-sm sm:text-base">
                      {cat.name}
                    </span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* VERIFIED REVIEWS */}
      {reviews.length > 0 && (
        <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-12 lg:pt-16">
          <div className="mb-6">
            <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
              Verified COD Buyers
            </p>
            <h2 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              Reviewed Across Pakistan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reviews.slice(0, 3).map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-xl border border-border-subtle p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-0.5 text-status-warning">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <span
                        key={idx}
                        className="material-symbols-outlined material-symbols-filled text-[16px]"
                      >
                        star
                      </span>
                    ))}
                  </div>
                  <span className="text-xs text-muted-text">{formatShortDate(rev.created_at)}</span>
                </div>
                <p className="text-sm text-body-text leading-relaxed">&ldquo;{rev.comment}&rdquo;</p>
                <div className="flex items-center gap-2 pt-1 text-xs">
                  <span className="font-bold text-on-surface">{rev.author_name}</span>
                  <span className="text-status-success font-medium inline-flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-[14px]">verified</span>
                    Verified Buyer
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* NEWSLETTER STRIP */}
      <section data-motion-section className="motion-section max-w-7xl mx-auto px-4 lg:px-10 pt-12 lg:pt-16">
        <div className="bg-white rounded-2xl border border-border-subtle p-6 sm:p-10 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center lg:text-left">
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Join the {brandDisplayName} Drop List
            </h2>
            <p className="text-body-sm text-muted-text">
              Get updates about new collections, restocks, and store announcements.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="w-full max-w-md flex gap-2">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="you@example.com"
              className="flex-1 px-4 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
            <button
              type="submit"
              disabled={subscribing}
              className="px-5 py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors shrink-0 disabled:opacity-60"
            >
              {subscribing ? 'Joining...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </section>
    </StorefrontLayout>
  );
}
