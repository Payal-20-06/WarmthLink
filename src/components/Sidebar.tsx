import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  ClipboardCheck,
  ClipboardList,
  Globe,
  HandHeart,
  HeartHandshake,
  LayoutDashboard,
  LogOut,
  Package,
  ShieldCheck,
  Sparkles,
  Truck,
  X,
} from 'lucide-react';
import { getDefaultRouteForRole, useAuth } from '../hooks/useAuth';
import { UserRole } from '../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  ngo: [
    { label: 'Overview', to: '/ngo', icon: LayoutDashboard, end: true },
    { label: 'Inventory', to: '/ngo/inventory', icon: Package },
    { label: 'Community Requests', to: '/ngo/requests', icon: ClipboardList },
    { label: 'Smart Matching', to: '/ngo/matching', icon: Sparkles },
    { label: 'Resource Sharing', to: '/ngo/sharing', icon: ArrowLeftRight },
    { label: 'Reports', to: '/ngo/reports', icon: BarChart3 },
  ],
  volunteer: [
    { label: 'Overview', to: '/volunteer', icon: LayoutDashboard, end: true },
    { label: 'Report Needs', to: '/volunteer/report-needs', icon: ClipboardList },
    { label: 'Assigned Tasks', to: '/volunteer/tasks', icon: ClipboardCheck },
    { label: 'Delivery Tracking', to: '/volunteer/deliveries', icon: Truck },
  ],
  community: [
    { label: 'Report Needs', to: '/volunteer/report-needs', icon: ClipboardList },
    { label: 'Delivery Tracking', to: '/volunteer/deliveries', icon: Truck },
    { label: 'Volunteer Overview', to: '/volunteer', icon: LayoutDashboard, end: true },
  ],
  donor: [
    { label: 'Offer Essentials', to: '/donor', icon: HandHeart, end: true },
    { label: 'Donation History', to: '/donor/history', icon: HeartHandshake },
  ],
  admin: [
    { label: 'Overview', to: '/admin', icon: LayoutDashboard, end: true },
    { label: 'NGO Management', to: '/admin/ngos', icon: Building2 },
    { label: 'Request Verification', to: '/admin/requests', icon: ShieldCheck },
  ],
};

const ROLE_LABELS: Record<UserRole, string> = {
  ngo: 'NGO Coordinator',
  volunteer: 'Field Volunteer',
  donor: 'Donor Portal',
  community: 'Community Rep',
  admin: 'Admin Oversight',
};

interface SidebarProps {
  activeRole: UserRole;
  open: boolean;
  onClose: () => void;
}

export function Sidebar({ activeRole, open, onClose }: SidebarProps) {
  const { user, loginAsRole, logout } = useAuth();
  const navigate = useNavigate();
  const items = ROLE_NAV[activeRole] || ROLE_NAV.ngo;

  const handleRoleSwitch = (role: UserRole) => {
    loginAsRole(role);
    navigate(getDefaultRouteForRole(role));
    onClose();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-[#111c2c]/60 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-[#162233] text-white flex flex-col border-r border-white/10 transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link to="/" className="flex items-center gap-2.5 text-white whitespace-nowrap">
            <Globe className="w-5 h-5 text-[#7be4e2]" />
            <span className="font-bold tracking-tight">WarmthLink</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden p-1 text-white/70 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role Context */}
        <div className="px-5 py-4 border-b border-white/10">
          <p className="text-[11px] font-serif italic text-[#7be4e2]">
            {ROLE_LABELS[activeRole]}
          </p>
          <p className="text-sm font-semibold text-white truncate mt-0.5">
            {user?.organization || user?.name || 'Demo Session'}
          </p>
          <p className="text-xs text-white/55 truncate mt-0.5">
            {user?.location || 'Regional Coordination'}
          </p>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-sm text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#2c374c] text-white border border-white/10'
                      : 'text-white/70 hover:text-white hover:bg-white/5 border border-transparent'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Demo role switcher */}
        <div className="px-4 py-3 border-t border-white/10">
          <label
            htmlFor="role-switch"
            className="block text-[11px] text-white/55 mb-1.5"
          >
            Switch Workspace (Demo)
          </label>
          <select
            id="role-switch"
            value={activeRole}
            onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
            className="w-full bg-[#111c2c] border border-white/15 text-white text-xs px-2.5 py-2 rounded-sm focus:border-[#7be4e2]"
          >
            <option value="ngo">NGO Coordinator</option>
            <option value="volunteer">Field Volunteer</option>
            <option value="donor">Donor</option>
            <option value="community">Community Rep</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        {/* Footer actions */}
        <div className="px-3 py-3 border-t border-white/10 flex items-center justify-between gap-2">
          <Link
            to="/"
            className="text-xs text-white/70 hover:text-white px-2 py-1.5 transition-colors"
          >
            Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs text-white/70 hover:text-[#7be4e2] px-2 py-1.5 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
