import { useCallback, useEffect, useRef, useState } from 'react';
import { removeBackgroundViaN8n } from '@/services/backgroundRemovalService';
import { loadImageMetadata, validateImageFile } from '@/utils/imageValidation';
import { useAuth } from './useAuth';
import { useNotification } from './useNotification';
import type {
  AppServiceError,
  ProcessedImageResult,
  ProcessingStatus,
  UploadedImageMeta,
} from '@/types';

export function useBackgroundRemoval() {
  const { session, refreshProfile } = useAuth();
  const { notify } = useNotification();

  const [status, setStatus] = useState<ProcessingStatus>('idle');
  const [uploadedImage, setUploadedImage] = useState<UploadedImageMeta | null>(null);
  const [result, setResult] = useState<ProcessedImageResult | null>(null);
  const [error, setError] = useState<AppServiceError | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const uploadedUrlRef = useRef<string | null>(null);
  const processedUrlRef = useRef<string | null>(null);

  const cleanupUrls = useCallback((onlyProcessed = false) => {
    if (!onlyProcessed && uploadedUrlRef.current) {
      URL.revokeObjectURL(uploadedUrlRef.current);
      uploadedUrlRef.current = null;
    }
    if (processedUrlRef.current) {
      URL.revokeObjectURL(processedUrlRef.current);
      processedUrlRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      cleanupUrls(false);
    };
  }, [cleanupUrls]);

  const selectFile = useCallback(
    async (file: File) => {
      abortControllerRef.current?.abort();
      cleanupUrls(false);
      setResult(null);
      setError(null);
      setStatus('validating');

      const validation = await validateImageFile(file);
      if (!validation.valid) {
        const validationError: AppServiceError = {
          code: 'VALIDATION_ERROR',
          message: validation.error ?? 'Invalid image file.',
          retryable: false,
        };
        setUploadedImage(null);
        setError(validationError);
        setStatus('error');
        notify({
          title: 'Invalid image',
          description: validationError.message,
          variant: 'error',
        });
        return false;
      }

      try {
        const meta = await loadImageMetadata(file);
        uploadedUrlRef.current = meta.previewUrl;
        setUploadedImage(meta);
        setStatus('ready');
        return true;
      } catch (err) {
        const decodeError: AppServiceError = {
          code: 'VALIDATION_ERROR',
          message: err instanceof Error ? err.message : 'Unable to preview image.',
          retryable: false,
        };
        setUploadedImage(null);
        setError(decodeError);
        setStatus('error');
        return false;
      }
    },
    [cleanupUrls, notify]
  );

  const processImage = useCallback(async () => {
    if (!uploadedImage) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    cleanupUrls(true);
    setResult(null);
    setError(null);
    setStatus('processing');

    try {
      const processed = await removeBackgroundViaN8n(uploadedImage.file, {
        accessToken: session?.access_token ?? null,
        signal: controller.signal,
      });

      processedUrlRef.current = processed.processedUrl;
      setResult(processed);
      setStatus('success');

      notify({
        title: 'Background removed',
        description: processed.processingTimeMs
          ? `Ready in ${(processed.processingTimeMs / 1000).toFixed(2)}s`
          : 'Your transparent PNG is ready to download.',
        variant: 'success',
      });

      if (session) {
        void refreshProfile();
      }
    } catch (err) {
      const serviceError = err as AppServiceError;
      setError({
        code: serviceError.code ?? 'PROCESSING_FAILED',
        message: serviceError.message ?? 'Background removal failed.',
        details: serviceError.details,
        retryable: serviceError.retryable ?? true,
      });
      setStatus('error');
      notify({
        title:
          serviceError.code === 'BACKEND_NOT_CONFIGURED'
            ? 'Backend configuration needed'
            : 'Processing error',
        description: serviceError.message,
        variant: serviceError.code === 'BACKEND_NOT_CONFIGURED' ? 'warning' : 'error',
      });
    }
  }, [cleanupUrls, notify, refreshProfile, session, uploadedImage]);

  const downloadPng = useCallback(() => {
    if (!result || !uploadedImage) return;
    const baseName = uploadedImage.name.replace(/\.[^.]+$/, '');
    const anchor = document.createElement('a');
    anchor.href = result.processedUrl;
    anchor.download = `${baseName}-snapcut-transparent.png`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }, [result, uploadedImage]);

  const reset = useCallback(() => {
    abortControllerRef.current?.abort();
    cleanupUrls(false);
    setUploadedImage(null);
    setResult(null);
    setError(null);
    setStatus('idle');
  }, [cleanupUrls]);

  return {
    status,
    uploadedImage,
    result,
    error,
    selectFile,
    processImage,
    downloadPng,
    reset,
  };
}
