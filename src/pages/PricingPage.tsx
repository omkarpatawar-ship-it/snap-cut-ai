import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, CreditCard, ShieldCheck, X } from 'lucide-react';
import { PricingCard } from '@/components/PricingCard';
import { SecondaryButton } from '@/components/Buttons';
import { useAuth } from '@/hooks/useAuth';
import { useNotification } from '@/hooks/useNotification';
import { initiateSubscriptionCheckout } from '@/services/paymentService';
import { PRICING_PLANS } from '@/utils/pricing';
import type { BillingInterval, PricingPlan } from '@/types';

export const PricingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialInterval =
    searchParams.get('interval') === 'yearly' ? 'yearly' : ('monthly' as BillingInterval);

  const [interval, setInterval] = useState<BillingInterval>(initialInterval);
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [setupNotice, setSetupNotice] = useState<string | null>(null);

  const { user, session, profile } = useAuth();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const handleSelectPlan = async (plan: PricingPlan) => {
    if (plan.id === 'free') {
      navigate('/workspace');
      return;
    }

    if (!user) {
      notify({
        title: 'Sign in to continue',
        description: 'Create an account or sign in before selecting a paid subscription.',
        variant: 'info',
      });
      navigate('/login', { state: { from: '/pricing' } });
      return;
    }

    setLoadingPlan(plan.id);
    try {
      const result = await initiateSubscriptionCheckout({
        planId: plan.id,
        interval,
        accessToken: session?.access_token,
      });

      if (!result.configured) {
        setSetupNotice(result.message);
        return;
      }

      notify({
        title: 'Checkout order initialized',
        description: `Order ${result.orderId} is ready for Razorpay verification.`,
        variant: 'success',
      });
    } catch (err) {
      notify({
        title: 'Unable to start checkout',
        description: err instanceof Error ? err.message : 'Billing service error.',
        variant: 'error',
      });
    } finally {
      setLoadingPlan(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
      <div className="text-center max-w-2xl mx-auto mb-12">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#00D9FF]">
          Pricing & Credits
        </span>
        <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold text-white">
          Flexible Plans for Every Workflow
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#A1A1AA]">
          Start free with daily credits, or upgrade to Pro or Business for higher throughput and
          commercial features.
        </p>

        {/* Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex items-center rounded-xl bg-[#121020] border border-[#282238] p-1">
            <button
              type="button"
              onClick={() => setInterval('monthly')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                interval === 'monthly'
                  ? 'bg-brand-gradient text-white shadow-neon-sm'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval('yearly')}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                interval === 'yearly'
                  ? 'bg-brand-gradient text-white shadow-neon-sm'
                  : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              Yearly (Save 20%)
            </button>
          </div>

          <div className="inline-flex items-center rounded-xl bg-[#121020] border border-[#282238] p-1">
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                currency === 'USD' ? 'bg-[#0D0B18] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              USD ($)
            </button>
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className={`px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                currency === 'INR' ? 'bg-[#0D0B18] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              INR (₹)
            </button>
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {PRICING_PLANS.map((plan) => (
          <PricingCard
            key={plan.id}
            plan={plan}
            interval={interval}
            currency={currency}
            isCurrentPlan={profile?.plan === plan.id && profile?.subscriptionStatus === 'active'}
            isLoading={loadingPlan === plan.id}
            onSelect={handleSelectPlan}
          />
        ))}
      </div>

      {/* Razorpay Integration Readiness Note */}
      <div className="mt-12 rounded-2xl bg-[#121020] border border-[#282238] p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#0D0B18] border border-[#282238] flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5 text-[#00D9FF]" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white">
              Razorpay Integration-Ready Architecture
            </h3>
            <p className="mt-1 text-xs text-[#A1A1AA] max-w-2xl">
              Plan pricing is driven by a centralized configuration and connects to an n8n payment
              workflow for server-side Razorpay signature verification before updating Supabase
              subscriptions.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-[#00D9FF] shrink-0">
          <ShieldCheck className="w-4 h-4" />
          <span>Server-side verification ready</span>
        </div>
      </div>

      {/* Modal when Billing Webhooks are not yet configured */}
      {setupNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#121020] border border-[#7B2CFF]/60 p-6 shadow-neon-md">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#00D9FF]" />
                <h3 className="font-display text-lg font-bold text-white">
                  Razorpay Setup Required
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSetupNotice(null)}
                className="text-[#A1A1AA] hover:text-white"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-3 text-sm text-[#A1A1AA] leading-relaxed">{setupNotice}</p>
            <div className="mt-4 rounded-xl bg-[#0D0B18] border border-[#282238] p-3.5 text-xs text-[#A1A1AA] space-y-1 font-mono">
              <p>1. Set VITE_RAZORPAY_KEY_ID in .env</p>
              <p>2. Set VITE_N8N_BILLING_WEBHOOK_URL in .env</p>
              <p>3. Import docs/n8n/payment-management-workflow.json</p>
            </div>
            <div className="mt-5 flex justify-end">
              <SecondaryButton size="sm" onClick={() => setSetupNotice(null)}>
                Got It
              </SecondaryButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
