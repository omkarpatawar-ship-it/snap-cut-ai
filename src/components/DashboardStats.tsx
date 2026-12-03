import React from 'react';
import { BadgeCheck, Coins, Crown, Zap } from 'lucide-react';
import type { UserProfile } from '@/types';

interface DashboardStatsProps {
  profile: UserProfile | null;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({ profile }) => {
  const planLabel = profile ? profile.plan.toUpperCase() : 'FREE';

  const stats = [
    {
      label: 'Total Images Processed',
      value: profile ? String(profile.totalProcessed) : '—',
      sublabel: 'All-time cutouts',
      Icon: BadgeCheck,
      accent: 'text-[#00D9FF]',
    },
    {
      label: 'Remaining Credits',
      value: profile ? String(profile.creditsRemaining) : '—',
      sublabel: 'Available for processing',
      Icon: Coins,
      accent: 'text-[#C044FF]',
    },
    {
      label: 'Current Subscription',
      value: planLabel,
      sublabel:
        profile?.subscriptionStatus === 'active' ? 'Active subscription' : 'Standard free tier',
      Icon: Crown,
      accent: 'text-[#315CFF]',
    },
    {
      label: 'Processed Today',
      value: profile ? String(profile.dailyProcessedCount) : '—',
      sublabel: 'Daily usage counter',
      Icon: Zap,
      accent: 'text-[#00D9FF]',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ label, value, sublabel, Icon, accent }) => (
        <div
          key={label}
          className="rounded-2xl bg-[#121020] border border-[#282238] p-5 shadow-card-dark hover:border-[#7B2CFF]/50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#A1A1AA]">{label}</span>
            <div className="w-9 h-9 rounded-xl bg-[#0D0B18] border border-[#282238] flex items-center justify-center">
              <Icon className={`w-4 h-4 ${accent}`} />
            </div>
          </div>
          <p className="mt-3 font-display text-2xl sm:text-3xl font-bold text-white">{value}</p>
          <p className="mt-1 text-xs text-[#A1A1AA]">{sublabel}</p>
        </div>
      ))}
    </div>
  );
};
