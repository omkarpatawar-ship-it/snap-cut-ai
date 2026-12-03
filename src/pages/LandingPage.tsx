import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronDown,
  Cpu,
  Download,
  FileImage,
  Layers,
  MousePointerClick,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Zap,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { GradientButton, SecondaryButton } from '@/components/Buttons';
import { HeroShowcaseComparison } from '@/components/HeroShowcaseComparison';
import { ImageUploader } from '@/components/ImageUploader';
import { PricingCard } from '@/components/PricingCard';
import { useNotification } from '@/hooks/useNotification';
import { validateImageFile } from '@/utils/imageValidation';
import { PRICING_PLANS } from '@/utils/pricing';
import type { BillingInterval, PricingPlan } from '@/types';

const FEATURES = [
  {
    title: 'One-Click Background Removal',
    description:
      'Upload an image and click once. No manual lasso tools, masking brushes, or layer adjustments needed.',
    Icon: MousePointerClick,
  },
  {
    title: 'AI-Powered Processing',
    description:
      'Modern subject segmentation isolates people, products, and fine edges cleanly from complex backdrops.',
    Icon: Cpu,
  },
  {
    title: 'High-Quality Transparent PNG',
    description:
      'Receive crisp alpha-channel transparent PNG files ready for e-commerce listings, thumbnails, and mockups.',
    Icon: Layers,
  },
  {
    title: 'Multiple Image Formats',
    description:
      'Upload PNG, JPG, JPEG, or WEBP files with instant client-side validation and metadata preview.',
    Icon: FileImage,
  },
  {
    title: 'Fast Processing',
    description:
      'Streamlined n8n automation routes your image directly through the AI pipeline and returns results in seconds.',
    Icon: Zap,
  },
  {
    title: 'Secure Image Handling',
    description:
      'Strict file validation, HTTPS webhook transport, and automatic cleanup of temporary files after processing.',
    Icon: ShieldCheck,
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Upload your image.',
    description: 'Drag and drop a PNG, JPG, JPEG, or WEBP file or browse from your device.',
    Icon: UploadCloud,
  },
  {
    step: '02',
    title: 'AI removes the background.',
    description: 'Our n8n + AI pipeline detects your subject and cleanly separates the foreground.',
    Icon: Sparkles,
  },
  {
    step: '03',
    title: 'Preview and download your image.',
    description: 'Inspect the cutout on a transparency checkerboard and export your PNG immediately.',
    Icon: Download,
  },
];

const FAQS = [
  {
    q: 'What image formats does SnapCut AI support?',
    a: 'You can upload PNG, JPG, JPEG, and WEBP images. Every processed result is returned as a transparent PNG file.',
  },
  {
    q: 'Are my uploaded images stored permanently?',
    a: 'No. SnapCut AI is designed for privacy-first temporary processing. Any temporary storage used during processing is automatically deleted immediately afterward.',
  },
  {
    q: 'Do I need design skills to use SnapCut AI?',
    a: 'Not at all. SnapCut AI is built around a single-click workflow: Upload → Remove Background → Preview → Download.',
  },
  {
    q: 'How are credits tracked across plans?',
    a: 'User profiles, plans, and credit balances are stored in Supabase and verified server-side via n8n before each AI processing job.',
  },
  {
    q: 'Can I upgrade or manage my subscription later?',
    a: 'Yes. The pricing architecture supports Free, Pro, and Business tiers with monthly/yearly billing and server-verified Razorpay integration readiness.',
  },
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { notify } = useNotification();
  const [billingInterval, setBillingInterval] = useState<BillingInterval>('monthly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleHeroFileSelected = async (file: File) => {
    const check = await validateImageFile(file);
    if (!check.valid) {
      notify({
        title: 'Invalid image',
        description: check.error,
        variant: 'error',
      });
      return;
    }
    navigate('/workspace', { state: { initialFile: file } });
  };

  const handlePricingSelect = (plan: PricingPlan) => {
    navigate(`/pricing?plan=${plan.id}&interval=${billingInterval}`);
  };

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 sm:pt-16 sm:pb-24 lg:pt-20 lg:pb-28">
        {/* Subtle animated orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-neon-radial opacity-70 animate-pulse-slow"
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#121020] border border-[#282238] text-xs font-medium text-[#00D9FF]">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI-Powered Instant Background Removal</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
                Remove Backgrounds.
                <span className="block text-brand-gradient mt-1">Keep What Matters.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#A1A1AA] max-w-xl leading-relaxed">
                Transform your images instantly with AI-powered background removal. Upload, remove,
                and download in seconds.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link to="/workspace">
                  <GradientButton size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                    Open Background Remover
                  </GradientButton>
                </Link>
                <a href="#how-it-works">
                  <SecondaryButton size="lg">See How It Works</SecondaryButton>
                </a>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A1A1AA]">
                <span>• Transparent PNG output</span>
                <span>• PNG, JPG, JPEG, WEBP</span>
                <span>• Zero permanent storage</span>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-5">
              <ImageUploader compact onFileSelected={handleHeroFileSelected} />
              <HeroShowcaseComparison />
            </div>
          </div>
        </div>
      </section>

      {/* OFFICIAL BRANDING RIBBON */}
      <section className="border-y border-[#282238]/70 bg-[#0D0B18]/70 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <BrandLogo size="md" />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm text-[#A1A1AA]">
            <span className="px-3.5 py-1.5 rounded-full bg-[#121020] border border-[#282238]">
              E-Commerce Sellers
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-[#121020] border border-[#282238]">
              Graphic Designers
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-[#121020] border border-[#282238]">
              Social Media Creators
            </span>
            <span className="px-3.5 py-1.5 rounded-full bg-[#121020] border border-[#282238]">
              Marketers & Students
            </span>
          </div>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#00D9FF]">
              Core Capabilities
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              Engineered for Clean, Instant Cutouts
            </h2>
            <p className="mt-3 text-[#A1A1AA] text-sm sm:text-base">
              Focused exclusively on fast, accurate background removal without bloated editing clutter.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ title, description, Icon }) => (
              <div
                key={title}
                className="group rounded-2xl bg-[#121020] border border-[#282238] hover:border-[#7B2CFF]/70 p-6 transition-all duration-300 shadow-card-dark hover:-translate-y-0.5"
              >
                <div className="w-11 h-11 rounded-xl bg-[#0D0B18] border border-[#282238] flex items-center justify-center mb-5 group-hover:border-[#00D9FF]/50 transition-colors">
                  <Icon className="w-5 h-5 text-[#00D9FF]" />
                </div>
                <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm text-[#A1A1AA] leading-relaxed">{description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 sm:py-24 bg-[#0D0B18] border-y border-[#282238]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#C044FF]">
              Simple Workflow
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              From Upload to Transparent PNG in 3 Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map(({ step, title, description, Icon }) => (
              <div
                key={step}
                className="relative rounded-2xl bg-[#121020] border border-[#282238] p-7 shadow-card-dark"
              >
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-xl bg-[#05050B] border border-[#282238] flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#C044FF]" />
                  </div>
                  <span className="font-display text-2xl font-extrabold text-brand-gradient">
                    {step}
                  </span>
                </div>
                <h3 className="font-display text-lg font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm text-[#A1A1AA] leading-relaxed">{description}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link to="/workspace">
              <GradientButton size="lg" rightIcon={<ArrowRight className="w-4 h-4" />}>
                Try the Workspace Now
              </GradientButton>
            </Link>
          </div>
        </div>
      </section>

      {/* PRICING PREVIEW */}
      <section className="py-20 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#00D9FF]">
                Transparent Plans
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
                Simple Pricing That Scales With You
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#A1A1AA]">
                Start free and upgrade whenever you need higher limits or API access.
              </p>
            </div>

            <div className="inline-flex items-center rounded-xl bg-[#121020] border border-[#282238] p-1 self-start">
              <button
                type="button"
                onClick={() => setBillingInterval('monthly')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  billingInterval === 'monthly'
                    ? 'bg-brand-gradient text-white shadow-neon-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBillingInterval('yearly')}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
                  billingInterval === 'yearly'
                    ? 'bg-brand-gradient text-white shadow-neon-sm'
                    : 'text-[#A1A1AA] hover:text-white'
                }`}
              >
                Yearly (Save 20%)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {PRICING_PLANS.map((plan) => (
              <PricingCard
                key={plan.id}
                plan={plan}
                interval={billingInterval}
                onSelect={handlePricingSelect}
              />
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section id="faq" className="py-20 sm:py-24 bg-[#0D0B18] border-t border-[#282238]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#C044FF]">
              FAQ
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-2xl bg-[#121020] border border-[#282238] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="font-medium text-sm sm:text-base text-white">{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#00D9FF] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#A1A1AA] leading-relaxed border-t border-[#282238]/60 pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
