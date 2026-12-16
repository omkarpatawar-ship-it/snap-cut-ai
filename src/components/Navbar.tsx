import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { History, LayoutDashboard, LogOut, Menu, Scissors, Settings2, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { GhostButton, GradientButton, SecondaryButton } from './Buttons';
import { useAuth } from '@/hooks/useAuth';

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchorClick = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#282238]/80 bg-[#05050B]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 py-3 flex items-center justify-between gap-4">
        <Link to="/" className="shrink-0 focus:outline-none" onClick={() => setMobileOpen(false)}>
          <BrandLogo size="sm" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive ? 'text-white bg-[#121020]' : 'text-[#A1A1AA] hover:text-white'
              }`
            }
          >
            Home
          </NavLink>
          <button
            type="button"
            onClick={() => handleAnchorClick('#features')}
            className="px-3 py-2 text-sm font-medium rounded-lg text-[#A1A1AA] hover:text-white transition-colors"
          >
            Features
          </button>
          <NavLink
            to="/pricing"
            className={({ isActive }) =>
              `px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive ? 'text-white bg-[#121020]' : 'text-[#A1A1AA] hover:text-white'
              }`
            }
          >
            Pricing
          </NavLink>
          <button
            type="button"
            onClick={() => handleAnchorClick('#faq')}
            className="px-3 py-2 text-sm font-medium rounded-lg text-[#A1A1AA] hover:text-white transition-colors"
          >
            FAQ
          </button>
          <NavLink
            to="/workspace"
            className={({ isActive }) =>
              `inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                isActive
                  ? 'text-[#00D9FF] bg-[#121020] border border-[#282238]'
                  : 'text-[#A1A1AA] hover:text-white'
              }`
            }
          >
            <Scissors className="w-3.5 h-3.5" />
            Workspace
          </NavLink>
        </nav>

        {/* Desktop Auth / CTA */}
        <div className="hidden md:flex items-center gap-2.5">
          {user ? (
            <>
              <Link to="/dashboard">
                <SecondaryButton size="sm" leftIcon={<LayoutDashboard className="w-3.5 h-3.5" />}>
                  Dashboard
                </SecondaryButton>
              </Link>
              <Link to="/history">
                <GhostButton size="sm" leftIcon={<History className="w-3.5 h-3.5" />}>
                  History
                </GhostButton>
              </Link>
              <Link to="/settings">
                <GhostButton size="sm" leftIcon={<Settings2 className="w-3.5 h-3.5" />}>
                  Settings
                </GhostButton>
              </Link>
              <GhostButton
                size="sm"
                onClick={handleSignOut}
                leftIcon={<LogOut className="w-3.5 h-3.5" />}
                aria-label="Log out"
              >
                Logout
              </GhostButton>
            </>
          ) : (
            <>
              <Link to="/login">
                <GhostButton size="sm">Login</GhostButton>
              </Link>
              <Link to="/workspace">
                <GradientButton size="sm">Get Started</GradientButton>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-lg text-[#A1A1AA] hover:text-white hover:bg-[#121020] border border-[#282238]"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#282238] bg-[#0D0B18] px-4 py-4 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-white hover:bg-[#121020]"
          >
            Home
          </Link>
          <button
            type="button"
            onClick={() => handleAnchorClick('#features')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#A1A1AA] hover:text-white hover:bg-[#121020]"
          >
            Features
          </button>
          <Link
            to="/pricing"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#A1A1AA] hover:text-white hover:bg-[#121020]"
          >
            Pricing
          </Link>
          <button
            type="button"
            onClick={() => handleAnchorClick('#faq')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#A1A1AA] hover:text-white hover:bg-[#121020]"
          >
            FAQ
          </button>
          <Link
            to="/workspace"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#00D9FF] hover:bg-[#121020]"
          >
            Background Remover Workspace
          </Link>

          <div className="pt-3 border-t border-[#282238] flex flex-col gap-2">
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                  <SecondaryButton className="w-full" size="md">
                    Dashboard
                  </SecondaryButton>
                </Link>
                <Link to="/history" onClick={() => setMobileOpen(false)}>
                  <GhostButton className="w-full" size="md">
                    History
                  </GhostButton>
                </Link>
                <Link to="/settings" onClick={() => setMobileOpen(false)}>
                  <GhostButton className="w-full" size="md">
                    Settings
                  </GhostButton>
                </Link>
                <GhostButton className="w-full" size="md" onClick={handleSignOut}>
                  Logout
                </GhostButton>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <SecondaryButton className="w-full" size="md">
                    Login
                  </SecondaryButton>
                </Link>
                <Link to="/workspace" onClick={() => setMobileOpen(false)}>
                  <GradientButton className="w-full" size="md">
                    Get Started
                  </GradientButton>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
