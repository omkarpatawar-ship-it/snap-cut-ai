import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Lock, Mail, User } from 'lucide-react';
import { AuthCard } from '@/components/AuthCard';
import { GradientButton } from '@/components/Buttons';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MIN_PASSWORD_LENGTH = 8;

interface FieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export const SignUpPage: React.FC = () => {
  const { isDemoMode, signUp } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSent, setVerificationSent] = useState(false);

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {};
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      errors.fullName = 'Full name is required.';
    } else if (trimmedName.length < 2) {
      errors.fullName = 'Please enter at least 2 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address, e.g. you@example.com.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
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

  const clearFieldError = (key: keyof FieldErrors) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
  };

  const inputClasses = (hasError: boolean): string =>
    `w-full rounded-xl bg-[#0D0B18] border pl-10 pr-4 py-2.5 text-sm text-white placeholder:text-[#A1A1AA]/50 focus:outline-none ${
      hasError ? 'border-rose-500/70' : 'border-[#282238] focus:border-[#00D9FF]'
    }`;

  return (
    <AuthCard
      title="Create Your Account"
      subtitle="Start removing backgrounds with AI in seconds."
      isDemoMode={isDemoMode}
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
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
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
                autoComplete="name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  clearFieldError('fullName');
                }}
                placeholder="Alex Morgan"
                aria-invalid={Boolean(fieldErrors.fullName)}
                className={inputClasses(Boolean(fieldErrors.fullName))}
              />
            </div>
            {fieldErrors.fullName && (
              <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.fullName}</p>
            )}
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
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError('email');
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(fieldErrors.email)}
                className={inputClasses(Boolean(fieldErrors.email))}
              />
            </div>
            {fieldErrors.email && <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.email}</p>}
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block text-xs font-medium text-[#A1A1AA] mb-1.5"
            >
              Password (min. {MIN_PASSWORD_LENGTH} characters)
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError('password');
                  clearFieldError('confirmPassword');
                }}
                placeholder="••••••••"
                aria-invalid={Boolean(fieldErrors.password)}
                className={inputClasses(Boolean(fieldErrors.password))}
              />
            </div>
            {fieldErrors.password && (
              <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.password}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-confirm-password"
              className="block text-xs font-medium text-[#A1A1AA] mb-1.5"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="signup-confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError('confirmPassword');
                }}
                placeholder="••••••••"
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                className={inputClasses(Boolean(fieldErrors.confirmPassword))}
              />
            </div>
            {fieldErrors.confirmPassword && (
              <p className="mt-1.5 text-xs text-rose-300">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <GradientButton type="submit" className="w-full mt-2" size="md" isLoading={submitting}>
            Create Account
          </GradientButton>
        </form>
      )}
    </AuthCard>
  );
};
