import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Clock, Download, Info, Scissors, TriangleAlert } from 'lucide-react';
import { GradientButton, SecondaryButton } from '@/components/Buttons';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { useAuth } from '@/hooks/useAuth';
import { fetchRecentProcessingLogs } from '@/services/dashboardService';
import { DEMO_HISTORY, type DemoHistoryItem } from '@/utils/demoData';
import { formatFileSize, formatMimeLabel } from '@/utils/imageValidation';
import type { ProcessingLogItem } from '@/types';

function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const hours = Math.round(diffMs / (1000 * 60 * 60));
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

export const HistoryPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const [logs, setLogs] = useState<ProcessingLogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDemoMode) {
      setLogs([]);
      setLoading(false);
      return;
    }
    if (!user) return;

    let active = true;
    setLoading(true);
    setError(null);

    fetchRecentProcessingLogs(user.id, 50)
      .then((items) => {
        if (active) setLogs(items);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load history.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isDemoMode, user]);

  const completedCount = useMemo(
    () => (isDemoMode ? DEMO_HISTORY : logs).filter((item) => item.status === 'completed').length,
    [isDemoMode, logs]
  );

  const summary = [
    { label: 'Total Records', value: isDemoMode ? DEMO_HISTORY.length : logs.length },
    { label: 'Completed', value: completedCount },
    {
      label: 'Failed',
      value: (isDemoMode ? DEMO_HISTORY.length : logs.length) - completedCount,
    },
    {
      label: 'Credits Used',
      value: (isDemoMode ? DEMO_HISTORY : logs).reduce((sum, item) => sum + item.creditsUsed, 0),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Processing History
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            {isDemoMode
              ? 'Previously processed demo images shown for preview purposes.'
              : 'Your previously processed images and job metadata.'}
          </p>
        </div>
        <Link to="/workspace">
          <GradientButton size="md" leftIcon={<Scissors className="w-4 h-4" />}>
            New Cutout
          </GradientButton>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {summary.map(({ label, value }) => (
          <div
            key={label}
            className="rounded-2xl bg-[#121020] border border-[#282238] p-5 shadow-card-dark"
          >
            <p className="text-xs font-medium text-[#A1A1AA]">{label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-white">{value}</p>
          </div>
        ))}
      </div>

      {isDemoMode && (
        <div className="rounded-2xl bg-[#121020] border border-[#C044FF]/50 p-5 flex items-start gap-3.5">
          <Info className="w-5 h-5 text-[#C044FF] shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <p className="font-semibold text-white">Simulated demo records</p>
            <p className="text-[#A1A1AA]">
              These entries are sample data. No transparent PNG file exists for them, so the download
              action is disabled. Process an image in the{' '}
              <Link to="/workspace" className="text-[#00D9FF] hover:underline">
                Background Remover
              </Link>{' '}
              to generate a real, downloadable transparent PNG.
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl bg-[#121020] border border-[#282238] p-6">
          <LoadingIndicator compact label="Loading your history..." sublabel="" />
        </div>
      ) : error ? (
        <div className="rounded-2xl bg-[#121020] border border-rose-500/50 p-6 text-sm text-[#A1A1AA]">
          History unavailable ({error}). Ensure the{' '}
          <code className="text-[#00D9FF]">processing_logs</code> table exists in Supabase.
        </div>
      ) : !isDemoMode && logs.length === 0 ? (
        <div className="rounded-2xl bg-[#121020] border border-[#282238] p-10 text-center space-y-3">
          <p className="text-sm text-[#A1A1AA]">
            You have not processed any images yet. Your history will appear here.
          </p>
          <Link to="/workspace" className="inline-block">
            <GradientButton size="sm">Process Your First Image</GradientButton>
          </Link>
        </div>
      ) : isDemoMode ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {DEMO_HISTORY.map((item) => (
            <DemoHistoryCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl bg-[#121020] border border-[#282238] overflow-hidden shadow-card-dark">
          <div className="px-6 py-4 border-b border-[#282238] bg-[#0D0B18]">
            <h2 className="font-display text-base font-semibold text-white">All Records</h2>
          </div>
          <ul className="divide-y divide-[#282238]/60">
            {logs.map((item) => (
              <li key={item.id} className="px-6 py-4 flex flex-wrap items-center gap-3 text-sm">
                <span className="font-medium text-white truncate max-w-[240px]">
                  {item.fileName}
                </span>
                <span className="text-[#A1A1AA]">{formatMimeLabel(item.mimeType)}</span>
                <span className="text-[#A1A1AA]">{formatFileSize(item.fileSizeBytes)}</span>
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    item.status === 'completed'
                      ? 'bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/30'
                      : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {item.status}
                </span>
                <span className="ml-auto text-xs text-[#A1A1AA]">
                  {new Date(item.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const DemoHistoryCard: React.FC<{ item: DemoHistoryItem }> = ({ item }) => {
  const isCompleted = item.status === 'completed';

  return (
    <div className="rounded-2xl bg-[#121020] border border-[#282238] overflow-hidden shadow-card-dark flex flex-col">
      <div className="relative aspect-video bg-[#0D0B18] border-b border-[#282238] overflow-hidden">
        <img
          src={item.thumbnail}
          alt={`Demo sample image for ${item.fileName}`}
          loading="lazy"
          className="w-full h-full object-cover"
        />
        <span className="absolute top-3 left-3 px-2 py-0.5 rounded-md text-[10px] uppercase tracking-wider bg-[#05050B]/85 border border-[#282238] text-[#A1A1AA]">
          Demo
        </span>
        <span
          className={`absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
            isCompleted
              ? 'bg-[#00D9FF]/15 text-[#00D9FF] border-[#00D9FF]/40'
              : 'bg-rose-500/15 text-rose-400 border-rose-500/40'
          }`}
        >
          {isCompleted ? (
            <BadgeCheck className="w-3 h-3" />
          ) : (
            <TriangleAlert className="w-3 h-3" />
          )}
          {item.status}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col gap-3">
        <p className="text-sm font-medium text-white truncate" title={item.fileName}>
          {item.fileName}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1AA]">
          <span>{formatMimeLabel(item.mimeType)}</span>
          <span className="text-[#282238]">•</span>
          <span>{formatFileSize(item.fileSizeBytes)}</span>
          <span className="text-[#282238]">•</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="w-3 h-3" />
            {item.processingTimeMs ? `${(item.processingTimeMs / 1000).toFixed(2)}s` : 'n/a'}
          </span>
        </div>

        <p className="text-xs text-[#A1A1AA]">
          {formatRelativeTime(item.createdAt)} · {item.creditsUsed} credit
          {item.creditsUsed === 1 ? '' : 's'} used
        </p>

        <div className="mt-auto pt-2 flex items-center gap-2">
          <button
            type="button"
            disabled
            title="Demo record — no transparent PNG file is available to download."
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0D0B18] border border-[#282238] text-[#A1A1AA]/60 cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
          <Link to="/workspace">
            <SecondaryButton size="sm">Re-process</SecondaryButton>
          </Link>
        </div>
      </div>
    </div>
  );
};
