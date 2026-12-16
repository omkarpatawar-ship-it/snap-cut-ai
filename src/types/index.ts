export type PlanTier = 'free' | 'pro' | 'business';

export type BillingInterval = 'monthly' | 'yearly';

export interface PricingPlan {
  id: PlanTier;
  name: string;
  tagline: string;
  monthlyPriceInr: number;
  yearlyPriceInr: number;
  monthlyPriceUsd: number;
  yearlyPriceUsd: number;
  dailyLimitLabel: string;
  monthlyCredits: number;
  highlighted?: boolean;
  badge?: string;
  ctaLabel: string;
  features: string[];
}

export interface UploadedImageMeta {
  file: File;
  previewUrl: string;
  name: string;
  sizeBytes: number;
  mimeType: string;
  width: number;
  height: number;
}

export interface ProcessedImageResult {
  processedUrl: string;
  remoteImageUrl?: string;
  originalImageUrl?: string | null;
  cloudinaryPublicId?: string;
  processingStatus?: string;
  blob?: Blob;
  mimeType: string;
  processingTimeMs?: number;
  remainingCredits?: number;
  width?: number;
  height?: number;
  requestId?: string;
}

export type ProcessingStatus =
  | 'idle'
  | 'validating'
  | 'ready'
  | 'processing'
  | 'success'
  | 'error';

export type ServiceErrorCode =
  | 'VALIDATION_ERROR'
  | 'BACKEND_NOT_CONFIGURED'
  | 'AUTH_REQUIRED'
  | 'INSUFFICIENT_CREDITS'
  | 'RATE_LIMITED'
  | 'NETWORK_ERROR'
  | 'PROCESSING_FAILED';

export interface AppServiceError {
  code: ServiceErrorCode;
  message: string;
  details?: string;
  retryable: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  avatarUrl: string | null;
  plan: PlanTier;
  creditsRemaining: number;
  totalProcessed: number;
  dailyProcessedCount: number;
  subscriptionStatus: 'active' | 'inactive' | 'past_due' | 'canceled';
  billingInterval: BillingInterval | null;
  createdAt: string;
}

export interface ProcessingLogItem {
  id: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  status: 'completed' | 'failed';
  processingTimeMs: number | null;
  creditsUsed: number;
  createdAt: string;
}

export type ToastVariant = 'info' | 'success' | 'warning' | 'error';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: ToastVariant;
}
