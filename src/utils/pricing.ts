import type { PricingPlan } from '@/types';

/**
 * Configurable pricing catalog for SnapCut AI.
 * Update amounts, credit allocations, and plan metadata here to stay aligned
 * with Supabase plan limits and Razorpay plans on your backend.
 */
export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'free',
    name: 'Free',
    tagline: 'Try AI background removal on everyday images.',
    monthlyPriceInr: 0,
    yearlyPriceInr: 0,
    monthlyPriceUsd: 0,
    yearlyPriceUsd: 0,
    dailyLimitLabel: 'Up to 5 images / day',
    monthlyCredits: 15,
    ctaLabel: 'Start Free',
    features: [
      'Limited daily image processing',
      'Standard AI edge detection',
      'Transparent PNG downloads',
      'PNG, JPG, JPEG & WEBP support',
      'No permanent image storage',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    tagline: 'Built for creators, sellers, and designers who ship daily.',
    monthlyPriceInr: 799,
    yearlyPriceInr: 639,
    monthlyPriceUsd: 9,
    yearlyPriceUsd: 7,
    dailyLimitLabel: '300 credits / month',
    monthlyCredits: 300,
    highlighted: true,
    badge: 'Most Popular',
    ctaLabel: 'Upgrade to Pro',
    features: [
      'Higher monthly processing limits',
      'Priority AI queue processing',
      'Full high-resolution PNG downloads',
      'Detailed processing history in dashboard',
      'Email & priority support',
    ],
  },
  {
    id: 'business',
    name: 'Business',
    tagline: 'Scale automated cutouts across teams and storefronts.',
    monthlyPriceInr: 2499,
    yearlyPriceInr: 1999,
    monthlyPriceUsd: 29,
    yearlyPriceUsd: 23,
    dailyLimitLabel: '1,500 credits / month',
    monthlyCredits: 1500,
    ctaLabel: 'Choose Business',
    features: [
      'Highest monthly credit allocation',
      'Dedicated n8n & REST API webhook access',
      'Commercial usage rights included',
      'Fastest priority processing lanes',
      'Team usage tracking & SLA readiness',
    ],
  },
];
