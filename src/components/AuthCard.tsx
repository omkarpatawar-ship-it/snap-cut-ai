import React from 'react';
import { Link } from 'react-router-dom';
import { Settings2 } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface AuthCardProps {
  title: string;
  subtitle: string;
  isSupabaseConfigured: boolean;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export const AuthCard: React.FC<AuthCardProps> = ({
  title,
  subtitle,
  isSupabaseConfigured,
  children,
  footer,
}) => {
  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <Link to="/" className="inline-block">
            <BrandLogo size="md" />
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">{title}</h1>
          <p className="text-sm text-[#A1A1AA]">{subtitle}</p>
        </div>

        {!isSupabaseConfigured && (
          <div className="rounded-2xl bg-[#121020] border border-[#C044FF]/50 p-4 flex items-start gap-3 text-xs">
            <Settings2 className="w-4 h-4 text-[#C044FF] shrink-0 mt-0.5" />
            <div className="text-[#A1A1AA] leading-relaxed">
              <span className="font-semibold text-white block mb-0.5">
                Supabase Auth Not Configured
              </span>
              Add <code className="text-[#00D9FF]">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-[#00D9FF]">VITE_SUPABASE_ANON_KEY</code> to{' '}
              <code className="text-[#00D9FF]">.env</code> to enable authentication.
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-[#121020] border border-[#282238] p-6 sm:p-8 shadow-card-dark">
          {children}
        </div>

        {footer && <div className="text-center text-sm text-[#A1A1AA]">{footer}</div>}
      </div>
    </div>
  );
};
