import React from 'react';
import { Sparkles } from 'lucide-react';

interface LoadingIndicatorProps {
  label?: string;
  sublabel?: string;
  compact?: boolean;
}

export const LoadingIndicator: React.FC<LoadingIndicatorProps> = ({
  label = 'AI is removing background...',
  sublabel = 'Detecting subject edges and generating transparent PNG',
  compact = false,
}) => {
  if (compact) {
    return (
      <div className="inline-flex items-center gap-2.5 text-sm text-[#A1A1AA]">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00D9FF] opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-gradient" />
        </span>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
      <div className="relative flex items-center justify-center w-20 h-20 mb-5">
        <div className="absolute inset-0 rounded-full bg-brand-gradient opacity-25 blur-xl animate-pulse" />
        <div className="absolute inset-0 rounded-full border-2 border-[#282238]" />
        <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#C044FF] border-r-[#00D9FF] animate-spin" />
        <div className="relative flex items-center justify-center w-12 h-12 rounded-2xl bg-[#121020] border border-[#282238]">
          <Sparkles className="w-6 h-6 text-[#00D9FF] animate-pulse" />
        </div>
      </div>
      <p className="font-display text-lg font-semibold text-white">{label}</p>
      <p className="mt-1.5 text-sm text-[#A1A1AA] max-w-sm">{sublabel}</p>
      <div className="mt-5 w-56 h-1.5 rounded-full bg-[#121020] overflow-hidden border border-[#282238]">
        <div className="h-full w-1/2 rounded-full bg-brand-gradient animate-shimmer bg-[length:200%_100%]" />
      </div>
    </div>
  );
};
