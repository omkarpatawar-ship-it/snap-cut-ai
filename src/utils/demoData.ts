import type { Session, User } from '@supabase/supabase-js';
import type { ProcessingLogItem, UserProfile } from '@/types';

/**
 * Demo mode data used ONLY when Supabase credentials are absent from .env.
 * Once VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are configured, real
 * Supabase auth and database records take over automatically.
 */

export const DEMO_STORAGE_KEY = 'snapcut.demo.session';

export const DEMO_ACCOUNT = {
  id: 'demo-user-snapcut-0001',
  email: 'demo@snapcut.ai',
  fullName: 'Alex Morgan',
} as const;

export const DEMO_PASSWORD_MIN_LENGTH = 6;

function isoNow(offsetMs = 0): string {
  return new Date(Date.now() - offsetMs).toISOString();
}

export function createDemoUser(): User {
  return {
    id: DEMO_ACCOUNT.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: DEMO_ACCOUNT.email,
    email_confirmed_at: isoNow(),
    confirmed_at: isoNow(),
    created_at: isoNow(),
    last_sign_in_at: isoNow(),
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: { full_name: DEMO_ACCOUNT.fullName },
  };
}

export function createDemoSession(): Session {
  const sevenDaysSeconds = 60 * 60 * 24 * 7;
  return {
    access_token: 'demo-access-token',
    refresh_token: 'demo-refresh-token',
    token_type: 'bearer',
    expires_in: sevenDaysSeconds,
    expires_at: Math.floor(Date.now() / 1000) + sevenDaysSeconds,
    user: createDemoUser(),
  };
}

export function createDemoProfile(overrides: Partial<UserProfile> = {}): UserProfile {
  return {
    id: DEMO_ACCOUNT.id,
    email: DEMO_ACCOUNT.email,
    fullName: DEMO_ACCOUNT.fullName,
    avatarUrl: null,
    plan: 'pro',
    creditsRemaining: 248,
    totalProcessed: 512,
    dailyProcessedCount: 12,
    subscriptionStatus: 'active',
    billingInterval: 'monthly',
    createdAt: isoNow(1000 * 60 * 60 * 24 * 96),
    ...overrides,
  };
}

/**
 * Builds an AI-generated sample thumbnail URL for demo showcase artwork.
 */
function sampleThumbnail(prompt: string): string {
  return `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt
  )}&image_size=square`;
}

export interface DemoHistoryItem extends ProcessingLogItem {
  thumbnail: string;
}

/**
 * Previously processed demo images. These are illustrative records only —
 * no real transparent PNG file exists for them, so downloads are disabled
 * on the History page.
 */
export const DEMO_HISTORY: DemoHistoryItem[] = [
  {
    id: 'demo-log-01',
    fileName: 'wireless-headphones-studio.png',
    mimeType: 'image/png',
    fileSizeBytes: 2_412_800,
    status: 'completed',
    processingTimeMs: 1180,
    creditsUsed: 1,
    createdAt: isoNow(1000 * 60 * 60 * 3),
    thumbnail: sampleThumbnail(
      'Product photo of matte black wireless over-ear headphones on a plain neutral grey studio backdrop, professional e-commerce lighting, centered composition'
    ),
  },
  {
    id: 'demo-log-02',
    fileName: 'white-sneaker-front.jpg',
    mimeType: 'image/jpeg',
    fileSizeBytes: 1_845_200,
    status: 'completed',
    processingTimeMs: 1420,
    creditsUsed: 1,
    createdAt: isoNow(1000 * 60 * 60 * 9),
    thumbnail: sampleThumbnail(
      'Product photo of a single white leather sneaker on a plain light beige studio background, professional e-commerce lighting, centered composition'
    ),
  },
  {
    id: 'demo-log-03',
    fileName: 'perfume-bottle-hero.webp',
    mimeType: 'image/webp',
    fileSizeBytes: 964_400,
    status: 'completed',
    processingTimeMs: 990,
    creditsUsed: 1,
    createdAt: isoNow(1000 * 60 * 60 * 26),
    thumbnail: sampleThumbnail(
      'Product photo of an elegant amber glass perfume bottle on a plain soft pink studio background, professional product photography, centered composition'
    ),
  },
  {
    id: 'demo-log-04',
    fileName: 'monstera-plant-listing.jpg',
    mimeType: 'image/jpeg',
    fileSizeBytes: 3_120_600,
    status: 'completed',
    processingTimeMs: 1670,
    creditsUsed: 1,
    createdAt: isoNow(1000 * 60 * 60 * 40),
    thumbnail: sampleThumbnail(
      'Product photo of a green monstera plant in a terracotta pot on a plain light grey studio background, professional product photography, centered composition'
    ),
  },
  {
    id: 'demo-log-05',
    fileName: 'leather-handbag-catalog.png',
    mimeType: 'image/png',
    fileSizeBytes: 2_780_100,
    status: 'completed',
    processingTimeMs: 1310,
    creditsUsed: 1,
    createdAt: isoNow(1000 * 60 * 60 * 63),
    thumbnail: sampleThumbnail(
      'Product photo of a tan leather handbag on a plain cream studio background, professional e-commerce product photography, centered composition'
    ),
  },
  {
    id: 'demo-log-06',
    fileName: 'smartwatch-banner-too-large.jpg',
    mimeType: 'image/jpeg',
    fileSizeBytes: 11_204_800,
    status: 'failed',
    processingTimeMs: null,
    creditsUsed: 0,
    createdAt: isoNow(1000 * 60 * 60 * 78),
    thumbnail: sampleThumbnail(
      'Product photo of a modern smartwatch with a black band on a plain dark grey studio background, professional product photography, centered composition'
    ),
  },
];

/** Strips demo-only presentation fields so the records match supabase row shapes. */
export function toProcessingLog(item: DemoHistoryItem): ProcessingLogItem {
  const { thumbnail: _thumbnail, ...log } = item;
  return log;
}
