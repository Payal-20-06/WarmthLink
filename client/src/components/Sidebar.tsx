import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  ClipboardCheck,
  ClipboardList,
  Flame,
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
          className="fixed inset-0 z-30 bg-[#0b1628]/70 backdrop-blur-[2px] lg:hidden wl-backdrop-enter"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 shrink-0 bg-[#0b1628] text-white flex flex-col border-r border-white/10 transition-transform duration-200 ease-out lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-white whitespace-nowrap group"
          >
            <span className="w-8 h-8 rounded-full bg-[#f59e0b]/15 border border-[#f59e0b]/40 flex items-center justify-center group-hover:bg-[#f59e0b]/25 transition-colors">
              <Flame className="w-4 h-4 text-[#f59e0b]" />
            </span>
            <span className="font-display font-bold tracking-tight text-base">
              WarmthLink
            </span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 text-white/70 hover:text-white rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Role Context */}
        <div className="px-5 py-4 border-b border-white/10">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#f59e0b]">
            {ROLE_LABELS[activeRole]}
          </p>
          <p className="font-display text-sm font-semibold text-white truncate mt-1">
            {user?.organization || user?.name || 'Demo Session'}
          </p>
          <p className="text-xs text-white/55 truncate mt-0.5">
            {user?.location || 'Regional Coordination'}
          </p>
        </div>

        {/* Nav Links */}
        <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all whitespace-nowrap border-l-[3px] ${
                    isActive
                      ? 'bg-[#192d4a] text-white border-[#f59e0b] shadow-sm'
                      : 'text-white/70 hover:text-white hover:bg-white/[0.06] border-transparent'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        isActive ? 'text-[#f59e0b]' : 'text-white/60'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Demo role switcher */}
        <div className="px-4 py-3.5 border-t border-white/10">
          <label
            htmlFor="role-switch"
            className="block text-[11px] font-medium text-white/55 mb-1.5"
          >
            Switch Workspace (Demo)
          </label>
          <select
            id="role-switch"
            value={activeRole}
            onChange={(e) => handleRoleSwitch(e.target.value as UserRole)}
            className="w-full bg-[#11223a] border border-white/15 text-white text-xs px-3 py-2 rounded-md focus:border-[#f59e0b] focus:outline-none transition-colors cursor-pointer"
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
            className="text-xs font-medium text-white/70 hover:text-white px-2.5 py-1.5 rounded-md hover:bg-white/5 transition-colors"
          >
            Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-1.5 text-xs font-medium text-white/70 hover:text-[#f59e0b] px-2.5 py-1.5 rounded-md hover:bg-white/5 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
