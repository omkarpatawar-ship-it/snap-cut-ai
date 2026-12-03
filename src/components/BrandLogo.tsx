import React from 'react';
import snapcutLogo from '@/assets/snapcut-logo.png';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps['size']>, string> = {
  sm: 'h-9 sm:h-10',
  md: 'h-12 sm:h-14',
  lg: 'h-16 sm:h-20',
};

/**
 * Displays the official SnapCut AI logo image preserving its exact original
 * design, proportions, and colors without modification.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'sm', className = '' }) => {
  return (
    <div
      className={`inline-flex items-center rounded-xl bg-[#05050B] border border-[#282238]/70 px-2 py-1 shadow-sm ${className}`}
    >
      <img
        src={snapcutLogo}
        alt="SnapCut AI — Remove Backgrounds. Keep What Matters."
        className={`${SIZE_CLASSES[size]} w-auto object-contain select-none`}
        draggable={false}
      />
    </div>
  );
};
