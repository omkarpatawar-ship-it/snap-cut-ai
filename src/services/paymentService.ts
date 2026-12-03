import { APP_CONFIG, isBillingConfigured } from '@/utils/config';
import type { BillingInterval, PlanTier } from '@/types';

export interface CheckoutInitResult {
  configured: boolean;
  orderId?: string;
  amount?: number;
  currency?: string;
  message: string;
}

/**
 * Prepares a subscription upgrade order via the n8n Razorpay workflow.
 * Does not fabricate transactions when Razorpay/n8n billing is not configured.
 */
export async function initiateSubscriptionCheckout(params: {
  planId: PlanTier;
  interval: BillingInterval;
  accessToken?: string | null;
}): Promise<CheckoutInitResult> {
  if (params.planId === 'free') {
    return {
      configured: true,
      message: 'Free tier does not require billing setup.',
    };
  }

  if (!isBillingConfigured()) {
    return {
      configured: false,
      message:
        'Razorpay payment integration is prepared for server-side verification via n8n, but VITE_N8N_BILLING_WEBHOOK_URL and VITE_RAZORPAY_KEY_ID are not yet configured.',
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (params.accessToken) {
    headers.Authorization = `Bearer ${params.accessToken}`;
  }

  const response = await fetch(APP_CONFIG.n8nBillingWebhookUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      action: 'create_order',
      planId: params.planId,
      interval: params.interval,
    }),
  });

  if (!response.ok) {
    throw new Error(`Billing endpoint returned status ${response.status}`);
  }

  const data = (await response.json()) as {
    orderId: string;
    amount: number;
    currency: string;
    message?: string;
  };

  return {
    configured: true,
    orderId: data.orderId,
    amount: data.amount,
    currency: data.currency,
    message: data.message ?? 'Order initialized.',
  };
}
