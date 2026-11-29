import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const {
    brandDisplayName,
    isAdminAuthenticated,
    adminNeedsSetup,
    adminStatusLoading,
    setupAdminPassword,
    loginAdmin,
    showToast,
  } = useStore();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const nextPath = searchParams.get('next') || '/admin';

  useEffect(() => {
    if (isAdminAuthenticated) {
      navigate(nextPath, { replace: true });
    }
  }, [isAdminAuthenticated, navigate, nextPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (adminNeedsSetup) {
      if (password.length < 6) {
        setError('Choose an admin password of at least 6 characters.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (adminNeedsSetup) {
        await setupAdminPassword(password);
        showToast('Admin password configured & signed in.', 'success');
      } else {
        await loginAdmin(password);
        showToast('Welcome to Store Admin.', 'success');
      }
      navigate(nextPath, { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Incorrect password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-border-subtle shadow-lg p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-inverse-surface text-white mx-auto flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">admin_panel_settings</span>
          </div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-primary-container">
            {brandDisplayName} Operations
          </p>
          <h1 className="font-headline-lg text-2xl font-bold text-on-surface">
            {adminNeedsSetup ? 'Set Admin Password' : 'Admin Sign In'}
          </h1>
          <p className="text-xs text-muted-text">
            {adminNeedsSetup
              ? 'First-time setup: claim your workspace admin password to protect store operations.'
              : 'Enter your store administrator password to access orders, products, and settings.'}
          </p>
        </div>

        {adminStatusLoading ? (
          <div className="h-32 rounded-xl skeleton-shimmer" />
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-on-surface mb-1.5"
              >
                {adminNeedsSetup ? 'New Admin Password' : 'Admin Password'}
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPass ? 'text' : 'password'}
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="Toggle password visibility"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-text"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {showPass ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {adminNeedsSetup && (
              <div>
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-semibold text-on-surface mb-1.5"
                >
                  Confirm Admin Password
                </label>
                <input
                  id="admin-password-confirm"
                  type={showPass ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-error-container text-on-error-container text-xs font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {submitting
                ? 'Verifying...'
                : adminNeedsSetup
                  ? 'Save Password & Enter Admin'
                  : 'Access Admin Panel'}
            </button>
          </form>
        )}

        <div className="pt-2 border-t border-border-subtle text-center">
          <Link to="/" className="text-xs font-semibold text-muted-text hover:text-primary-container">
            ← Return to Live Storefront
          </Link>
        </div>
      </div>
    </div>
  );
}
