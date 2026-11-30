import React, { useEffect, useState } from 'react';
import {
  deleteCategoryAdmin,
  fetchCategories,
  saveCategoryAdmin,
  uploadImageToBucket,
} from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { slugify } from '../../lib/format';
import { Category } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Modal } from '../../components/common/Modal';
import { SafeImage } from '../../components/common/CommonUi';

export function CategoriesPage() {
  const { showToast } = useStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageUploading, setImageUploading] = useState(false);
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);

  const load = () => fetchCategories(true).then(setCategories).catch(() => showToast('Categories could not be loaded. Refresh and try again.', 'error'));
  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setName('');
    setSlug('');
    setImageUrl('');
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setImageUrl(cat.image_url || '');
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const url = await uploadImageToBucket('product-images', file);
      setImageUrl(url);
      showToast('Category image uploaded.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setImageUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCategoryAdmin({
      id: editing?.id,
      name,
      slug: slug || slugify(name),
      image_url: imageUrl,
      sort_order: Number(sortOrder),
      is_active: isActive,
    });
    setModalOpen(false);
    showToast('Category saved.', 'success');
    load();
  };

  const handleToggleActive = async (cat: Category) => {
    await saveCategoryAdmin({ id: cat.id, is_active: !cat.is_active });
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteCategoryAdmin(deleteTarget.id);
    setDeleteTarget(null);
    showToast('Category deleted.', 'info');
    load();
  };

  return (
    <AdminLayout
      title="Categories"
      subtitle="Organize navigation chips and department hanger grids"
      actions={
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Category</span>
        </button>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="bg-white rounded-xl border border-border-subtle overflow-hidden flex flex-col justify-between"
          >
            <div className="flex items-center gap-3 p-4">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-surface-container-low border border-border-subtle shrink-0">
                <SafeImage
                  src={cat.image_url}
                  alt={cat.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-headline-sm font-bold text-base text-on-surface truncate">
                  {cat.name}
                </p>
                <p className="text-xs text-muted-text">/{cat.slug} • Order {cat.sort_order}</p>
                <button
                  type="button"
                  onClick={() => handleToggleActive(cat)}
                  className={`mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    cat.is_active
                      ? 'bg-status-success/15 text-status-success'
                      : 'bg-surface-container-low text-muted-text'
                  }`}
                >
                  {cat.is_active ? 'Active' : 'Hidden'}
                </button>
              </div>
            </div>
            <div className="px-4 py-2.5 bg-surface-secondary border-t border-border-subtle flex justify-end gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={() => openEdit(cat)}
                className="text-primary-container hover:underline"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(cat)}
                className="text-status-sale hover:underline"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Name *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (!editing) setSlug(slugify(e.target.value));
              }}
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
            <label className="block text-xs font-semibold mb-1">Image URL</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste image URL..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
            <label className="mt-2 flex w-full items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-dashed border-outline-variant text-center text-xs font-semibold cursor-pointer hover:border-primary-container">
              <span className="material-symbols-outlined text-base">photo_library</span>
              <span>{imageUploading ? 'Uploading image...' : 'Choose from Gallery'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={imageUploading} className="hidden" />
            </label>
            {imageUrl && <div className="mt-2 h-28 rounded-lg overflow-hidden border border-border-subtle"><SafeImage src={imageUrl} alt="Category preview" className="w-full h-full object-cover" /></div>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Sort Order</label>
            <input
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Active on Storefront</span>
          </label>
          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-primary-container text-white text-sm font-semibold"
          >
            Save Category
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        tone="danger"
      />
    </AdminLayout>
  );
}
