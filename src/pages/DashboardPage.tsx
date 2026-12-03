import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Crown, History, Scissors, Settings2 } from 'lucide-react';
import { DashboardStats } from '@/components/DashboardStats';
import { GradientButton, SecondaryButton } from '@/components/Buttons';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { useAuth } from '@/hooks/useAuth';
import { fetchRecentProcessingLogs } from '@/services/dashboardService';
import { formatFileSize, formatMimeLabel } from '@/utils/imageValidation';
import type { ProcessingLogItem } from '@/types';

export const DashboardPage: React.FC = () => {
  const { isConfigured, user, profile } = useAuth();
  const [logs, setLogs] = useState<ProcessingLogItem[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsError, setLogsError] = useState<string | null>(null);

  useEffect(() => {
    if (!isConfigured || !user) return;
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
  }, [isConfigured, user]);

  const displayName =
    profile?.fullName ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Creator';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-8">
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

      {!isConfigured && (
        <div className="rounded-2xl bg-[#121020] border border-[#C044FF]/50 p-5 flex items-start gap-3.5">
          <Settings2 className="w-5 h-5 text-[#C044FF] shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold text-white">Supabase Not Configured</p>
            <p className="text-[#A1A1AA]">
              Configure <code className="text-[#00D9FF]">VITE_SUPABASE_URL</code> and{' '}
              <code className="text-[#00D9FF]">VITE_SUPABASE_ANON_KEY</code> in your{' '}
              <code className="text-[#00D9FF]">.env</code> file and execute{' '}
              <code className="text-[#00D9FF]">docs/supabase/schema.sql</code> to load live user
              credits and processing logs.
            </p>
          </div>
        </div>
      )}

      {/* Stats */}
      <DashboardStats profile={profile} />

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
            <LoadingIndicator
              compact
              label="Loading processing history..."
              sublabel=""
            />
          ) : logsError ? (
            <p className="text-sm text-[#A1A1AA]">
              History unavailable ({logsError}). Ensure the <code className="text-[#00D9FF]">processing_logs</code> table is created in Supabase.
            </p>
          ) : logs.length === 0 ? (
            <div className="text-center py-10 space-y-3">
              <p className="text-sm text-[#A1A1AA]">
                No recent processing records found yet. Processed metadata logs appear here without storing your actual images.
              </p>
              <Link to="/workspace" className="inline-block">
                <GradientButton size="sm">Process Your First Image</GradientButton>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#282238] text-xs text-[#A1A1AA]">
                    <th className="pb-3 font-medium">File</th>
                    <th className="pb-3 font-medium">Format</th>
                    <th className="pb-3 font-medium">Size</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Time</th>
                    <th className="pb-3 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#282238]/60">
                  {logs.map((item) => (
                    <tr key={item.id} className="text-[#A1A1AA]">
                      <td className="py-3.5 pr-4 font-medium text-white truncate max-w-[200px]">
                        {item.fileName}
                      </td>
                      <td className="py-3.5 pr-4">{formatMimeLabel(item.mimeType)}</td>
                      <td className="py-3.5 pr-4">{formatFileSize(item.fileSizeBytes)}</td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            item.status === 'completed'
                              ? 'bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30'
                              : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4">
                        {item.processingTimeMs ? `${(item.processingTimeMs / 1000).toFixed(2)}s` : '—'}
                      </td>
                      <td className="py-3.5 text-right text-xs">
                        {new Date(item.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
