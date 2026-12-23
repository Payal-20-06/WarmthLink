import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Building2,
  Eye,
  EyeOff,
  HandHeart,
  Truck,
  Users,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { ParallaxLayer } from '../components/ParallaxLayer';
import { IMAGES, REGIONS } from '../data/mockData';
import { getDefaultRouteForRole, useAuth } from '../hooks/useAuth';
import { useStore } from '../hooks/useStore';
import { UserRole } from '../types';

const REGISTRATION_ROLES: Array<{
  role: UserRole;
  title: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: 'ngo',
    title: 'NGO',
    desc: 'Coordinate stock, match needs, share surplus.',
    icon: Building2,
  },
  {
    role: 'volunteer',
    title: 'Volunteer',
    desc: 'Assess community needs and deliver essentials.',
    icon: Truck,
  },
  {
    role: 'donor',
    title: 'Donor',
    desc: 'Pledge blankets, jackets, and woollens.',
    icon: HandHeart,
  },
  {
    role: 'community',
    title: 'Community Rep',
    desc: 'Submit verified winter needs for households.',
    icon: Users,
  },
];

export default function Register() {
  const { registerUser } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();

  const [role, setRole] = useState<UserRole>('ngo');
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [region, setRegion] = useState(REGIONS[0]);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) { setError('Please enter your full name.'); return; }
    if (!email.trim() || !email.includes('@')) { setError('Please enter a valid email address.'); return; }
    if (password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    setLoading(true);
    try {
      const user = await registerUser({ name, email, password, role, organization: organization || undefined, location: region, phone: phone || undefined });
      notify(`Account created for ${user.name}`, 'success', 'Registration successful.');
      navigate(getDefaultRouteForRole(role));
    } catch {
      setError('Registration failed. Please try again.');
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
            src={IMAGES.mountains}
            alt="Snow-covered alpine peaks at twilight"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover opacity-35 pointer-events-none"
          />
        </ParallaxLayer>
        <div
          aria-hidden="true"
          className="wl-lantern-pulse hidden sm:block absolute top-24 right-[14%] w-48 h-48 rounded-full bg-[#f59e0b]/15 blur-3xl pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0b1628]/80 via-[#11223a]/65 to-[#0b1628]/90 pointer-events-none" />

        <div className="wl-page-enter relative z-10 w-full max-w-[900px] rounded-xl bg-white shadow-2xl border border-white/10 p-7 sm:p-10">
          <div className="text-center max-w-xl mx-auto">
            <p className="text-xs font-semibold text-[#d97706]">
              Join the winter relief network
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#0b1628] tracking-tight">
              Create your WarmthLink account
            </h1>
          </div>

          <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {REGISTRATION_ROLES.map((item) => {
              const Icon = item.icon;
              const active = role === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setRole(item.role)}
                  className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col items-center text-center ${
                    active
                      ? 'bg-[#11223a] border-[#11223a] text-white shadow-md'
                      : 'bg-[#f4f7fb] border-[#dce6f2] text-[#0b1628] hover:border-[#94a3b8]'
                  }`}
                >
                  <span
                    className={`w-11 h-11 rounded-lg flex items-center justify-center mb-3 ${
                      active
                        ? 'bg-[#f59e0b] text-[#0b1628]'
                        : 'bg-[#fef3c7] text-[#d97706]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <p className="text-sm font-bold">{item.title}</p>
                  <p
                    className={`text-[11px] mt-1 leading-snug ${
                      active ? 'text-[#bfd7ed]' : 'text-[#64748b]'
                    }`}
                  >
                    {item.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSubmit} className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Verma"
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                {role === 'ngo'
                  ? 'NGO Name'
                  : role === 'community'
                  ? 'Community / Ward Name'
                  : 'Organization (Optional)'}
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder={
                  role === 'ngo' ? 'e.g. Alpine Relief Trust' : 'Optional affiliation'
                }
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Primary Region *
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98160 00000"
                className="w-full px-3.5 py-2.5 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0b1628] mb-1.5">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3.5 py-2.5 pr-10 text-sm text-[#0b1628] border border-[#dce6f2] rounded-md bg-white focus:border-[#11223a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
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
              <p className="sm:col-span-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <div className="sm:col-span-2 pt-3 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-[#e7eef6]">
              <p className="text-xs text-[#52657a]">
                Already registered?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#11223a] underline decoration-[#f59e0b] underline-offset-2 hover:text-[#d97706]"
                >
                  Sign in here
                </Link>
              </p>
              <button
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto px-8 py-3 rounded-md bg-[#11223a] hover:bg-[#192d4a] text-white text-sm font-bold tracking-tight transition-colors cursor-pointer shadow-sm disabled:opacity-60"
              >
                {loading ? 'Creating Account…' : 'Create Account & Continue'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}
