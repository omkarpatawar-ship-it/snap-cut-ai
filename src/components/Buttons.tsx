import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_STYLES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-7 py-3.5 text-base rounded-xl',
};

export const GradientButton: React.FC<ButtonProps> = ({
  children,
  isLoading = false,
  leftIcon,
  rightIcon,
  size = 'md',
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled || isLoading}
      className={`group relative inline-flex items-center justify-center gap-2 font-semibold text-white bg-brand-gradient shadow-neon-sm hover:shadow-neon-md hover:brightness-110 active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#00D9FF]/60 focus:ring-offset-2 focus:ring-offset-[#05050B] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100 ${SIZE_STYLES[size]} ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};

export const SecondaryButton: React.FC<ButtonProps> = ({
  children,
  isLoading = false,
  leftIcon,
  rightIcon,
  size = 'md',
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium text-white bg-[#121020] border border-[#282238] hover:border-[#7B2CFF]/70 hover:bg-[#19162b] active:scale-[0.99] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7B2CFF]/50 focus:ring-offset-2 focus:ring-offset-[#05050B] disabled:opacity-50 disabled:cursor-not-allowed ${SIZE_STYLES[size]} ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};

export const GhostButton: React.FC<ButtonProps> = ({
  children,
  isLoading = false,
  leftIcon,
  rightIcon,
  size = 'md',
  className = '',
  disabled,
  ...props
}) => {
  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 font-medium text-[#A1A1AA] hover:text-white hover:bg-[#121020] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#7B2CFF]/40 disabled:opacity-50 disabled:cursor-not-allowed ${SIZE_STYLES[size]} ${className}`}
      {...props}
    >
      {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : leftIcon}
      <span>{children}</span>
      {!isLoading && rightIcon}
    </button>
  );
};
