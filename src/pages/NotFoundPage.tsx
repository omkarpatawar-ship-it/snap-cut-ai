import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { GradientButton } from '@/components/Buttons';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center">
      <p className="font-display text-6xl font-extrabold text-brand-gradient">404</p>
      <h1 className="mt-3 font-display text-2xl font-bold text-white">Page Not Found</h1>
      <p className="mt-2 text-sm text-[#A1A1AA] max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="mt-6">
        <GradientButton size="md" leftIcon={<ArrowLeft className="w-4 h-4" />}>
          Back to Home
        </GradientButton>
      </Link>
    </div>
  );
};
