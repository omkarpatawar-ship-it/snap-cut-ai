import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  Clock,
  Download,
  Eraser,
  ImageOff,
  Info,
  Layers,
  Scissors,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { GradientButton, SecondaryButton } from '@/components/Buttons';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { useAuth } from '@/hooks/useAuth';
import { useCutoutHistory, type CutoutUrls } from '@/hooks/useCutoutHistory';
import { useNotification } from '@/hooks/useNotification';
import { fetchRecentProcessingLogs } from '@/services/dashboardService';
import { DEMO_HISTORY, type DemoHistoryItem } from '@/utils/demoData';
import type { StoredCutout } from '@/utils/cutoutStore';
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
  const { notify } = useNotification();
  const { cutouts, urls, loading: cutoutsLoading, removeCutout, clearHistory } = useCutoutHistory();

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

  const remoteRecords = useMemo(() => (isDemoMode ? DEMO_HISTORY : logs), [isDemoMode, logs]);

  const summary = useMemo(() => {
    const completedRemote = remoteRecords.filter((item) => item.status === 'completed').length;
    const failedRemote = remoteRecords.filter((item) => item.status === 'failed').length;
    return [
      { label: 'Removed Backgrounds', value: cutouts.length },
      { label: 'Completed', value: cutouts.length + completedRemote },
      { label: 'Failed', value: failedRemote },
      {
        label: 'Credits Used',
        value:
          cutouts.reduce((sum, item) => sum + item.creditsUsed, 0) +
          remoteRecords.reduce((sum, item) => sum + item.creditsUsed, 0),
      },
    ];
  }, [cutouts, remoteRecords]);

  const handleRemove = async (id: string) => {
    await removeCutout(id);
    notify({ title: 'Removed from history', variant: 'info' });
  };

  const handleClearAll = async () => {
    await clearHistory();
    notify({
      title: 'History cleared',
      description: 'All locally stored cut-outs were removed.',
      variant: 'info',
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            Background Removal History
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Every image you have removed a background from, saved on this device so it stays
            available after a refresh.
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

      {/* Your cut-outs */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-white inline-flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#00D9FF]" />
            Your Removed Backgrounds
          </h2>
          {cutouts.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#0D0B18] border border-[#282238] text-[#A1A1AA] hover:text-rose-300 hover:border-rose-500/40 transition-colors"
            >
              <Eraser className="w-3.5 h-3.5" />
              Clear All
            </button>
          )}
        </div>

        {cutoutsLoading ? (
          <div className="rounded-2xl bg-[#121020] border border-[#282238] p-6">
            <LoadingIndicator compact label="Loading saved cut-outs..." sublabel="" />
          </div>
        ) : cutouts.length === 0 ? (
          <div className="rounded-2xl bg-[#121020] border border-dashed border-[#282238] p-10 text-center space-y-3">
            <ImageOff className="w-8 h-8 text-[#282238] mx-auto" />
            <p className="text-sm text-[#A1A1AA]">
              No cut-outs yet. Images you process in the Background Remover are saved on this device
              and appear here.
            </p>
            <Link to="/workspace" className="inline-block">
              <GradientButton size="sm" leftIcon={<Scissors className="w-3.5 h-3.5" />}>
                Remove a Background
              </GradientButton>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {cutouts.map((cutout) => (
              <CutoutCard
                key={cutout.id}
                cutout={cutout}
                urls={urls[cutout.id]}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </section>

      {/* Account job records */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">Job Records</h2>

        {isDemoMode && (
          <div className="rounded-2xl bg-[#121020] border border-[#C044FF]/50 p-5 flex items-start gap-3.5">
            <Info className="w-5 h-5 text-[#C044FF] shrink-0 mt-0.5" />
            <div className="text-sm space-y-1">
              <p className="font-semibold text-white">Simulated sample records</p>
              <p className="text-[#A1A1AA]">
                These entries are sample data. No transparent PNG file exists for them, so their
                download action is disabled — use the cut-outs above for real, downloadable results.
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
          <div className="rounded-2xl bg-[#121020] border border-[#282238] p-10 text-center text-sm text-[#A1A1AA]">
            No job records yet. Your processed jobs will be listed here.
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
              <h3 className="font-display text-base font-semibold text-white">All Records</h3>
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
      </section>
    </div>
  );
};

const CutoutCard: React.FC<{
  cutout: StoredCutout;
  urls: CutoutUrls | undefined;
  onRemove: (id: string) => void;
}> = ({ cutout, urls, onRemove }) => {
  const [view, setView] = useState<'before' | 'after'>('after');

  const originalUrl = urls?.original ?? '';
  const processedUrl = urls?.processed ?? cutout.downloadUrl ?? '';
  const canDownload = Boolean(processedUrl);
  const activeUrl = view === 'before' ? originalUrl : processedUrl;

  const handleDownload = () => {
    if (!processedUrl) return;
    // Force a file download when the result lives on Cloudinary.
    let href = processedUrl;
    if (!href.startsWith('blob:') && href.includes('/image/upload/')) {
      href = href.replace('/image/upload/', '/image/upload/fl_attachment/');
    }
    const baseName = cutout.fileName.replace(/\.[^.]+$/, '');
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.download = `${baseName}-snapcut-transparent.png`;
    anchor.rel = 'noopener';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <div className="rounded-2xl bg-[#121020] border border-[#282238] overflow-hidden shadow-card-dark flex flex-col">
      <div className="relative aspect-video bg-checkerboard border-b border-[#282238]">
        {activeUrl ? (
          <img
            src={activeUrl}
            alt={
              view === 'before'
                ? `Original upload ${cutout.fileName}`
                : `Background removed from ${cutout.fileName}`
            }
            className={`w-full h-full ${view === 'before' ? 'object-cover' : 'object-contain'}`}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <ImageOff className="w-7 h-7 text-[#282238]" />
          </div>
        )}

        <div className="absolute top-3 left-3 inline-flex rounded-lg bg-[#05050B]/85 border border-[#282238] p-0.5 backdrop-blur">
          <button
            type="button"
            onClick={() => setView('before')}
            disabled={!originalUrl}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors disabled:opacity-40 ${
              view === 'before' ? 'bg-[#282238] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            Before
          </button>
          <button
            type="button"
            onClick={() => setView('after')}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors ${
              view === 'after' ? 'bg-[#282238] text-white' : 'text-[#A1A1AA] hover:text-white'
            }`}
          >
            After
          </button>
        </div>

        {view === 'after' && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#00D9FF]/15 text-[#00D9FF] border border-[#00D9FF]/40 backdrop-blur">
            <BadgeCheck className="w-3 h-3" />
            Transparent
          </span>
        )}
      </div>

      <div className="p-5 flex-1 flex flex-col gap-3">
        <p className="text-sm font-medium text-white truncate" title={cutout.fileName}>
          {cutout.fileName}
        </p>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A1A1AA]">
          <span>{formatMimeLabel(cutout.mimeType)}</span>
          <span className="text-[#282238]">•</span>
          <span>{formatFileSize(cutout.fileSizeBytes)}</span>
          {cutout.processingTimeMs !== null && (
            <>
              <span className="text-[#282238]">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {(cutout.processingTimeMs / 1000).toFixed(2)}s
              </span>
            </>
          )}
        </div>

        <p className="text-xs text-[#A1A1AA]">
          {formatRelativeTime(cutout.createdAt)} · {cutout.creditsUsed} credit
          {cutout.creditsUsed === 1 ? '' : 's'} used
        </p>

        <div className="mt-auto pt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownload}
            disabled={!canDownload}
            title={
              canDownload
                ? 'Download the transparent PNG'
                : 'No downloadable copy of this cut-out is available.'
            }
            className={`inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
              canDownload
                ? 'bg-[#0D0B18] border-[#282238] text-white hover:border-[#00D9FF]/60 hover:text-[#00D9FF]'
                : 'bg-[#0D0B18] border-[#282238] text-[#A1A1AA]/60 cursor-not-allowed'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={() => onRemove(cutout.id)}
            title="Remove from history"
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0D0B18] border border-[#282238] text-[#A1A1AA] hover:text-rose-300 hover:border-rose-500/40 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      </div>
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
