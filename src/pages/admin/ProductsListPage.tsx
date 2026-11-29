import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteProductsAdmin, fetchCategories, fetchProducts } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { formatPKR } from '../../lib/format';
import { getEffectiveUnitPrice } from '../../lib/cartMath';
import { Category, Product } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { SafeImage } from '../../components/common/CommonUi';

export function ProductsListPage() {
  const { showToast } = useStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const load = () => {
    setLoading(true);
    setLoadError(false);
    Promise.all([fetchProducts({ includeUnpublished: true }), fetchCategories(true)])
      .then(([p, c]) => {
        setProducts(p);
        setCategories(c);
      })
      .catch(() => {
        setLoadError(true);
        showToast('Products could not be loaded. Refresh and try again.', 'error');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [showToast]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryId !== 'all' && p.category_id !== categoryId) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (!p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [products, categoryId, search]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleBulkDelete = async () => {
    await deleteProductsAdmin(selectedIds);
    showToast(`Deleted ${selectedIds.length} product(s).`, 'info');
    setSelectedIds([]);
    setConfirmBulkDelete(false);
    load();
  };

  if (!loading && loadError) {
    return (
      <AdminLayout title="Products">
        <div className="rounded-xl border border-border-subtle bg-white p-6 text-sm text-muted-text" role="alert">
          Product data is temporarily unavailable. Refresh the page to try again.
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title="Products Catalog"
      subtitle={`${products.length} total styles in storefront catalog`}
      actions={
        <div className="flex items-center gap-2">
          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={() => setConfirmBulkDelete(true)}
              className="px-3.5 py-2 rounded-lg bg-status-sale text-white text-xs font-semibold"
            >
              Delete Selected ({selectedIds.length})
            </button>
          )}
          <Link
            to="/admin/products/new"
            className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Add Product</span>
          </Link>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategoryId('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
              categoryId === 'all'
                ? 'bg-primary-container text-white border-primary-container'
                : 'bg-white text-body-text border-border-subtle'
            }`}
          >
            All Categories
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategoryId(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                categoryId === c.id
                  ? 'bg-primary-container text-white border-primary-container'
                  : 'bg-white text-body-text border-border-subtle'
              }`}
            >
              {c.name}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search products by name or SKU..."
          className="w-full px-4 py-2.5 rounded-lg border border-border-subtle bg-white text-sm"
        />

        <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-sm text-muted-text">Loading catalog...</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-surface-secondary text-[11px] uppercase text-muted-text border-b border-border-subtle">
                  <tr>
                    <th className="px-4 py-3 w-10">
                      <input
                        type="checkbox"
                        checked={filtered.length > 0 && selectedIds.length === filtered.length}
                        onChange={(e) =>
                          setSelectedIds(e.target.checked ? filtered.map((p) => p.id) : [])
                        }
                      />
                    </th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Edit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {filtered.map((p) => (
                    <tr key={p.id} className="hover:bg-surface-secondary/50">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelect(p.id)}
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-13 rounded-lg overflow-hidden bg-surface-container-low border border-border-subtle shrink-0">
                            <SafeImage
                              src={p.images?.[0]?.url}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-on-surface truncate max-w-[240px]">
                              {p.name}
                            </p>
                            <p className="text-xs text-muted-text">{p.sku}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-body-text">{p.category?.name || '—'}</td>
                      <td className="px-4 py-3 font-bold tabular-nums">
                        {formatPKR(getEffectiveUnitPrice(p.price, p.sale_price, p.is_on_sale))}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${
                            p.stock_quantity === 0
                              ? 'bg-status-sale/15 text-status-sale'
                              : p.stock_quantity <= 5
                                ? 'bg-status-warning/15 text-status-warning'
                                : 'bg-status-success/15 text-status-success'
                          }`}
                        >
                          {p.stock_quantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        {p.is_published ? 'Published' : 'Draft'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Link
                          to={`/admin/products/${p.id}/edit`}
                          className="px-3 py-1.5 rounded-lg border border-border-subtle text-xs font-semibold text-primary-container hover:border-primary-container"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmBulkDelete}
        onClose={() => setConfirmBulkDelete(false)}
        onConfirm={handleBulkDelete}
        title="Delete Selected Products"
        description={`Are you sure you want to permanently remove ${selectedIds.length} product(s) from the catalog?`}
        confirmLabel="Delete Products"
        tone="danger"
      />
    </AdminLayout>
  );
}
