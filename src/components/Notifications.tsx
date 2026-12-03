import React from 'react';
import { AlertCircle, CheckCircle2, Info, X, AlertTriangle } from 'lucide-react';
import { useNotification } from '@/hooks/useNotification';
import type { ToastVariant } from '@/types';

const VARIANT_STYLES: Record<
  ToastVariant,
  { border: string; iconColor: string; Icon: React.FC<{ className?: string }> }
> = {
  info: {
    border: 'border-[#315CFF]/50',
    iconColor: 'text-[#00D9FF]',
    Icon: Info,
  },
  success: {
    border: 'border-[#00D9FF]/50',
    iconColor: 'text-[#00D9FF]',
    Icon: CheckCircle2,
  },
  warning: {
    border: 'border-[#C044FF]/60',
    iconColor: 'text-[#C044FF]',
    Icon: AlertTriangle,
  },
  error: {
    border: 'border-rose-500/60',
    iconColor: 'text-rose-400',
    Icon: AlertCircle,
  },
};

export const Notifications: React.FC = () => {
  const { toasts, dismiss } = useNotification();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100%-2rem)]"
    >
      {toasts.map((toast) => {
        const config = VARIANT_STYLES[toast.variant];
        const Icon = config.Icon;
        return (
          <div
            key={toast.id}
            className={`glass-panel rounded-xl p-4 shadow-card-dark border ${config.border} flex items-start gap-3 transition-all duration-200`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${config.iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white">{toast.title}</p>
              {toast.description && (
                <p className="mt-1 text-xs text-[#A1A1AA] leading-relaxed">{toast.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              className="text-[#A1A1AA] hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
