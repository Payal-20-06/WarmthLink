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
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await registerUser({
        name,
        email,
        password,
        role: role as Exclude<UserRole, 'admin'>,
        organization: organization || undefined,
        location: region,
        phone: phone || undefined,
      });
      notify(`Account created for ${user.name}`, 'success', 'Your WarmthLink account is ready.');
      navigate(getDefaultRouteForRole(user.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <section className="relative min-h-screen pt-24 pb-16 flex items-center justify-center px-5">
        <img
          src={IMAGES.mountains}
          alt="Snow-covered alpine peaks"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
        />
        <div className="relative z-10 w-full max-w-[900px] bg-white shadow-2xl p-8 sm:p-10">
          <div className="text-center max-w-xl mx-auto">
            <p className="text-xs font-serif italic text-[#637d91]">
              join the winter relief network
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#1b2638] tracking-tight">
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
                  className={`p-4 border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#2c374c] border-[#2c374c] text-white'
                      : 'bg-[#f8fafc] border-[#dce4ec] text-[#1b2638] hover:border-[#637d91]'
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 mb-2 ${
                      active ? 'text-[#7be4e2]' : 'text-[#637d91]'
                    }`}
                  />
                  <p className="text-sm font-bold">{item.title}</p>
                  <p
                    className={`text-xs mt-1 leading-snug ${
                      active ? 'text-white/75' : 'text-[#5e7184]'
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
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Verma"
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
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
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Email Address *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.org"
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Primary Region *
              </label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm bg-white"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98160 00000"
                className="w-full px-3.5 py-2.5 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#1b2638] mb-1">
                Password *
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full px-3.5 py-2.5 pr-10 text-sm border border-[#dce4ec] focus:border-[#1b2638] focus:outline-none rounded-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Toggle password visibility"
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
              <p className="sm:col-span-2 text-xs text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2">
                {error}
              </p>
            )}

            <div className="sm:col-span-2 pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-xs text-[#5e7184]">
                Already registered?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#1b2638] underline hover:text-[#50697d]"
                >
                  Sign in here
                </Link>
              </p>
              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3 bg-[#1b2638] hover:bg-[#2c3f5a] text-white text-xs font-bold tracking-wide transition-colors cursor-pointer"
              >
                {submitting ? 'Creating Account…' : 'Create Account & Continue'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </PublicLayout>
  );
}
