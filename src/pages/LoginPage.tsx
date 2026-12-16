import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, Sparkles } from 'lucide-react';
import { AuthCard } from '@/components/AuthCard';
import { GhostButton, GradientButton } from '@/components/Buttons';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';
import { DEMO_ACCOUNT, DEMO_PASSWORD_MIN_LENGTH } from '@/utils/demoData';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface FieldErrors {
  email?: string;
  password?: string;
}

export const LoginPage: React.FC = () => {
  const { isDemoMode, signIn } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address, e.g. you@example.com.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < DEMO_PASSWORD_MIN_LENGTH) {
      errors.password = `Password must be at least ${DEMO_PASSWORD_MIN_LENGTH} characters.`;
    }

    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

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

  const fillDemoCredentials = () => {
    setEmail(DEMO_ACCOUNT.email);
    setPassword('demo1234');
    setFieldErrors({});
    setErrorMsg(null);
  };

  return (
    <AuthCard
      title="Welcome Back"
      subtitle="Sign in to access your SnapCut AI credits and history."
      isDemoMode={isDemoMode}
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-[#00D9FF] font-medium hover:underline">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMsg && (
          <div className="rounded-xl bg-rose-500/10 border border-rose-500/40 px-3.5 py-2.5 text-xs text-rose-300">
            {errorMsg}
          </div>
        )}

        {isDemoMode && (
          <GhostButton
            type="button"
            size="sm"
            className="w-full"
            onClick={fillDemoCredentials}
            leftIcon={<Sparkles className="w-3.5 h-3.5 text-[#C044FF]" />}
          >
            Use Demo Credentials
          </GhostButton>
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
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              className={`w-full rounded-xl bg-[#0D0B18] border pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none ${
                fieldErrors.email ? 'border-rose-500/70' : 'border-[#282238] focus:border-[#00D9FF]'
              }`}
            />
          </div>
          {fieldErrors.email && <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.email}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-xs font-medium text-[#A1A1AA]">
              Password
            </label>
            <Link to="/forgot-password" className="text-xs text-[#00D9FF] hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password)
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }}
              placeholder="••••••••"
              aria-invalid={Boolean(fieldErrors.password)}
              className={`w-full rounded-xl bg-[#0D0B18] border pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none ${
                fieldErrors.password
                  ? 'border-rose-500/70'
                  : 'border-[#282238] focus:border-[#00D9FF]'
              }`}
            />
          </div>
          {fieldErrors.password && (
            <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.password}</p>
          )}
        </div>

        <GradientButton type="submit" className="w-full mt-2" size="md" isLoading={submitting}>
          Sign In
        </GradientButton>
      </form>
    </AuthCard>
  );
};
