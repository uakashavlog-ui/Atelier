import React, { useState } from 'react';
import { useStore } from '../../store/StoreContext';
import { changeCustomerPassword, uploadImageToBucket } from '../../services/storeBackend';
import { isValidPakistanPhone } from '../../lib/phone';
import { AccountLayout } from '../../components/account/AccountLayout';
import { SafeImage } from '../../components/common/CommonUi';

export function ProfilePage() {
  const { customer, updateCustomerProfile, showToast } = useStore();
  const [fullName, setFullName] = useState(customer?.full_name || '');
  const [phone, setPhone] = useState(customer?.phone || '');
  const [avatarUrl, setAvatarUrl] = useState(customer?.avatar_url || '');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [saving, setSaving] = useState(false);

  // Change password accordion state
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const url = await uploadImageToBucket('avatars', file, customer?.id);
      setAvatarUrl(url);
      await updateCustomerProfile({ avatar_url: url });
      showToast('Profile photo updated.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Photo upload failed.', 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phone && !isValidPakistanPhone(phone)) {
      showToast('Enter a valid Pakistani mobile (03XX-XXXXXXX).', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateCustomerProfile({ full_name: fullName, phone, avatar_url: avatarUrl || null });
      showToast('Profile updated successfully.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Update failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await changeCustomerPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setPasswordOpen(false);
      showToast('Password updated successfully.', 'success');
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Unable to update password.', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <AccountLayout
      title="Account Profile"
      subtitle="Keep your name, avatar, and mobile number updated for faster COD delivery calls."
    >
      <div className="space-y-6 max-w-xl">
        <form
          onSubmit={handleSave}
          className="bg-white rounded-xl border border-border-subtle p-6 space-y-5"
        >
          {/* Avatar Upload */}
          <div className="flex items-center gap-4 pb-4 border-b border-border-subtle">
            <div className="w-16 h-16 rounded-full overflow-hidden bg-primary-fixed border border-border-subtle flex items-center justify-center shrink-0">
              {avatarUrl ? (
                <SafeImage src={avatarUrl} alt={fullName || 'Avatar'} className="w-full h-full object-cover" />
              ) : (
                <span className="font-headline-md font-bold text-xl text-primary-container">
                  {(fullName || 'U').slice(0, 1).toUpperCase()}
                </span>
              )}
            </div>
            <div>
              <p className="text-sm font-bold text-on-surface">{fullName || 'Customer'}</p>
              <p className="text-xs text-muted-text mb-2">JPEG, PNG, or WebP (max 5 MB)</p>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border-subtle bg-surface-secondary hover:bg-primary-fixed/40 text-xs font-semibold text-on-surface cursor-pointer">
                <span className="material-symbols-outlined text-[16px]">upload</span>
                <span>{uploadingAvatar ? 'Uploading...' : 'Change Photo'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Full Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">Email Address</label>
            <input
              type="email"
              disabled
              value={customer?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-container-low text-sm text-muted-text"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-on-surface mb-1">
              Mobile Number (Pakistan)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="03XX-XXXXXXX"
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        {/* Change Password Accordion */}
        <div className="bg-white rounded-xl border border-border-subtle overflow-hidden">
          <button
            type="button"
            onClick={() => setPasswordOpen((v) => !v)}
            aria-expanded={passwordOpen}
            className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-surface-secondary/60 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[20px] text-primary-container">lock</span>
              <div>
                <p className="text-sm font-bold text-on-surface">Change Password</p>
                <p className="text-xs text-muted-text">Update your account sign-in credentials</p>
              </div>
            </div>
            <span className="material-symbols-outlined text-[20px] text-muted-text">
              {passwordOpen ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {passwordOpen && (
            <form onSubmit={handlePasswordChange} className="px-6 pb-6 pt-2 space-y-4 border-t border-border-subtle">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <button
                type="submit"
                disabled={savingPassword}
                className="px-5 py-2.5 rounded-lg bg-inverse-surface hover:opacity-90 text-white text-xs font-semibold disabled:opacity-60"
              >
                {savingPassword ? 'Updating...' : 'Update Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </AccountLayout>
  );
}
