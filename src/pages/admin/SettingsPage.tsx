import React, { useEffect, useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { SiteSettings } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { uploadImageToBucket } from '../../services/storeBackend';

type SettingsTab = 'brand' | 'contact' | 'announcement' | 'shipping' | 'whatsapp';

const TABS: Array<{ key: SettingsTab; label: string; icon: string }> = [
  { key: 'brand', label: 'Brand & Logo', icon: 'palette' },
  { key: 'contact', label: 'Contact & Social', icon: 'call' },
  { key: 'announcement', label: 'Announcement', icon: 'campaign' },
  { key: 'shipping', label: 'Shipping & COD', icon: 'local_shipping' },
  { key: 'whatsapp', label: 'WhatsApp Template', icon: 'chat' },
];

export function SettingsPage() {
  const { settings, saveSettings, showToast } = useStore();
  const [activeTab, setActiveTab] = useState<SettingsTab>('brand');
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingBrandAsset, setUploadingBrandAsset] = useState<'logo' | 'favicon' | null>(null);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const updateField = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleBrandAssetUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'logo_url' | 'favicon_url', asset: 'logo' | 'favicon') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBrandAsset(asset);
    try {
      const url = await uploadImageToBucket('branding', file);
      updateField(field, url);
      showToast(`${asset === 'logo' ? 'Logo' : 'Favicon'} uploaded. Save settings to publish it.`, 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Image upload failed.', 'error');
    } finally {
      setUploadingBrandAsset(null);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSettings({
        brand_name: form.brand_name,
        logo_url: form.logo_url,
        favicon_url: form.favicon_url,
        whatsapp_number: form.whatsapp_number,
        admin_whatsapp_number: form.admin_whatsapp_number,
        phone: form.phone,
        email: form.email,
        address: form.address,
        city: form.city,
        google_maps_link: form.google_maps_link,
        instagram_url: form.instagram_url,
        facebook_url: form.facebook_url,
        tiktok_url: form.tiktok_url,
        announcement_enabled: form.announcement_enabled,
        announcement_text: form.announcement_text,
        free_shipping_min: Number(form.free_shipping_min),
        shipping_fee: Number(form.shipping_fee),
        whatsapp_order_template: form.whatsapp_order_template,
      });
      showToast('Store settings saved & applied live!', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save settings.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const previewBrand = form.brand_name?.trim() || 'Atelier PK';

  return (
    <AdminLayout
      title="Storefront Settings"
      subtitle="Zero-code live brand name, logo, announcement ticker, shipping rules, and WhatsApp config"

    >
      <div className="space-y-6">
        {/* Live Header & Announcement Preview */}
        <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
          <div className="px-4 py-2 bg-surface-secondary border-b border-border-subtle text-[11px] font-bold uppercase tracking-wider text-muted-text">
            Live Storefront Header Preview
          </div>
          {form.announcement_enabled && form.announcement_text && (
            <div className="bg-primary-container text-white text-[11px] font-semibold uppercase tracking-wider px-4 py-1.5 text-center truncate">
              {form.announcement_text}
            </div>
          )}
          <div className="px-5 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-lg bg-primary-container text-white flex items-center justify-center font-bold text-xs">
                {previewBrand.slice(0, 2).toUpperCase()}
              </span>
              <span className="font-headline-md font-bold text-base text-on-surface">
                {previewBrand}
              </span>
            </div>
            <span className="text-xs text-muted-text">
              Free Shipping ≥ Rs. {Number(form.free_shipping_min || 0).toLocaleString('en-PK')} •
              Fee Rs. {Number(form.shipping_fee || 0).toLocaleString('en-PK')}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setActiveTab(t.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap border transition-colors ${
                activeTab === t.key
                  ? 'bg-primary-container text-white border-primary-container'
                  : 'bg-white text-body-text border-border-subtle'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Settings Form */}
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-border-subtle p-6 space-y-5 max-w-3xl"
        >
          {activeTab === 'brand' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Brand Name</label>
                <input
                  type="text"
                  value={form.brand_name}
                  onChange={(e) => updateField('brand_name', e.target.value)}
                  placeholder="ATELIER PK"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
                <p className="text-[11px] text-muted-text mt-1">
                  Updates Navbar, Footer, browser title, and WhatsApp order messages live.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Logo Image URL (Optional)</label>
                <input
                  type="url"
                  value={form.logo_url || ''}
                  onChange={(e) => updateField('logo_url', e.target.value || null)}
                  placeholder="https://... or leave blank for monogram badge"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
                <label className="mt-2 flex w-full items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-dashed border-outline-variant text-center text-xs font-semibold cursor-pointer hover:border-primary-container">
                  <span className="material-symbols-outlined text-base">photo_library</span>
                  <span>{uploadingBrandAsset === 'logo' ? 'Uploading logo...' : 'Choose Logo from Gallery'}</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/svg+xml" onChange={(e) => handleBrandAssetUpload(e, 'logo_url', 'logo')} disabled={uploadingBrandAsset !== null} className="hidden" />
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Favicon URL (Optional)</label>
                <input
                  type="url"
                  value={form.favicon_url || ''}
                  onChange={(e) => updateField('favicon_url', e.target.value || null)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
                <label className="mt-2 flex w-full items-center justify-center gap-2 py-2.5 px-3 rounded-lg border border-dashed border-outline-variant text-center text-xs font-semibold cursor-pointer hover:border-primary-container">
                  <span className="material-symbols-outlined text-base">photo_library</span>
                  <span>{uploadingBrandAsset === 'favicon' ? 'Uploading favicon...' : 'Choose Favicon from Gallery'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => handleBrandAssetUpload(e, 'favicon_url', 'favicon')} disabled={uploadingBrandAsset !== null} className="hidden" />
                </label>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Storefront WhatsApp Number
                </label>
                <input
                  type="text"
                  value={form.whatsapp_number || ''}
                  onChange={(e) => updateField('whatsapp_number', e.target.value)}
                  placeholder="923XXXXXXXXX"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Support Phone</label>
                <input
                  type="text"
                  value={form.phone || ''}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Support Email</label>
                <input
                  type="email"
                  value={form.email || ''}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">HQ City</label>
                <input
                  type="text"
                  value={form.city || ''}
                  onChange={(e) => updateField('city', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Studio Address</label>
                <input
                  type="text"
                  value={form.address || ''}
                  onChange={(e) => updateField('address', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Instagram URL</label>
                <input
                  type="url"
                  value={form.instagram_url || ''}
                  onChange={(e) => updateField('instagram_url', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Facebook URL</label>
                <input
                  type="url"
                  value={form.facebook_url || ''}
                  onChange={(e) => updateField('facebook_url', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">TikTok URL</label>
                <input
                  type="url"
                  value={form.tiktok_url || ''}
                  onChange={(e) => updateField('tiktok_url', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold mb-1">Google Maps URL</label>
                <input
                  type="url"
                  value={form.google_maps_link || ''}
                  onChange={(e) => updateField('google_maps_link', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === 'announcement' && (
            <div className="space-y-4">
              <label className="flex items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={form.announcement_enabled}
                  onChange={(e) => updateField('announcement_enabled', e.target.checked)}
                />
                <span>Enable Top Announcement Ticker</span>
              </label>
              <div>
                <label className="block text-xs font-semibold mb-1">Announcement Text</label>
                <textarea
                  rows={3}
                  value={form.announcement_text}
                  onChange={(e) => updateField('announcement_text', e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Free Shipping Minimum (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.free_shipping_min}
                  onChange={(e) => updateField('free_shipping_min', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Standard COD Shipping Fee (PKR)
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.shipping_fee}
                  onChange={(e) => updateField('shipping_fee', Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === 'whatsapp' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold">
                WhatsApp Order Message Template
              </label>
              <textarea
                rows={5}
                value={form.whatsapp_order_template}
                onChange={(e) => updateField('whatsapp_order_template', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm font-mono"
              />
              <p className="text-xs text-muted-text">
                Available placeholders: {'{brand_name}'}, {'{items}'}, {'{total}'}, {'{name}'},{' '}
                {'{phone}'}, {'{address}'}, {'{city}'}
              </p>
            </div>
          )}

          <div className="pt-2 border-t border-border-subtle flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

    </AdminLayout>
  );
}
