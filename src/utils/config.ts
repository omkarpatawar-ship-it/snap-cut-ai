const parseMaxFileSizeMb = (): number => {
  const raw = import.meta.env.VITE_MAX_FILE_SIZE_MB;
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 10;
};

export const APP_CONFIG = {
  appName: 'SnapCut AI',
  tagline: 'Remove Backgrounds. Keep What Matters.',
  supabaseUrl: (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '',
  supabaseAnonKey: (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '',
  n8nWebhookUrl: (import.meta.env.VITE_N8N_WEBHOOK_URL as string | undefined)?.trim() ?? '',
  n8nBillingWebhookUrl:
    (import.meta.env.VITE_N8N_BILLING_WEBHOOK_URL as string | undefined)?.trim() ?? '',
  razorpayKeyId: (import.meta.env.VITE_RAZORPAY_KEY_ID as string | undefined)?.trim() ?? '',
  maxFileSizeMb: parseMaxFileSizeMb(),
  maxFileSizeBytes: parseMaxFileSizeMb() * 1024 * 1024,
  allowedMimeTypes: ['image/png', 'image/jpeg', 'image/webp'] as const,
  allowedExtensions: ['.png', '.jpg', '.jpeg', '.webp'] as const,
} as const;

export const isSupabaseConfigured = (): boolean => {
  return (
    Boolean(APP_CONFIG.supabaseUrl) &&
    Boolean(APP_CONFIG.supabaseAnonKey) &&
    !APP_CONFIG.supabaseUrl.includes('your-project-id') &&
    !APP_CONFIG.supabaseAnonKey.includes('your-supabase-anon-key')
  );
};

export const isN8nWebhookConfigured = (): boolean => {
  return Boolean(APP_CONFIG.n8nWebhookUrl) && /^https?:\/\//i.test(APP_CONFIG.n8nWebhookUrl);
};

export const isBillingConfigured = (): boolean => {
  return (
    Boolean(APP_CONFIG.n8nBillingWebhookUrl) &&
    Boolean(APP_CONFIG.razorpayKeyId) &&
    /^https?:\/\//i.test(APP_CONFIG.n8nBillingWebhookUrl)
  );
};
