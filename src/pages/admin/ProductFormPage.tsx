import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  fetchCategories,
  fetchProducts,
  saveProductAdmin,
  uploadImageToBucket,
} from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { slugify } from '../../lib/format';
import { Category, ProductGender } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { DriveAssetModal } from '../../components/admin/DriveAssetModal';
import { SafeImage } from '../../components/common/CommonUi';

const ALL_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '40', '41', '42', '43', 'One Size'];

export function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useStore();
  const isEditing = Boolean(id);

  const [categories, setCategories] = useState<Category[]>([]);
  const [driveOpen, setDriveOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [gender, setGender] = useState<ProductGender>('unisex');
  const [price, setPrice] = useState('3499');
  const [isOnSale, setIsOnSale] = useState(false);
  const [salePrice, setSalePrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState('15');
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [description, setDescription] = useState('');
  const [details, setDetails] = useState('');
  const [imageUrls, setImageUrls] = useState<string[]>([
    '/src/assets/images/product_cobalt_hoodie_1795971341793.jpg',
  ]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isPublished, setIsPublished] = useState(true);
  const [isNew, setIsNew] = useState(true);
  const [isBestSeller, setIsBestSeller] = useState(false);

  useEffect(() => {
    Promise.all([fetchCategories(true), fetchProducts({ includeUnpublished: true })]).then(
      ([cats, prods]) => {
        setCategories(cats);
        if (!id && cats[0]) {
          setCategoryId(cats[0].id);
        }
        if (id) {
          const found = prods.find((p) => p.id === id);
          if (found) {
            setName(found.name);
            setSlug(found.slug);
            setSku(found.sku);
            setCategoryId(found.category_id);
            setGender(found.gender);
            setPrice(String(found.price));
            setIsOnSale(found.is_on_sale);
            setSalePrice(found.sale_price ? String(found.sale_price) : '');
            setStockQuantity(String(found.stock_quantity));
            setSizes(found.sizes);
            setDescription(found.description);
            setDetails(found.details);
            setImageUrls((found.images || []).map((i) => i.url));
            setIsPublished(found.is_published);
            setIsNew(found.is_new);
            setIsBestSeller(found.is_best_seller);
          }
        }
      },
    );
  }, [id]);

  const toggleSize = (sz: string) => {
    setSizes((prev) => (prev.includes(sz) ? prev.filter((x) => x !== sz) : [...prev, sz]));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await uploadImageToBucket('product-images', file);
      setImageUrls((prev) => [...prev, url]);
      showToast('Product image uploaded.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await saveProductAdmin({
        id,
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        sku: sku.trim() || `ATP-${Date.now().toString().slice(-4)}`,
        category_id: categoryId,
        gender,
        price: Number(price),
        is_on_sale: isOnSale,
        sale_price: isOnSale && salePrice ? Number(salePrice) : null,
        stock_quantity: Number(stockQuantity),
        sizes,
        description,
        details,
        imageUrls,
        is_published: isPublished,
        is_new: isNew,
        is_best_seller: isBestSeller,
      });
      showToast(isEditing ? 'Product updated.' : 'Product created!', 'success');
      navigate('/admin/products');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title={isEditing ? 'Edit Product' : 'Add New Product'}
      subtitle="Configure pricing in PKR, sizes, stock, and product imagery"
      actions={
        <Link
          to="/admin/products"
          className="px-3.5 py-2 rounded-lg border border-border-subtle bg-white text-xs font-semibold"
        >
          ← Back
        </Link>
      }
    >
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.85fr] gap-6">
        <div className="space-y-5 bg-white rounded-xl border border-border-subtle p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1">Product Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!isEditing) setSlug(slugify(e.target.value));
                }}
                placeholder="e.g. Heavyweight Cobalt Street Hoodie"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">SKU</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="ATP-HD-401"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Category</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as ProductGender)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              >
                <option value="unisex">Unisex</option>
                <option value="men">Men</option>
                <option value="women">Women</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Regular Price (PKR) *</label>
              <input
                type="number"
                min={1}
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Stock Quantity *</label>
              <input
                type="number"
                min={0}
                required
                value={stockQuantity}
                onChange={(e) => setStockQuantity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>

            <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1">
              <label className="flex items-center gap-2 text-xs font-semibold">
                <input
                  type="checkbox"
                  checked={isOnSale}
                  onChange={(e) => setIsOnSale(e.target.checked)}
                />
                <span>On Sale</span>
              </label>
              {isOnSale && (
                <input
                  type="number"
                  min={1}
                  placeholder="Sale Price (PKR)"
                  value={salePrice}
                  onChange={(e) => setSalePrice(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm w-44"
                />
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-2">Available Sizes</label>
            <div className="flex flex-wrap gap-1.5">
              {ALL_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => toggleSize(sz)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                    sizes.includes(sz)
                      ? 'bg-primary-container text-white border-primary-container'
                      : 'bg-white text-on-surface border-border-subtle'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Description</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Fabric & Care Details</label>
            <input
              type="text"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="400 GSM 100% Pakistani Cotton • Machine wash cold"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
        </div>

        {/* Right Media & Publish Panel */}
        <div className="space-y-5">
          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-md font-bold text-base text-on-surface">
                Product Images
              </h2>
              <button
                type="button"
                onClick={() => setDriveOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-primary-fixed text-primary-container text-xs font-semibold inline-flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[16px]">add_to_drive</span>
                <span>Import from Drive</span>
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {imageUrls.map((url, idx) => (
                <div
                  key={`${url.slice(0, 20)}-${idx}`}
                  className="relative aspect-square rounded-lg overflow-hidden border border-border-subtle bg-surface-container-low"
                >
                  <SafeImage src={url} alt={`Product ${idx + 1}`} className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove image"
                    className="absolute top-1 right-1 w-6 h-6 rounded-full bg-on-surface/80 text-white flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={newImageUrl}
                onChange={(e) => setNewImageUrl(e.target.value)}
                placeholder="Paste image URL..."
                className="flex-1 px-3 py-2 rounded-lg border border-border-subtle bg-surface-secondary text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newImageUrl.trim()) return;
                  setImageUrls((prev) => [...prev, newImageUrl.trim()]);
                  setNewImageUrl('');
                }}
                className="px-3 py-2 rounded-lg bg-inverse-surface text-white text-xs font-semibold"
              >
                Add
              </button>
            </div>

            <label className="block w-full py-2.5 px-3 rounded-lg border border-dashed border-outline-variant text-center text-xs font-semibold text-body-text cursor-pointer hover:border-primary-container">
              <span>Upload Local Image File</span>
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-3">
            <h2 className="font-headline-md font-bold text-base text-on-surface">
              Visibility & Badges
            </h2>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              <span>Published on Storefront</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
              />
              <span>Mark as New Arrival</span>
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isBestSeller}
                onChange={(e) => setIsBestSeller(e.target.checked)}
              />
              <span>Mark as Best Seller</span>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold mt-2 disabled:opacity-60"
            >
              {saving ? 'Saving...' : isEditing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </div>
      </form>

      <DriveAssetModal
        open={driveOpen}
        onClose={() => setDriveOpen(false)}
        onSelectImage={(dataUrl) => setImageUrls((prev) => [...prev, dataUrl])}
      />
    </AdminLayout>
  );
}
