import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CreditCard,
  History,
  LayoutDashboard,
  Scissors,
  Settings2,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface NavItem {
  to: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
  end?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/workspace', label: 'Background Remover', Icon: Scissors },
  { to: '/history', label: 'History', Icon: History },
  { to: '/settings', label: 'Settings', Icon: Settings2 },
  { to: '/pricing', label: 'Plans & Pricing', Icon: CreditCard },
];

export const DashboardSidebar: React.FC = () => {
  const { profile, isDemoMode } = useAuth();

  const itemClasses = (isActive: boolean): string =>
    `flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
      isActive
        ? 'bg-[#121020] text-white border border-[#7B2CFF]/60 shadow-neon-sm'
        : 'text-[#A1A1AA] border border-transparent hover:text-white hover:bg-[#121020]'
    }`;

  return (
    <aside className="lg:sticky lg:top-24 self-start">
      {/* Plan summary — desktop only */}
      <div className="hidden lg:block rounded-2xl bg-[#121020] border border-[#282238] p-5 mb-4 shadow-card-dark">
        <div className="flex items-center gap-2 text-xs font-medium text-[#00D9FF] mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Current Plan</span>
        </div>
        <p className="font-display text-xl font-bold text-white">
          {profile ? profile.plan.toUpperCase() : 'FREE'}
        </p>
        <p className="mt-1 text-xs text-[#A1A1AA]">
          {profile ? `${profile.creditsRemaining} credits remaining` : 'Sign in to view credits'}
        </p>
        {isDemoMode && (
          <span className="mt-3 inline-block text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0D0B18] border border-[#282238] text-[#A1A1AA]">
            Demo data
          </span>
        )}
      </div>

      {/* Navigation — horizontal scroller on mobile, vertical list on desktop */}
      <nav
        aria-label="Dashboard navigation"
        className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0"
      >
        {NAV_ITEMS.map(({ to, label, Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => itemClasses(isActive)}>
            <Icon className="w-4 h-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};
