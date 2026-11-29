import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, ProductQueryParams } from '../services/storeBackend';
import { useStore } from '../store/StoreContext';
import { buildWhatsAppHref } from '../lib/whatsapp';
import { Product } from '../types/database';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { ProductCard } from '../components/storefront/ProductCard';
import { EmptyState, ProductCardSkeleton, WhatsAppIcon } from '../components/common/CommonUi';

const TRENDING_TERMS = ['hoodie', 'cargo', 'sneakers', 'jacket', 'cap'];

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings, brandDisplayName } = useStore();

  const initialQ = searchParams.get('q') || '';
  const [queryInput, setQueryInput] = useState(initialQ);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQ);
  const [quickFilter, setQuickFilter] = useState<'all' | 'under3500' | 'sale'>('all');
  const [sort, setSort] = useState<ProductQueryParams['sort']>('popularity');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setQueryInput(searchParams.get('q') || '');
  }, [searchParams]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      setDebouncedQuery(queryInput);
    }, 250);
    return () => window.clearTimeout(t);
  }, [queryInput]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    fetchProducts({
      search: debouncedQuery,
      categorySlug: quickFilter === 'sale' ? 'sale' : undefined,
      maxPrice: quickFilter === 'under3500' ? 3500 : undefined,
      sort,
    })
      .then((list) => {
        if (active) setResults(list);
      })
      .catch(() => {
        if (active) {
          setResults([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [debouncedQuery, quickFilter, sort]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams(queryInput.trim() ? { q: queryInput.trim() } : {});
  };

  const stylistWa = buildWhatsAppHref(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${brandDisplayName}! I am looking for "${debouncedQuery || 'streetwear'}" on your store.`,
  );

  return (
    <StorefrontLayout>
      <div className="max-w-7xl mx-auto px-4 lg:px-10 py-6 lg:py-8 space-y-6">
        <form onSubmit={handleSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <span className="material-symbols-outlined text-[20px] text-muted-text absolute left-3.5 top-1/2 -translate-y-1/2">
              search
            </span>
            <input
              type="search"
              value={queryInput}
              onChange={(e) => {
                setQueryInput(e.target.value);
                setSearchParams(e.target.value.trim() ? { q: e.target.value.trim() } : {}, {
                  replace: true,
                });
              }}
              placeholder="Search hoodies, cargos, sneakers, jackets..."
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-border-subtle bg-white text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-3 rounded-xl bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-on-surface tabular-nums">
              {results.length} results
              {debouncedQuery ? (
                <>
                  {' '}
                  for <span className="text-primary-container">&ldquo;{debouncedQuery}&rdquo;</span>
                </>
              ) : null}
            </span>

            <div className="flex items-center gap-1.5 ml-0 sm:ml-3">
              {[
                { key: 'all', label: 'All' },
                { key: 'under3500', label: 'Under Rs. 3,500' },
                { key: 'sale', label: 'On Sale' },
              ].map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => setQuickFilter(chip.key as 'all' | 'under3500' | 'sale')}
                  className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                    quickFilter === chip.key
                      ? 'bg-primary-container text-white border-primary-container'
                      : 'bg-white text-body-text border-border-subtle'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          <select
            aria-label="Sort search results"
            value={sort}
            onChange={(e) => setSort(e.target.value as ProductQueryParams['sort'])}
            className="px-3.5 py-2 rounded-lg border border-border-subtle bg-white text-xs sm:text-sm font-medium"
          >
            <option value="popularity">Sort: Relevance</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>
        </div>

        {loading ? (
          <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <ProductCardSkeleton key={n} />
            ))}
          </div>
        ) : results.length === 0 ? (
          <EmptyState
            icon="search_off"
            title={loadError ? "Search is temporarily unavailable" : "No styles matched your search"}
            description={loadError ? "We could not load search results. Check your connection and try again." : "Try one of our trending keywords below or ask our team on WhatsApp."}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {TRENDING_TERMS.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      setQueryInput(term);
                      setSearchParams({ q: term });
                    }}
                    className="px-3.5 py-1.5 rounded-lg bg-surface-secondary border border-border-subtle text-xs font-semibold text-on-surface hover:border-primary-container"
                  >
                    &ldquo;{term}&rdquo;
                  </button>
                ))}
              </div>
            }
          />
        ) : (
          <div className="grid product-grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {results.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Stylist CTA Card */}
        <div className="bg-white rounded-xl border border-border-subtle p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-headline-sm font-bold text-base text-on-surface">
              Looking for another fit or restock?
            </h2>
            <p className="text-xs text-muted-text mt-0.5">
              Popular searches:{' '}
              {TRENDING_TERMS.map((t, i) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setQueryInput(t);
                    setSearchParams({ q: t });
                  }}
                  className="text-primary-container font-semibold hover:underline mr-2"
                >
                  {t}
                  {i < TRENDING_TERMS.length - 1 ? ',' : ''}
                </button>
              ))}
            </p>
          </div>
          {stylistWa && (
            <a
              href={stylistWa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-whatsapp text-white text-xs font-semibold shrink-0"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Chat with us on WhatsApp</span>
            </a>
          )}
        </div>
      </div>
    </StorefrontLayout>
  );
}
