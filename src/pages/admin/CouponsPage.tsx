import React, { useEffect, useState } from 'react';
import {
  deleteCouponAdmin,
  fetchCouponsAdmin,
  saveCouponAdmin,
} from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { formatPKR, formatShortDate } from '../../lib/format';
import { Coupon, CouponType } from '../../types/database';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { Modal } from '../../components/common/Modal';

export function CouponsPage() {
  const { showToast } = useStore();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Coupon | null>(null);

  const [code, setCode] = useState('');
  const [type, setType] = useState<CouponType>('percentage');
  const [value, setValue] = useState('10');
  const [minOrder, setMinOrder] = useState('1500');
  const [usageLimit, setUsageLimit] = useState('');
  const [isActive, setIsActive] = useState(true);

  const load = () => fetchCouponsAdmin().then(setCoupons).catch(() => showToast('Coupons could not be loaded. Refresh and try again.', 'error'));
  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setEditing(null);
    setCode('');
    setType('percentage');
    setValue('10');
    setMinOrder('1500');
    setUsageLimit('');
    setIsActive(true);
    setModalOpen(true);
  };

  const openEdit = (cpn: Coupon) => {
    setEditing(cpn);
    setCode(cpn.code);
    setType(cpn.type);
    setValue(String(cpn.value));
    setMinOrder(String(cpn.min_order_amount));
    setUsageLimit(cpn.usage_limit ? String(cpn.usage_limit) : '');
    setIsActive(cpn.is_active);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveCouponAdmin({
      id: editing?.id,
      code: code.trim().toUpperCase(),
      type,
      value: Number(value),
      min_order_amount: Number(minOrder),
      usage_limit: usageLimit ? Number(usageLimit) : null,
      is_active: isActive,
    });
    setModalOpen(false);
    showToast('Coupon saved.', 'success');
    load();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteCouponAdmin(deleteTarget.id);
    setDeleteTarget(null);
    showToast('Coupon deleted.', 'info');
    load();
  };

  return (
    <AdminLayout
      title="Promo Coupons"
      subtitle="Manage percentage and fixed PKR discount codes"
      actions={
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-lg bg-primary-container text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Create Coupon</span>
        </button>
      }
    >
      <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-secondary text-[11px] uppercase text-muted-text border-b border-border-subtle">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Discount</th>
                <th className="px-4 py-3">Min Order</th>
                <th className="px-4 py-3">Usage</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-surface-secondary/50">
                  <td className="px-4 py-3 font-bold text-primary-container">
                    {c.code}
                    <p className="text-[11px] text-muted-text font-normal">
                      {c.expires_at ? `Expires ${formatShortDate(c.expires_at)}` : 'No expiry'}
                    </p>
                  </td>
                  <td className="px-4 py-3 font-semibold tabular-nums">
                    {c.type === 'percentage' ? `${c.value}% OFF` : `${formatPKR(c.value)} OFF`}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{formatPKR(c.min_order_amount)}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {c.used_count} / {c.usage_limit ?? '∞'}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase ${
                        c.is_active
                          ? 'bg-status-success/15 text-status-success'
                          : 'bg-surface-container-low text-muted-text'
                      }`}
                    >
                      {c.is_active ? 'Active' : 'Paused'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => openEdit(c)}
                      className="text-primary-container hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="text-status-sale hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Coupon' : 'Create Coupon'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Coupon Code *</label>
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="EID20"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm uppercase"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as CouponType)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (PKR)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Value *</label>
              <input
                type="number"
                min={1}
                required
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Min Order (PKR)</label>
              <input
                type="number"
                min={0}
                value={minOrder}
                onChange={(e) => setMinOrder(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Usage Limit (Optional)</label>
              <input
                type="number"
                min={1}
                value={usageLimit}
                onChange={(e) => setUsageLimit(e.target.value)}
                placeholder="Unlimited"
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
            <span>Active</span>
          </label>
          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-primary-container text-white text-sm font-semibold"
          >
            Save Coupon
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Coupon"
        description={`Remove coupon "${deleteTarget?.code}"?`}
        confirmLabel="Delete"
        tone="danger"
      />
    </AdminLayout>
  );
}
