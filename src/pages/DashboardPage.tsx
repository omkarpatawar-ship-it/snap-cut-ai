import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Crown,
  History,
  Scissors,
  Settings2,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { GradientButton, SecondaryButton } from '@/components/Buttons';
import { DashboardStats } from '@/components/DashboardStats';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { ProcessingLogTable } from '@/components/ProcessingLogTable';
import { useAuth } from '@/hooks/useAuth';
import { fetchRecentProcessingLogs } from '@/services/dashboardService';
import { DEMO_HISTORY, toProcessingLog } from '@/utils/demoData';
import type { ProcessingLogItem } from '@/types';

const QUICK_ACTIONS = [
  {
    to: '/workspace',
    title: 'Remove Background',
    description: 'Upload a new image and cut it out in one click.',
    Icon: UploadCloud,
  },
  {
    to: '/history',
    title: 'View History',
    description: 'Browse your previously processed images.',
    Icon: History,
  },
  {
    to: '/pricing',
    title: 'Upgrade Plan',
    description: 'Compare Free, Pro, and Business tiers.',
    Icon: Crown,
  },
  {
    to: '/settings',
    title: 'Account Settings',
    description: 'Update your profile and preferences.',
    Icon: Settings2,
  },
];

export const DashboardPage: React.FC = () => {
  const { isConfigured, isDemoMode, user, profile } = useAuth();
  const [logs, setLogs] = useState<ProcessingLogItem[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) {
      setLogs(DEMO_HISTORY.slice(0, 6).map(toProcessingLog));
      setLogsError(null);
      setLogsLoading(false);
      return;
    }

    if (!user) return;
    let active = true;
    setLogsLoading(true);
    setLogsError(null);

    fetchRecentProcessingLogs(user.id, 10)
      .then((items) => {
        if (active) setLogs(items);
      })
      .catch((err) => {
        if (active) {
          setLogsError(err instanceof Error ? err.message : 'Unable to fetch usage history.');
        }
      })
      .finally(() => {
        if (active) setLogsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isDemoMode, user]);

  const displayName =
    profile?.fullName ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Creator';

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Welcome back, <span className="text-brand-gradient">{displayName}</span>
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Monitor your background removal credits, subscription status, and recent jobs.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/pricing">
            <SecondaryButton size="md" leftIcon={<Crown className="w-4 h-4 text-[#C044FF]" />}>
              Upgrade Plan
            </SecondaryButton>
          </Link>
          <Link to="/workspace">
            <GradientButton size="md" leftIcon={<Scissors className="w-4 h-4" />}>
              Remove Background
            </GradientButton>
          </Link>
        </div>
      </div>

      {isDemoMode && (
        <div className="rounded-2xl bg-[#121020] border border-[#C044FF]/50 p-5 flex items-start gap-3.5">
          <Settings2 className="w-5 h-5 text-[#C044FF] shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold text-white">Demo Mode Active</p>
            <p className="text-[#A1A1AA]">
              Authentication and usage statistics are simulated locally because{' '}
              <code className="text-[#00D9FF]">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-[#00D9FF]">VITE_SUPABASE_ANON_KEY</code> are not set in{' '}
              <code className="text-[#00D9FF]">.env</code>. Add them and run{' '}
              <code className="text-[#00D9FF]">docs/supabase/schema.sql</code> to load live data.
            </p>
          </div>
        </div>
      )}

      {isConfigured && (
        <div className="rounded-2xl bg-[#121020] border border-[#282238] p-5 flex items-start gap-3.5">
          <Sparkles className="w-5 h-5 text-[#00D9FF] shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold text-white">Connected to Supabase</p>
            <p className="text-[#A1A1AA]">
              Credits and processing history below are loaded from your live database.
            </p>
          </div>
        </div>
      )}

      {/* Statistics */}
      <DashboardStats profile={profile} />

      {/* Quick Actions */}
      <div>
        <h2 className="font-display text-lg font-semibold text-white mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {QUICK_ACTIONS.map(({ to, title, description, Icon }) => (
            <Link
              key={to}
              to={to}
              className="group rounded-2xl bg-[#121020] border border-[#282238] hover:border-[#7B2CFF]/70 p-5 transition-all duration-300 hover:-translate-y-0.5 flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0D0B18] border border-[#282238] flex items-center justify-center shrink-0 group-hover:border-[#00D9FF]/50 transition-colors">
                <Icon className="w-5 h-5 text-[#00D9FF]" />
              </div>
              <div className="min-w-0">
                <p className="font-medium text-white text-sm flex items-center gap-1.5">
                  {title}
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#A1A1AA] group-hover:text-[#00D9FF] transition-colors" />
                </p>
                <p className="mt-1 text-xs text-[#A1A1AA] leading-relaxed">{description}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Processing History */}
      <div className="rounded-2xl bg-[#121020] border border-[#282238] overflow-hidden shadow-card-dark">
        <div className="px-6 py-4 border-b border-[#282238] bg-[#0D0B18] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <History className="w-4 h-4 text-[#00D9FF]" />
            <h2 className="font-display text-base font-semibold text-white">
              Recent Processing History
            </h2>
          </div>
          <Link
            to="/workspace"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#00D9FF] hover:underline"
          >
            New Cutout <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="p-6">
          {logsLoading ? (
            <LoadingIndicator compact label="Loading processing history..." sublabel="" />
          ) : logsError ? (
            <p className="text-sm text-[#A1A1AA]">
              History unavailable ({logsError}). Ensure the{' '}
              <code className="text-[#00D9FF]">processing_logs</code> table is created in Supabase.
            </p>
          ) : logs.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-sm text-[#A1A1AA]">
                No recent processing records found yet. Processed metadata logs appear here without
                storing your actual images.
              </p>
              <Link to="/workspace" className="inline-block">
                <GradientButton size="sm">Process Your First Image</GradientButton>
              </Link>
            </div>
          ) : (
            <ProcessingLogTable items={logs} />
          )}
        </div>
      </div>
    </div>
  );
};
