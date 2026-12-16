import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { AuthCard } from '@/components/AuthCard';
import { GradientButton } from '@/components/Buttons';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const ForgotPasswordPage: React.FC = () => {
  const { isDemoMode, sendPasswordReset } = useAuth();
  const { notify } = useNotification();

  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMsg('Email address is required.');
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMsg('Enter a valid email address, e.g. you@example.com.');
      return;
    }

    setSubmitting(true);
    const { error } = await sendPasswordReset(trimmedEmail);
    setSubmitting(false);

    if (error) {
      setErrorMsg(error);
      return;
    }

    setSent(true);
    notify({
      title: 'Reset email sent',
      description: 'Check your inbox for password recovery instructions.',
      variant: 'success',
    });
  };

  return (
    <AuthCard
      title="Reset Your Password"
      subtitle="Enter your email address and we will send a recovery link."
      isDemoMode={isDemoMode}
      footer={
        <Link to="/login" className="text-[#00D9FF] font-medium hover:underline">
          Back to Login
        </Link>
      }
    >
      {sent ? (
        <div className="text-center space-y-3 py-3">
          <p className="text-sm font-semibold text-white">Recovery Link Sent</p>
          <p className="text-xs text-[#A1A1AA] leading-relaxed">
            If an account exists for <span className="text-white">{email}</span>, you will receive
            a password reset email shortly.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          <div>
            <label htmlFor="reset-email" className="block text-xs font-medium text-[#A1A1AA] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="reset-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="you@example.com"
                className={`w-full rounded-xl bg-[#0D0B18] border pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none ${
                  errorMsg ? 'border-rose-500/70' : 'border-[#282238] focus:border-[#00D9FF]'
                }`}
              />
            </div>
          </div>

          <GradientButton type="submit" className="w-full" size="md" isLoading={submitting}>
            Send Reset Link
          </GradientButton>
        </form>
      )}
    </AuthCard>
  );
};
