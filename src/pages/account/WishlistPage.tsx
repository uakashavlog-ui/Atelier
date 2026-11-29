import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProducts } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { Product } from '../../types/database';
import { AccountLayout } from '../../components/account/AccountLayout';
import { ProductCard } from '../../components/storefront/ProductCard';
import { EmptyState, ProductCardSkeleton } from '../../components/common/CommonUi';

export function WishlistPage() {
  const { wishlistIds, showToast } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    setLoadError(false);
    fetchProducts()
      .then((all) => setProducts(all.filter((p) => wishlistIds.includes(p.id))))
      .catch(() => {
        setLoadError(true);
        showToast('Wishlist products could not be loaded. Refresh and try again.', 'error');
      })
      .finally(() => setLoading(false));
  }, [wishlistIds, showToast]);

  return (
    <AccountLayout
      title="Saved Wishlist"
      subtitle={`${products.length} saved style(s) ready to add to your bag`}
    >
      {loading ? (
        <div className="grid product-grid grid-cols-2 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon="favorite"
          title={loadError ? "Wishlist temporarily unavailable" : "Your wishlist is empty"}
          description={loadError ? "We could not load your saved products. Refresh and try again." : "Tap the heart icon on any product to save your favorite fits for later."}
          action={
            <Link
              to="/category/all"
              className="px-5 py-2.5 rounded-lg bg-primary-container text-white text-sm font-semibold"
            >
              Explore Styles
            </Link>
          }
        />
      ) : (
        <div className="grid product-grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-5">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </AccountLayout>
  );
}
