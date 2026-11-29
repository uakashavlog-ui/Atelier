import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchCategories, fetchProducts, ProductQueryParams } from '../services/storeBackend';
import { Category, Product } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { ProductCard } from '../components/storefront/ProductCard';
import { EmptyState, ProductCardSkeleton } from '../components/common/CommonUi';
import { Modal } from '../components/common/Modal';

const SIZE_OPTIONS = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '40', '41', '42', '43', 'One Size'];
const COLOR_OPTIONS = ['Cobalt', 'Black', 'Grey', 'Green', 'White', 'Navy', 'Olive'];

const SLUG_LABELS: Record<string, string> = {
  all: 'All Collections',
  sale: 'Seasonal Sale',
  'new-arrivals': 'New Arrivals',
  'best-sellers': 'Best Sellers',
  men: "Men's Apparel",
  women: "Women's Apparel",
};

export function CategoryPage() {
  const { slug = 'all' } = useParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [minPrice, setMinPrice] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minRating, setMinRating] = useState<number | undefined>(undefined);
  const [sort, setSort] = useState<ProductQueryParams['sort']>('newest');
  const [visibleCount, setVisibleCount] = useState(8);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    fetchCategories().then(setCategories).catch(() => setLoadError(true));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    fetchProducts({
      categorySlug: slug,
      sizes: selectedSizes,
      colors: selectedColors,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      minRating,
      sort,
    })
      .then((res) => {
        if (active) setProducts(res);
      })
      .catch(() => {
        if (active) {
          setProducts([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug, selectedSizes, selectedColors, minPrice, maxPrice, minRating, sort]);

  const title = useMemo(() => {
    const matched = categories.find((c) => c.slug === slug);
    if (matched) return matched.name;
    return SLUG_LABELS[slug] || slug.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
  }, [categories, slug]);

  const toggleItem = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const clearFilters = () => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setMinPrice('');
    setMaxPrice('');
    setMinRating(undefined);
  };

  const activeFilterCount =
    selectedSizes.length +
    selectedColors.length +
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (minRating ? 1 : 0);

  const FilterControls = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="font-headline-sm font-bold text-sm uppercase tracking-wider text-on-surface">
          Filters
        </h2>
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-xs font-semibold text-primary-container hover:underline"
          >
            Clear All ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Size */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-text mb-2.5">Size</h3>
        <div className="flex flex-wrap gap-1.5">
          {SIZE_OPTIONS.map((sz) => {
            const active = selectedSizes.includes(sz);
            return (
              <button
                key={sz}
                type="button"
                onClick={() => toggleItem(selectedSizes, setSelectedSizes, sz)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                  active
                    ? 'bg-primary-container text-white border-primary-container'
                    : 'bg-white text-on-surface border-border-subtle hover:border-primary-container'
                }`}
              >
                {sz}
              </button>
            );
          })}
        </div>
      </div>

      {/* Color */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-text mb-2.5">Color</h3>
        <div className="flex flex-wrap gap-1.5">
          {COLOR_OPTIONS.map((col) => {
            const active = selectedColors.includes(col);
            return (
              <button
                key={col}
                type="button"
                onClick={() => toggleItem(selectedColors, setSelectedColors, col)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                  active
                    ? 'bg-primary-fixed text-primary-container border-primary-container font-semibold'
                    : 'bg-white text-body-text border-border-subtle hover:border-primary-container'
                }`}
              >
                {col}
              </button>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-text mb-2.5">
          Price (PKR)
        </h3>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min Rs."
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-xs focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
          <input
            type="number"
            min={0}
            placeholder="Max Rs."
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-xs focus:outline-none focus:ring-2 focus:ring-primary-container"
          />
        </div>
      </div>

      {/* Rating */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-muted-text mb-2.5">
          Minimum Rating
        </h3>
        <div className="flex gap-2">
          {[4.5, 4.0].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setMinRating(minRating === r ? undefined : r)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                minRating === r
                  ? 'bg-primary-container text-white border-primary-container'
                  : 'bg-white text-on-surface border-border-subtle'
              }`}
            >
              {r}★ & Up
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const visibleProducts = products.slice(0, visibleCount);

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 lg:px-10 py-6 lg:py-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="text-xs text-muted-text flex items-center gap-1.5 mb-4">
          <Link to="/" className="hover:text-primary-container">Home</Link>
          <span>/</span>
          <span className="text-on-surface font-medium">{title}</span>
        </nav>

        {/* Header & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border-subtle">
          <div>
            <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
              {title}
            </h1>
            <p className="text-body-sm text-muted-text mt-0.5 tabular-nums">
              {loading ? 'Loading styles...' : `${products.length} items available for COD`}
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border-subtle bg-white text-xs font-semibold text-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span>Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ''}</span>
            </button>

            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value as ProductQueryParams['sort'])}
              className="px-3.5 py-2 rounded-lg border border-border-subtle bg-white text-xs sm:text-sm font-medium text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
            >
              <option value="newest">Sort: Newest</option>
              <option value="popularity">Sort: Popularity</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 pt-6 items-start">
          <aside className="hidden lg:block bg-white rounded-xl border border-border-subtle p-5 sticky top-24">
            <FilterControls />
          </aside>

          <div>
            {loading ? (
              <div className="grid product-grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <ProductCardSkeleton key={n} />
                ))}
              </div>
            ) : visibleProducts.length === 0 ? (
              <EmptyState
                icon="search_off"
                title={loadError ? "Unable to load styles" : "No matching styles found"}
                description={loadError ? "The collection service is temporarily unavailable. Please refresh and try again." : "Try clearing a filter or explore our New Arrivals and Best Sellers."}
                action={
                  <button
                    type="button"
                    onClick={() => (loadError ? window.location.reload() : clearFilters())}
                    className="px-5 py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
                  >
                    {loadError ? 'Try Again' : 'Reset Filters'}
                  </button>
                }
              />
            ) : (
              <>
                <div className="grid product-grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
                  {visibleProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {visibleCount < products.length && (
                  <div className="mt-8 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 8)}
                      className="px-6 py-2.5 rounded-lg border border-border-subtle bg-white hover:border-primary-container text-sm font-semibold text-on-surface transition-colors"
                    >
                      Load More ({products.length - visibleCount} remaining)
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filter Sheet */}
      <Modal
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Products"
      >
        <FilterControls />
        <button
          type="button"
          onClick={() => setMobileFilterOpen(false)}
          className="mt-6 w-full py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
        >
          Show {products.length} Results
        </button>
      </Modal>
    </StorefrontLayout>
  );
}
