import React, { useEffect, useState } from 'react';
import { deleteAddress, fetchAddresses, upsertAddress } from '../../services/storeBackend';
import { useStore } from '../../store/StoreContext';
import { PAKISTAN_CITIES } from '../../lib/constants';
import { isValidPakistanPhone } from '../../lib/phone';
import { Address } from '../../types/database';
import { AccountLayout } from '../../components/account/AccountLayout';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/CommonUi';
import { Modal } from '../../components/common/Modal';

export function AddressesPage() {
  const { customer, showToast } = useStore();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Address | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (!customer?.id) return;
    fetchAddresses(customer.id)
      .then(setAddresses)
      .catch(() => {
        setLoadError(true);
        showToast('Saved addresses could not be loaded. Refresh and try again.', 'error');
      })
      .finally(() => setLoading(false));
  }, [customer?.id, showToast]);

  const openNew = () => {
    setEditing(null);
    setFullName(customer?.full_name || '');
    setPhone(customer?.phone || '');
    setAddressLine('');
    setCity('');
    setPostalCode('');
    setIsDefault(addresses.length === 0);
    setModalOpen(true);
  };

  const openEdit = (addr: Address) => {
    setEditing(addr);
    setFullName(addr.full_name);
    setPhone(addr.phone || '');
    setAddressLine(addr.address_line);
    setCity(addr.city || '');
    setPostalCode(addr.postal_code || '');
    setIsDefault(addr.is_default);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer?.id) return;
    if (!isValidPakistanPhone(phone)) {
      showToast('Enter a valid Pakistani phone (03XX-XXXXXXX).', 'error');
      return;
    }
    const updated = await upsertAddress(customer.id, {
      id: editing?.id,
      full_name: fullName,
      phone,
      address_line: addressLine,
      city,
      postal_code: postalCode || null,
      is_default: isDefault,
    });
    setAddresses(updated);
    setModalOpen(false);
    showToast('Address saved.', 'success');
  };

  const handleDelete = async () => {
    if (!customer?.id || !deleteTarget) return;
    const updated = await deleteAddress(customer.id, deleteTarget.id);
    setAddresses(updated);
    setDeleteTarget(null);
    showToast('Address removed.', 'info');
  };

  return (
    <AccountLayout
      title="Saved Addresses"
      subtitle="Manage your Pakistan Cash on Delivery locations."
    >
      <div className="mb-4 flex justify-end">
        <button
          type="button"
          onClick={openNew}
          className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Add New Address</span>
        </button>
      </div>

      {loading ? (
        <div className="h-40 rounded-xl skeleton-shimmer" />
      ) : addresses.length === 0 ? (
        <EmptyState
          icon="location_on"
          title="No saved addresses"
          description="Save your home or office address for one-tap COD checkout."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="bg-white rounded-xl border border-border-subtle p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-sm text-on-surface">{addr.full_name}</p>
                  {addr.is_default && (
                    <span className="px-2 py-0.5 rounded bg-primary-fixed text-primary-container text-[10px] font-bold uppercase">
                      Default
                    </span>
                  )}
                </div>
                <p className="text-sm text-body-text">{addr.address_line}</p>
                <p className="text-xs text-muted-text">
                  {addr.city} {addr.postal_code ? `• ${addr.postal_code}` : ''} • {addr.phone}
                </p>
              </div>

              <div className="flex items-center gap-3 pt-2 border-t border-border-subtle text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => openEdit(addr)}
                  className="text-primary-container hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(addr)}
                  className="text-status-sale hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Address' : 'Add Pakistan Address'}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1">Recipient Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mobile Number</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03XX-XXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Street Address</label>
            <input
              type="text"
              required
              value={addressLine}
              onChange={(e) => setAddressLine(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">City</label>
              <select
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              >
                <option value="">Select city</option>
                {PAKISTAN_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Postal Code</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs font-medium pt-1">
            <input
              type="checkbox"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded"
            />
            <span>Set as default COD address</span>
          </label>
          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-primary-container text-white text-sm font-semibold"
          >
            Save Address
          </button>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Address"
        description={`Remove "${deleteTarget?.address_line}" from your saved addresses?`}
        confirmLabel="Delete"
        tone="danger"
      />
    </AccountLayout>
  );
}
