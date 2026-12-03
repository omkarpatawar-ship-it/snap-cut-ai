import { getSupabaseClient } from './supabaseClient';
import type { ProcessingLogItem, UserProfile } from '@/types';

interface SupabaseProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  plan: 'free' | 'pro' | 'business';
  credits_remaining: number;
  total_processed: number;
  daily_processed_count: number;
  subscription_status: 'active' | 'inactive' | 'past_due' | 'canceled';
  billing_interval: 'monthly' | 'yearly' | null;
  created_at: string;
}

interface SupabaseLogRow {
  id: string;
  file_name: string;
  mime_type: string;
  file_size_bytes: number;
  status: 'completed' | 'failed';
  processing_time_ms: number | null;
  credits_used: number;
  created_at: string;
}

export function mapProfileRow(row: SupabaseProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url,
    plan: row.plan,
    creditsRemaining: row.credits_remaining,
    totalProcessed: row.total_processed,
    dailyProcessedCount: row.daily_processed_count,
    subscriptionStatus: row.subscription_status,
    billingInterval: row.billing_interval,
    createdAt: row.created_at,
  };
}

export async function fetchUserProfile(userId: string): Promise<UserProfile | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select(
      'id, email, full_name, avatar_url, plan, credits_remaining, total_processed, daily_processed_count, subscription_status, billing_interval, created_at'
    )
    .eq('id', userId)
    .maybeSingle<SupabaseProfileRow>();

  if (error) {
    throw new Error(error.message);
  }

  return data ? mapProfileRow(data) : null;
}

export async function fetchRecentProcessingLogs(
  userId: string,
  limit = 10
): Promise<ProcessingLogItem[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('processing_logs')
    .select(
      'id, file_name, mime_type, file_size_bytes, status, processing_time_ms, credits_used, created_at'
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
    .returns<SupabaseLogRow[]>();

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []).map((item) => ({
    id: item.id,
    fileName: item.file_name,
    mimeType: item.mime_type,
    fileSizeBytes: item.file_size_bytes,
    status: item.status,
    processingTimeMs: item.processing_time_ms,
    creditsUsed: item.credits_used,
    createdAt: item.created_at,
  }));
}
