import React from 'react';
import { Link } from 'react-router-dom';
import { Code2, Globe, Share2, ShieldCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-[#282238] bg-[#0D0B18]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo size="md" />
            <p className="text-sm text-[#A1A1AA] max-w-md leading-relaxed">
              Precision AI background removal for e-commerce sellers, designers, creators, and teams.
              Upload an image, remove the background in one click, and download a crisp transparent PNG.
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-[#00D9FF] bg-[#121020] border border-[#282238] rounded-full px-3 py-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Zero permanent image storage — temporary files auto-purged</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2.5 text-sm text-[#A1A1AA]">
              <li>
                <Link to="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/workspace" className="hover:text-white transition-colors">
                  Background Remover
                </Link>
              </li>
              <li>
                <Link to="/pricing" className="hover:text-white transition-colors">
                  Pricing Plans
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  User Dashboard
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-white transition-colors">
                  Processing History
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Account & Support</h3>
            <ul className="space-y-2.5 text-sm text-[#A1A1AA]">
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-white transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/forgot-password" className="hover:text-white transition-colors">
                  Reset Password
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-white transition-colors">
                  Settings
                </Link>
              </li>
              <li>
                <a href="/#faq" className="hover:text-white transition-colors">
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-[#282238] flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-[#A1A1AA]">
            © {new Date().getFullYear()} SnapCut AI. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <a
              href="https://snapcut.ai"
              target="_blank"
              rel="noreferrer"
              aria-label="SnapCut AI Website"
              className="p-2 rounded-lg bg-[#121020] border border-[#282238] text-[#A1A1AA] hover:text-white hover:border-[#7B2CFF]/60 transition-colors"
            >
              <Globe className="w-4 h-4" />
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="SnapCut AI on X"
              className="p-2 rounded-lg bg-[#121020] border border-[#282238] text-[#A1A1AA] hover:text-white hover:border-[#7B2CFF]/60 transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="SnapCut AI on GitHub"
              className="p-2 rounded-lg bg-[#121020] border border-[#282238] text-[#A1A1AA] hover:text-white hover:border-[#7B2CFF]/60 transition-colors"
            >
              <Code2 className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
