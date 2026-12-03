import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import { AuthCard } from '@/components/AuthCard';
import { GradientButton } from '@/components/Buttons';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';

export const SignUpPage: React.FC = () => {
  const { isConfigured, signUp } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    const result = await signUp(email.trim(), password, fullName.trim());
    setSubmitting(false);

    if (result.error) {
      setErrorMsg(result.error);
      return;
    }

    if (result.needsEmailVerification) {
      setVerificationSent(true);
      notify({
        title: 'Check your email',
        description: 'We sent a verification link to confirm your SnapCut AI account.',
        variant: 'info',
      });
      return;
    }

    notify({ title: 'Account created', description: 'Welcome to SnapCut AI!', variant: 'success' });
    navigate('/dashboard', { replace: true });
  };

  return (
    <AuthCard
      title="Create Your Account"
      subtitle="Start removing backgrounds with AI in seconds."
      isSupabaseConfigured={isConfigured}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-[#00D9FF] font-medium hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      {verificationSent ? (
        <div className="text-center space-y-3 py-3">
          <p className="text-sm font-semibold text-white">Verification Email Sent</p>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            Please check <span className="text-white">{email}</span> and click the confirmation link
            to activate your account.
          </p>
          <Link to="/login" className="inline-block text-xs text-[#00D9FF] hover:underline">
            Return to Login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="signup-name" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-name"
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Alex Morgan"
                className="w-full rounded-xl bg-[#0D0B18] border border-[#282238] pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none focus:border-[#00D9FF]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-email" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-email"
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
            <label htmlFor="signup-password" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Password (min. 8 characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-password"
                type="password"
                required
                minLength={8}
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
            Create Account
          </GradientButton>
        </form>
      )}
    </AuthCard>
  );
};
