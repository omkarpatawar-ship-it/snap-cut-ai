import React from 'react';
import { Check, Sparkles } from 'lucide-react';
import type { BillingInterval, PricingPlan } from '@/types';
import { GradientButton, SecondaryButton } from './Buttons';

interface PricingCardProps {
  plan: PricingPlan;
  interval: BillingInterval;
  currency?: 'USD' | 'INR';
  isCurrentPlan?: boolean;
  isLoading?: boolean;
  onSelect: (plan: PricingPlan) => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  interval,
  currency = 'USD',
  isCurrentPlan = false,
  isLoading = false,
  onSelect,
}) => {
  const price =
    currency === 'INR'
      ? interval === 'monthly'
        ? plan.monthlyPriceInr
        : plan.yearlyPriceInr
      : interval === 'monthly'
        ? plan.monthlyPriceUsd
        : plan.yearlyPriceUsd;

  const symbol = currency === 'INR' ? '₹' : '$';

  return (
    <div
      className={`relative flex flex-col rounded-2xl p-6 sm:p-7 transition-all duration-300 ${
        plan.highlighted
          ? 'bg-[#121020] border border-[#7B2CFF]/80 shadow-neon-sm'
          : 'bg-[#121020] border border-[#282238] hover:border-[#7B2CFF]/50 shadow-card-dark'
      }`}
    >
      {plan.badge && (
        <div className="absolute -top-3.5 left-6 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-gradient text-xs font-semibold text-white shadow-neon-sm">
          <Sparkles className="w-3 h-3" />
          {plan.badge}
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-xl font-bold text-white">{plan.name}</h3>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-[#0D0B18] border border-[#282238] text-[#00D9FF]">
            {plan.dailyLimitLabel}
          </span>
        </div>
        <p className="mt-2 text-sm text-[#A1A1AA] min-h-[40px]">{plan.tagline}</p>
      </div>

      <div className="mb-6 pb-6 border-b border-[#282238]">
        <div className="flex items-baseline gap-1.5">
          <span className="font-display text-4xl font-extrabold text-white">
            {symbol}
            {price}
          </span>
          <span className="text-sm text-[#A1A1AA]">/ month</span>
        </div>
        {price > 0 && interval === 'yearly' ? (
          <p className="mt-1 text-xs text-[#00D9FF]">Billed yearly (20% savings)</p>
        ) : (
          <p className="mt-1 text-xs text-[#A1A1AA]">
            {price === 0 ? 'No credit card required' : 'Billed monthly · Cancel anytime'}
          </p>
        )}
      </div>

      <ul className="space-y-3 mb-8 flex-1">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-sm text-[#A1A1AA]">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0D0B18] border border-[#282238] text-[#00D9FF]">
              <Check className="w-3 h-3" />
            </span>
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {plan.highlighted ? (
        <GradientButton
          type="button"
          className="w-full"
          disabled={isCurrentPlan}
          isLoading={isLoading}
          onClick={() => onSelect(plan)}
        >
          {isCurrentPlan ? 'Current Plan' : plan.ctaLabel}
        </GradientButton>
      ) : (
        <SecondaryButton
          type="button"
          className="w-full"
          disabled={isCurrentPlan}
          isLoading={isLoading}
          onClick={() => onSelect(plan)}
        >
          {isCurrentPlan ? 'Current Plan' : plan.ctaLabel}
        </SecondaryButton>
      )}
    </div>
  );
};
