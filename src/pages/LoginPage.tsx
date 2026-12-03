import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail } from 'lucide-react';
import { AuthCard } from '@/components/AuthCard';
import { GradientButton } from '@/components/Buttons';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';

export const LoginPage: React.FC = () => {
  const { isConfigured, signIn } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    const { error } = await signIn(email.trim(), password);
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    notify({ title: 'Welcome back', description: 'Signed in successfully.', variant: 'success' });
    navigate(from, { replace: true });
  };

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Sign in to access your SnapCut AI credits and history."
      isSupabaseConfigured={isConfigured}
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-[#00D9FF] font-medium hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        <div>
          <label htmlFor="login-email" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl bg-[#0D0B18] border border-[#282238] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#00D9FF]"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#A1A1AA]">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs text-[#00D9FF] hover:underline"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl bg-[#0D0B18] border border-[#282238] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#00D9FF]"
            />
          </div>
        </div>

        <GradientButton
          type="submit"
          className="w-full mt-2"
          size="md"
          isLoading={submitting}
          disabled={!isConfigured}
        >
          Sign In
        </GradientButton>
      </form>
    </AuthCard>
  );
};
