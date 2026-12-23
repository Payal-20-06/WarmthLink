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
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { ParallaxLayer } from '../components/ParallaxLayer';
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
  const { loginAsRole } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('ngo');
  const [email, setEmail] = useState('coordinator@himalayacare.demo');
  const [password, setPassword] = useState('warmthlink2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !email.includes('@')) { setError('Please enter a valid email address.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const user = await loginAsRole(role, email, password);
      notify(`Welcome back, ${user.name}`, 'success', 'Signed in successfully.');
      navigate(getDefaultRouteForRole(role));
    } catch {
      setError('Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PublicLayout transparentHeader>
      <section className="relative min-h-screen pt-24 pb-16 flex items-center justify-center px-5 bg-[#0b1628] overflow-hidden">
        <ParallaxLayer
          speed={0.12}
          scale={1.08}
          maxShift={32}
          className="absolute inset-0 w-full h-full"
        >
          <img
            src={IMAGES.hero}
            alt="Twilight snow-covered winter village backdrop"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35 pointer-events-none"
          />
        </ParallaxLayer>
        <div
          aria-hidden="true"
          className="wl-lantern-pulse hidden sm:block absolute bottom-16 left-[14%] w-52 h-52 rounded-full bg-[#f59e0b]/15 blur-3xl pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b1628]/80 via-[#0b1628]/65 to-[#0b1628]/90 pointer-events-none" />
        <SnowfallCanvas density={24} className="z-[1]" />

        <div className="wl-page-enter relative z-10 w-full max-w-[960px] grid grid-cols-1 lg:grid-cols-12 rounded-xl bg-white shadow-2xl border border-white/10 overflow-hidden">
          {/* Left atmospheric winter shelter panel */}
          <div className="lg:col-span-5 relative bg-[#11223a] text-white p-8 sm:p-10 flex flex-col justify-between min-h-[260px]">
            <img
              src={IMAGES.hero}
              alt="Warmly lit winter shelter at dusk"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0b1628]/82 via-[#11223a]/55 to-[#0b1628]/90" />
            <div className="relative z-10">
              <h1 className="text-3xl sm:text-[34px] font-extrabold tracking-tight leading-tight text-white">
                Sign in to WarmthLink
              </h1>
              <p className="mt-3 text-sm font-medium text-[#fcd34d]">
                Bringing warmth to every community.
              </p>
              <p className="mt-3 text-[13px] text-[#e7eef6]/85 leading-relaxed">
                Select any role to explore live interactive workflows using clearly
                labeled demonstration data.
              </p>
            </div>
            <p className="relative z-10 text-xs text-[#bfd7ed]/85 pt-8">
              Coordinated winter relief across NGOs, volunteers, donors, and remote
              communities.
            </p>
          </div>

          {/* Right snow-white form */}
          <div className="lg:col-span-7 p-8 sm:p-10 bg-white">
            <h2 className="text-xl font-bold text-[#0b1628] tracking-tight">
              Choose Role Workspace
            </h2>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = role === opt.role;
                return (
                  <button
                    key={opt.role}
                    type="button"
                    onClick={() => setRole(opt.role)}
                    className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#11223a] border-[#f59e0b] text-white shadow-md'
                        : 'bg-[#f4f7fb] border-[#dce6f2] text-[#0b1628] hover:border-[#94a3b8]'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mb-2 ${
                        active ? 'text-[#f59e0b]' : 'text-[#52657a]'
                      }`}
                    />
                    <p className="text-xs font-bold leading-tight">{opt.title}</p>
                    <p
                      className={`text-[11px] mt-0.5 leading-snug ${
                        active ? 'text-[#bfd7ed]' : 'text-[#64748b]'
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
                  className="block text-xs font-semibold text-[#0b1628] mb-1.5"
                >
                  Email Address
                </label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
                  placeholder="you@organization.org"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-[#0b1628] mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748b] hover:text-[#0b1628] cursor-pointer"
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
                <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-md bg-[#11223a] hover:bg-[#192d4a] text-white text-sm font-bold tracking-tight transition-colors cursor-pointer shadow-sm disabled:opacity-60"
              >
                {loading ? 'Signing in…' : `Enter ${ROLE_OPTIONS.find((r) => r.role === role)?.title} Dashboard`}
              </button>
            </form>

            <p className="mt-5 text-xs text-center text-[#52657a]">
              New to WarmthLink?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#11223a] underline decoration-[#f59e0b] underline-offset-2 hover:text-[#d97706]"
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
