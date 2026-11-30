import React, { useEffect, useState } from 'react';
import {
  deleteBannerAdmin,
  fetchBanners,
  reorderBannerAdmin,
  saveBannerAdmin,
  uploadImageToBucket,
} from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { Banner } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Modal } from '../../components/common/Modal';
import { SafeImage } from '../../components/common/CommonUi';

export function BannersPage() {
  const { showToast } = useStore();
  const [banners, setBanners] = useState<Banner[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Banner | null>(null);

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageUploading, setImageUploading] = useState(false);
  const [buttonText, setButtonText] = useState('Shop Now');
  const [buttonLink, setButtonLink] = useState('/category/new-arrivals');
  const [isActive, setIsActive] = useState(true);

  const load = () => fetchBanners(true).then(setBanners).catch(() => showToast('Banners could not be loaded. Refresh and try again.', 'error'));
  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setTitle('');
    setSubtitle('');
    setImageUrl('');
    setButtonText('Shop Now');
    setButtonLink('/category/new-arrivals');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (b: Banner) => {
    setEditing(b);
    setTitle(b.title);
    setSubtitle(b.subtitle);
    setImageUrl(b.image_url);
    setButtonText(b.button_text);
    setButtonLink(b.button_link);
    setIsActive(b.is_active);
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const url = await uploadImageToBucket('banners', file);
      setImageUrl(url);
      showToast('Banner image uploaded.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setImageUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveBannerAdmin({
      id: editing?.id,
      title,
      subtitle,
      image_url: imageUrl,
      button_text: buttonText,
      button_link: buttonLink,
      is_active: isActive,
    });
    setModalOpen(false);
    showToast('Banner saved.', 'success');
    load();
  };

  const handleReorder = async (id: string, dir: 'up' | 'down') => {
    const next = await reorderBannerAdmin(id, dir);
    setBanners([...next]);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteBannerAdmin(deleteTarget.id);
    setDeleteTarget(null);
    showToast('Banner deleted.', 'info');
    load();
  };

  return (
    <AdminLayout
      title="Hero Banners"
      subtitle="Control homepage campaign slides, copy, and order"
      actions={
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add Banner</span>
        </button>
      }
    >
      <div className="space-y-4">
        {banners.map((b, idx) => (
          <div
            key={b.id}
            className="bg-white rounded-xl border border-border-subtle overflow-hidden grid grid-cols-1 md:grid-cols-[260px_1fr]"
          >
            <div className="aspect-[16/9] md:aspect-auto bg-surface-container-low">
              <SafeImage src={b.image_url} alt={b.title} className="w-full h-full object-cover" />
            </div>
            <div className="p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase mb-1.5 ${
                      b.is_active
                        ? 'bg-status-success/15 text-status-success'
                        : 'bg-surface-container-low text-muted-text'
                    }`}
                  >
                    {b.is_active ? 'Active Slide' : 'Hidden'}
                  </span>
                  <h2 className="font-headline-md font-bold text-lg text-on-surface whitespace-pre-line">
                    {b.title}
                  </h2>
                  <p className="text-sm text-body-text mt-1">{b.subtitle}</p>
                  <p className="text-xs text-muted-text mt-1">
                    CTA: <strong>{b.button_text}</strong> → {b.button_link}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleReorder(b.id, 'up')}
                    aria-label="Move banner up"
                    className="p-1.5 rounded-lg border border-border-subtle disabled:opacity-35"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
                  </button>
                  <button
                    type="button"
                    disabled={idx === banners.length - 1}
                    onClick={() => handleReorder(b.id, 'down')}
                    aria-label="Move banner down"
                    className="p-1.5 rounded-lg border border-border-subtle disabled:opacity-35"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-border-subtle text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => openEdit(b)}
                  className="text-primary-container hover:underline"
                >
                  Edit Slide
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(b)}
                  className="text-status-sale hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Hero Banner' : 'Add Hero Banner'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold">Banner Image URL</label>
            </div>
            <input
              type="url"
              required
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Paste banner image URL..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
            <label className="mt-2 flex w-full items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-dashed border-outline-variant text-center text-xs font-semibold cursor-pointer hover:border-primary-container">
              <span className="material-symbols-outlined text-base">photo_library</span>
              <span>{imageUploading ? 'Uploading image...' : 'Choose from Gallery'}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImageUpload} disabled={imageUploading} className="hidden" />
            </label>
            {imageUrl && <div className="mt-2 h-32 rounded-lg overflow-hidden border border-border-subtle"><SafeImage src={imageUrl} alt="Banner preview" className="w-full h-full object-cover" /></div>}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Headline *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Subtitle</label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Button Text</label>
              <input
                type="text"
                value={buttonText}
                onChange={(e) => setButtonText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Button Link</label>
              <input
                type="text"
                value={buttonLink}
                onChange={(e) => setButtonLink(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
            />
            <span>Show on Homepage</span>
          </label>
          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-primary-container text-white text-sm font-semibold"
          >
            Save Banner
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Banner"
        description={`Delete hero slide "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        tone="danger"
      />
    </AdminLayout>
  );
}
