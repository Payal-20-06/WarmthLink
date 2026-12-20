import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Eye,
  EyeOff,
  HandHeart,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { IMAGES } from '../data/mockData';
import { getDefaultRouteForRole, useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';
import { UserRole } from '../types';

const ROLE_OPTIONS: Array<{
  role: UserRole;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { role: 'ngo', title: 'NGO', subtitle: 'Inventory & matching', icon: Building2 },
  { role: 'volunteer', title: 'Volunteer', subtitle: 'Field reports & transit', icon: Truck },
  { role: 'donor', title: 'Donor', subtitle: 'Pledge essentials', icon: HandHeart },
  { role: 'community', title: 'Community', subtitle: 'Request relief', icon: Users },
  { role: 'admin', title: 'Admin', subtitle: 'Oversight & review', icon: ShieldCheck },
];

export default function Login() {
  const { login, logout } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('ngo');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const authenticatedUser = await login(email, password);
      if (authenticatedUser.role !== role) {
        await logout();
        setError(`This account belongs to the ${authenticatedUser.role} role. Select the matching role to continue.`);
        return;
      }
      notify(`Welcome back, ${authenticatedUser.name}`, 'success', 'You are signed in to WarmthLink.');
      navigate(getDefaultRouteForRole(authenticatedUser.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="relative min-h-screen pt-24 pb-16 flex items-center justify-center px-5">
        <img
          src={IMAGES.hero}
          alt="Snowy evergreen canopy"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-25 pointer-events-none"
        />
        <div className="relative z-10 w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-12 bg-white shadow-2xl overflow-hidden">
          {/* Left visual panel */}
          <div className="lg:col-span-5 relative bg-[#1b2638] text-white p-8 sm:p-10 flex flex-col justify-between min-h-[260px]">
            <img
              src={IMAGES.shelter}
              alt="Mountain road relief shelter at dusk"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-45"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#162233]/75 to-[#111c2c]/90" />
            <div className="relative z-10">
              <p className="text-xs font-serif italic text-[#7be4e2]">
                secure coordination
              </p>
              <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                Sign in to WarmthLink
              </h1>
              <p className="mt-3 text-xs sm:text-sm text-white/80 leading-relaxed">
                Choose your account role, then sign in with the email and password you registered with.
              </p>
            </div>
            <p className="relative z-10 text-[11px] text-white/65 font-serif italic pt-8">
              Connecting Resources. Delivering Warmth.
            </p>
          </div>

          {/* Right form */}
          <div className="lg:col-span-7 p-8 sm:p-10">
            <h2 className="text-lg font-bold text-[#1b2638]">Choose Role Workspace</h2>
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = role === opt.role;
                return (
                  <button
                    key={opt.role}
                    type="button"
                    onClick={() => setRole(opt.role)}
                    className={`p-3 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2c374c] border-[#2c374c] text-white'
                        : 'bg-[#f8fafc] border-[#dce4ec] text-[#1b2638] hover:border-[#637d91]'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 mb-1.5 ${
                        active ? 'text-[#7be4e2]' : 'text-[#637d91]'
                      }`}
                    />
                    <p className="text-xs font-bold leading-tight">{opt.title}</p>
                    <p
                      className={`text-[10px] mt-0.5 ${
                        active ? 'text-white/75' : 'text-[#5e7184]'
                      }`}
                    >
                      {opt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-[#1b2638] mb-1"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm"
                  placeholder="you@organization.org"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#1b2638] mb-1"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e7184] hover:text-[#1b2638]"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-3 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-bold tracking-wide transition-colors cursor-pointer"
              >
                {submitting ? 'Signing in…' : `Enter ${ROLE_OPTIONS.find((r) => r.role === role)?.title} Dashboard`}
              </button>
            </form>

            <p className="mt-5 text-xs text-center text-[#5e7184]">
              New to WarmthLink?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#1b2638] underline hover:text-[#50697d]"
              >
                Register your role
              </Link>
            </p>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
