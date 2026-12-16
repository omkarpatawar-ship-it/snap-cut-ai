import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, RefreshCw, Settings2, ShieldCheck, Sparkles } from 'lucide-react';
import { BeforeAfterComparison } from '@/components/BeforeAfterComparison';
import { GradientButton, SecondaryButton } from '@/components/Buttons';
import { ImagePreview } from '@/components/ImagePreview';
import { ImageUploader } from '@/components/ImageUploader';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { useAuth } from '@/hooks/useAuth';
import { useBackgroundRemoval } from '@/hooks/useBackgroundRemoval';
import { usePreferences } from '@/hooks/usePreferences';
import { isN8nWebhookConfigured } from '@/utils/config';

export const WorkspacePage: React.FC = () => {
  const location = useLocation();
  const { user, profile } = useAuth();
  const { preferences } = usePreferences();
  const {
    status,
    uploadedImage,
    result,
    error,
    selectFile,
    processImage,
    downloadPng,
    reset,
  } = useBackgroundRemoval();

  const n8nReady = isN8nWebhookConfigured();
  const autoDownloadedRef = useRef(false);

  // Accept file dropped from LandingPage hero uploader
  useEffect(() => {
    const state = location.state as { initialFile?: File } | null;
    if (state?.initialFile) {
      void selectFile(state.initialFile);
      window.history.replaceState({}, document.title);
    }
  }, [location.state, selectFile]);

  // Honor the "auto download" preference once a fresh result is ready.
  useEffect(() => {
    if (status !== 'success') {
      autoDownloadedRef.current = false;
      return;
    }
    if (preferences.autoDownload && !autoDownloadedRef.current) {
      autoDownloadedRef.current = true;
      downloadPng();
    }
  }, [status, preferences.autoDownload, downloadPng]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121020] border border-[#282238] text-xs font-medium text-[#00D9FF] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SnapCut AI Workspace</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">
            AI Background Remover
          </h1>
          <p className="mt-1 text-sm text-[#A1A1AA]">
            Upload an image, remove its background in one click, compare before & after, and
            download a transparent PNG.
          </p>
        </div>

        {user && profile && (
          <div className="flex items-center gap-3 rounded-xl bg-[#121020] border border-[#282238] px-4 py-2.5 text-xs">
            <div>
              <span className="text-[#A1A1AA]">Credits:</span>{' '}
              <span className="font-semibold text-[#00D9FF]">{profile.creditsRemaining}</span>
            </div>
            <span className="text-[#282238]">|</span>
            <Link to="/dashboard" className="text-white hover:text-[#00D9FF] transition-colors">
              Dashboard
            </Link>
          </div>
        )}
      </div>

      {/* Honest Backend Configuration Banner if n8n webhook is unset */}
      {!n8nReady && (
        <div className="mb-6 rounded-2xl bg-[#121020] border border-[#C044FF]/50 p-4 sm:p-5 flex items-start gap-3.5">
          <Settings2 className="w-5 h-5 text-[#C044FF] shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm space-y-1.5">
            <p className="font-semibold text-white">
              n8n Webhook Not Yet Configured (
              <code className="text-[#00D9FF]">VITE_N8N_WEBHOOK_URL</code>)
            </p>
            <p className="text-[#A1A1AA] leading-relaxed">
              You can upload, validate, and preview images right now. To run real AI background
              removal, configure <code className="text-[#00D9FF]">VITE_N8N_WEBHOOK_URL</code> in
              your <code className="text-[#00D9FF]">.env</code> file using the workflow blueprint
              in <code className="text-[#00D9FF]">docs/n8n/image-processing-workflow.json</code>.
            </p>
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="space-y-6">
        {!uploadedImage && status !== 'processing' && (
          <ImageUploader onFileSelected={selectFile} />
        )}

        {uploadedImage && (status === 'ready' || status === 'error') && (
          <ImagePreview
            image={uploadedImage}
            onRemoveBackground={processImage}
            onReset={reset}
            isProcessing={false}
          />
        )}

        {status === 'processing' && (
          <div className="rounded-2xl bg-[#121020] border border-[#282238] shadow-card-dark">
            <LoadingIndicator />
          </div>
        )}

        {status === 'success' && uploadedImage && result && (
          <BeforeAfterComparison
            original={uploadedImage}
            processed={result}
            onDownload={downloadPng}
            onReset={reset}
            showCheckerboard={preferences.checkerboardPreview}
          />
        )}

        {/* Error Display with Retry */}
        {status === 'error' && error && (
          <div className="rounded-2xl bg-[#121020] border border-rose-500/50 p-6 shadow-card-dark">
            <div className="flex items-start gap-3.5">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <h3 className="font-display text-base font-semibold text-white">
                  {error.code === 'BACKEND_NOT_CONFIGURED'
                    ? 'Backend Webhook Configuration Required'
                    : 'Unable to Process Image'}
                </h3>
                <p className="mt-1 text-sm text-[#A1A1AA]">{error.message}</p>
                {error.details && (
                  <p className="mt-2 text-xs text-[#A1A1AA]/90 bg-[#0D0B18] border border-[#282238] rounded-lg p-3 font-mono">
                    {error.details}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {uploadedImage && error.retryable && (
                    <GradientButton
                      type="button"
                      size="sm"
                      onClick={processImage}
                      leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                    >
                      Retry Processing
                    </GradientButton>
                  )}
                  <SecondaryButton type="button" size="sm" onClick={reset}>
                    Upload Different Image
                  </SecondaryButton>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Note */}
        <div className="flex items-center justify-center gap-2 text-xs text-[#A1A1AA] pt-2">
          <ShieldCheck className="w-4 h-4 text-[#00D9FF]" />
          <span>
            Files are validated client & server-side and are never permanently stored on SnapCut AI.
          </span>
        </div>
      </div>
    </div>
  );
};
