import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import { LOCAL_IMAGES } from '../lib/constants';
import { isValidPakistanPhone } from '../lib/phone';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { SafeImage } from '../components/common/CommonUi';
import { supabase } from '../lib/supabase';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { brandDisplayName, loginCustomer, showToast } = useStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const nextPath = searchParams.get('next') || '/account/orders';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      await loginCustomer(email.trim(), password);
      showToast('Welcome back!', 'success');
      navigate(nextPath, { replace: true });
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Sign in failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 lg:px-10 py-8 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          {/* Desktop Editorial Visual */}
          <div className="hidden lg:block relative rounded-2xl overflow-hidden aspect-[4/5] shadow-lg">
            <SafeImage
              src={LOCAL_IMAGES.heroCampaign}
              alt={brandDisplayName}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-on-surface/85 via-on-surface/25 to-transparent flex flex-col justify-between p-8 text-white">
              <span className="self-start px-3 py-1 rounded-full bg-white/90 text-on-surface text-[11px] font-bold uppercase tracking-wider">
                Autumn / Winter Drop
              </span>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-primary-fixed">
                  {brandDisplayName}
                </p>
                <h2 className="font-headline-xl text-3xl font-bold">Engineered for Movement.</h2>
                <p className="text-sm text-white/85">
                  Access saved fits, track nationwide Cash on Delivery orders, and save your wishlist.
                </p>
              </div>
            </div>
          </div>

          {/* Login Form Card */}
          <div className="bg-white rounded-2xl border border-border-subtle p-6 sm:p-8 shadow-sm max-w-md w-full mx-auto space-y-6">
            <div className="text-center space-y-1.5">
              <span className="inline-flex w-10 h-10 rounded-lg bg-primary-container text-white items-center justify-center font-bold text-sm">
                {brandDisplayName.slice(0, 2).toUpperCase()}
              </span>
              <h1 className="font-headline-lg text-2xl font-bold text-on-surface">Welcome Back</h1>
              <p className="text-xs text-muted-text">
                Sign in to view your orders and wishlist
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-on-surface">Password</label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-primary-container hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </button>
            </form>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-border-subtle" />
              <span className="shrink mx-3 text-[11px] uppercase text-muted-text font-semibold">
                OR
              </span>
              <div className="flex-grow border-t border-border-subtle" />
            </div>

            <Link
              to="/checkout"
              className="w-full h-11 rounded-lg border border-border-subtle bg-surface-secondary hover:bg-surface-container text-primary-container text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">person_outline</span>
              <span>Continue as Guest</span>
            </Link>

            <p className="text-center text-xs text-muted-text">
              Don&apos;t have an account?{' '}
              <Link to="/register" className="text-primary-container font-semibold hover:underline">
                Create Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { brandDisplayName, registerCustomer, showToast } = useStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthLabel =
    strength >= 4 ? 'Strong' : strength === 3 ? 'Good' : strength >= 1 ? 'Fair' : 'Weak';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidPakistanPhone(phone)) {
      showToast('Enter a valid Pakistani mobile number (03XX-XXXXXXX).', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    try {
      const profile = await registerCustomer({ fullName, email, phone, password });
      if (profile) {
        showToast('Account created! Welcome aboard.', 'success');
        navigate('/account/orders');
      } else {
        showToast('Account created. Please verify your email, then sign in.', 'info');
        navigate('/login');
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Registration failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontLayout>
      <div className="max-w-md mx-auto px-4 py-10 lg:py-14">
        <div className="bg-white rounded-2xl border border-border-subtle p-6 sm:p-8 shadow-sm space-y-5">
          <div className="text-center space-y-1">
            <span className="inline-flex w-10 h-10 rounded-lg bg-primary-container text-white items-center justify-center font-bold text-sm">
              {brandDisplayName.slice(0, 2).toUpperCase()}
            </span>
            <h1 className="font-headline-lg text-2xl font-bold text-on-surface">
              Create Your Account
            </h1>
            <p className="text-xs text-muted-text">Join for faster checkout & order tracking</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Ayesha Khan"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="ayesha@example.com"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="03XX-XXXXXXX"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
              {password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((seg) => (
                      <div
                        key={seg}
                        className={`h-1 rounded-full ${
                          seg <= strength
                            ? strength >= 3
                              ? 'bg-status-success'
                              : 'bg-status-warning'
                            : 'bg-surface-container-low'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-muted-text">Password strength</span>
                    <span className="font-semibold text-status-success">{strengthLabel}</span>
                  </div>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-on-surface mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-xs text-muted-text">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-container font-semibold hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { showToast } = useStore();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    if (window.location.hash.includes('type=recovery')) setRecoveryMode(true);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      showToast('Password reset is unavailable because Supabase is not configured.', 'error');
      return;
    }
    setLoading(true);
    try {
      const siteUrl = import.meta.env.VITE_SITE_URL?.trim() || window.location.origin;
      const redirectTo = `${siteUrl.replace(/\\/+$/, '')}/forgot-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
      if (error) throw error;
      setSent(true);
      showToast('If the account exists, password reset instructions have been sent.', 'success');
    } catch {
      showToast('We could not send a reset email. Check the address and try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('Passwords do not match.', 'error');
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      await supabase.auth.signOut();
      showToast('Password updated. Sign in with your new password.', 'success');
      navigate('/login', { replace: true });
    } catch {
      showToast('We could not update your password. Request a new reset link and try again.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <StorefrontLayout>
      <div className="max-w-md mx-auto px-4 py-12 lg:py-16">
        <div className="bg-white rounded-2xl border border-border-subtle p-6 sm:p-8 shadow-sm space-y-5">
          <div>
            <h1 className="font-headline-lg text-2xl font-bold text-on-surface">
              {recoveryMode ? 'Choose a New Password' : 'Reset Password'}
            </h1>
            <p className="text-xs text-muted-text mt-1">
              {recoveryMode
                ? 'Enter and confirm your new account password.'
                : 'Enter your registered email address to receive a password reset link.'}
            </p>
          </div>

          {recoveryMode ? (
            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">New Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 6 characters"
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
                disabled={loading}
                className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold disabled:opacity-60"
              >
                {loading ? 'Updating Password...' : 'Update Password'}
              </button>
            </form>
          ) : sent ? (
            <div className="p-4 rounded-xl bg-status-success/10 border border-status-success/25 text-sm text-on-surface space-y-2">
              <p className="font-bold text-status-success">Check your inbox</p>
              <p className="text-xs text-body-text">
                If an account exists for <strong>{email}</strong>, a password reset link has been sent.
              </p>
              <Link
                to="/login"
                className="inline-block pt-1 text-xs font-semibold text-primary-container hover:underline"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-on-surface mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold disabled:opacity-60"
              >
                {loading ? 'Sending...' : 'Send Reset Link'}
              </button>
            </form>
          )}
          <Link
            to="/login"
            className="block text-center text-xs font-semibold text-muted-text hover:text-primary-container"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </StorefrontLayout>
  );
}
