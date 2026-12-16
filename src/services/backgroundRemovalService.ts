import { APP_CONFIG, isN8nWebhookConfigured } from '@/utils/config';
import { validateImageFile } from '@/utils/imageValidation';
import type { AppServiceError, ProcessedImageResult } from '@/types';

interface N8nJsonResponse {
  success?: boolean;
  message?: string;
  error?: string;
  code?: string;
  // Standard snake_case fields returned by the SnapCut AI n8n workflow
  original_image_url?: string | null;
  processed_image_url?: string | null;
  processed_image_base64?: string;
  cloudinary_public_id?: string | null;
  processing_status?: string;
  // CamelCase fallbacks
  processedImageBase64?: string;
  processedImageUrl?: string;
  mimeType?: string;
  processingTimeMs?: number;
  remainingCredits?: number;
  requestId?: string;
}

function createServiceError(
  code: AppServiceError['code'],
  message: string,
  retryable: boolean,
  details?: string
): AppServiceError {
  return { code, message, retryable, details };
}

function base64ToBlob(base64: string, mimeType: string): Blob {
  const cleanBase64 = base64.includes(',') ? base64.split(',')[1] : base64;
  const byteChars = atob(cleanBase64);
  const byteNumbers = new Array<number>(byteChars.length);
  for (let i = 0; i < byteChars.length; i += 1) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  return new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
}

function mapHttpError(status: number, serverMessage?: string): AppServiceError {
  if (status === 400 || status === 415) {
    return createServiceError(
      'VALIDATION_ERROR',
      serverMessage || 'Invalid or unsupported image file.',
      false
    );
  }
  if (status === 401) {
    return createServiceError(
      'AUTH_REQUIRED',
      serverMessage || 'Authentication is required to process images.',
      false
    );
  }
  if (status === 402 || status === 403) {
    return createServiceError(
      'INSUFFICIENT_CREDITS',
      serverMessage || 'You have no remaining credits or your plan limit was reached.',
      false
    );
  }
  if (status === 413) {
    return createServiceError(
      'VALIDATION_ERROR',
      serverMessage || `Image exceeds maximum allowed size (${APP_CONFIG.maxFileSizeMb} MB).`,
      false
    );
  }
  if (status === 429) {
    return createServiceError(
      'RATE_LIMITED',
      serverMessage || 'Too many requests in a short window. Please wait a few seconds and retry.',
      true
    );
  }
  return createServiceError(
    'PROCESSING_FAILED',
    serverMessage || `Background removal service returned status ${status}.`,
    true
  );
}

/**
 * Sends a validated image to the configured n8n webhook for real AI background removal.
 * Never fabricates or mocks results when backend credentials are absent.
 */
export async function removeBackgroundViaN8n(
  file: File,
  options?: {
    accessToken?: string | null;
    signal?: AbortSignal;
  }
): Promise<ProcessedImageResult> {
  const validation = await validateImageFile(file);
  if (!validation.valid) {
    throw createServiceError(
      'VALIDATION_ERROR',
      validation.error ?? 'Invalid image file.',
      false
    );
  }

  if (!isN8nWebhookConfigured()) {
    throw createServiceError(
      'BACKEND_NOT_CONFIGURED',
      'n8n background removal webhook is not configured.',
      false,
      'Set VITE_N8N_WEBHOOK_URL in your .env file and import the n8n workflow from docs/n8n/image-processing-workflow.json.'
    );
  }

  const startMs = performance.now();
  const formData = new FormData();
  formData.append('image', file, file.name);
  formData.append('filename', file.name);
  formData.append('mimeType', file.type);
  formData.append('sizeBytes', String(file.size));
  formData.append('outputFormat', 'png');

  const headers: Record<string, string> = {};
  if (options?.accessToken) {
    headers.Authorization = `Bearer ${options.accessToken}`;
  }

  let response: Response;
  try {
    response = await fetch(APP_CONFIG.n8nWebhookUrl, {
      method: 'POST',
      headers,
      body: formData,
      signal: options?.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw createServiceError('NETWORK_ERROR', 'Processing request was canceled.', true);
    }
    throw createServiceError(
      'NETWORK_ERROR',
      'Unable to reach the n8n processing webhook. Check your connection, HTTPS endpoint, and CORS settings.',
      true,
      err instanceof Error ? err.message : undefined
    );
  }

  const contentType = response.headers.get('content-type') ?? '';

  if (!response.ok) {
    let serverMessage: string | undefined;
    if (contentType.includes('application/json')) {
      try {
        const errBody = (await response.json()) as N8nJsonResponse;
        serverMessage = errBody.message || errBody.error;
      } catch {
        // Ignore invalid JSON error payload
      }
    }
    throw mapHttpError(response.status, serverMessage);
  }

  // Case 1: n8n Respond to Webhook returns raw binary PNG/image
  if (contentType.startsWith('image/') || contentType.includes('application/octet-stream')) {
    const blob = await response.blob();
    if (!blob || blob.size === 0) {
      throw createServiceError(
        'PROCESSING_FAILED',
        'Received an empty image response from the AI processor.',
        true
      );
    }
    const pngBlob = blob.type === 'image/png' ? blob : new Blob([blob], { type: 'image/png' });
    const processedUrl = URL.createObjectURL(pngBlob);
    const remainingHeader = response.headers.get('x-credits-remaining');
    const requestId = response.headers.get('x-request-id') ?? undefined;

    return {
      processedUrl,
      blob: pngBlob,
      mimeType: 'image/png',
      processingTimeMs: Math.round(performance.now() - startMs),
      remainingCredits: remainingHeader ? Number(remainingHeader) : undefined,
      requestId,
    };
  }

  // Case 2: n8n Respond to Webhook returns JSON with Cloudinary URL or base64
  if (contentType.includes('application/json')) {
    const payload = (await response.json()) as N8nJsonResponse;
    if (payload.success === false || payload.error) {
      throw createServiceError(
        'PROCESSING_FAILED',
        payload.message || payload.error || 'Background removal failed on the backend.',
        true
      );
    }

    const base64Payload = payload.processed_image_base64 || payload.processedImageBase64;
    const remoteImageUrl = payload.processed_image_url || payload.processedImageUrl || undefined;
    const outputMime = payload.mimeType || 'image/png';

    let blob: Blob | undefined;
    let processedUrl: string;

    if (base64Payload) {
      blob = base64ToBlob(base64Payload, outputMime);
      processedUrl = URL.createObjectURL(blob);
    } else if (remoteImageUrl) {
      try {
        const imgResponse = await fetch(remoteImageUrl, {
          signal: options?.signal,
        });
        if (!imgResponse.ok) {
          throw new Error(`Image fetch returned ${imgResponse.status}`);
        }
        blob = await imgResponse.blob();
        processedUrl = URL.createObjectURL(blob);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw createServiceError('NETWORK_ERROR', 'Processing request was canceled.', true);
        }
        // Fallback directly to Cloudinary CDN URL if blob fetch is blocked
        processedUrl = remoteImageUrl;
      }
    } else {
      throw createServiceError(
        'PROCESSING_FAILED',
        'n8n response did not include processed_image_url or image binary data.',
        true
      );
    }

    return {
      processedUrl,
      remoteImageUrl,
      originalImageUrl: payload.original_image_url,
      cloudinaryPublicId: payload.cloudinary_public_id ?? undefined,
      processingStatus: payload.processing_status,
      blob,
      mimeType: blob?.type || outputMime,
      processingTimeMs: payload.processingTimeMs ?? Math.round(performance.now() - startMs),
      remainingCredits: payload.remainingCredits,
      requestId: payload.requestId,
    };
  }

  throw createServiceError(
    'PROCESSING_FAILED',
    `Unexpected response content-type from n8n: "${contentType || 'none'}".`,
    true
  );
}
