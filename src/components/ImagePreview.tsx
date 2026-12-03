import React from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import type { UploadedImageMeta } from '@/types';
import { formatFileSize, formatMimeLabel } from '@/utils/imageValidation';
import { GradientButton, SecondaryButton } from './Buttons';

interface ImagePreviewProps {
  image: UploadedImageMeta;
  onRemoveBackground: () => void;
  onReset: () => void;
  isProcessing: boolean;
}

export const ImagePreview: React.FC<ImagePreviewProps> = ({
  image,
  onRemoveBackground,
  onReset,
  isProcessing,
}) => {
  return (
    <div className="rounded-2xl bg-[#121020] border border-[#282238] overflow-hidden shadow-card-dark">
      <div className="px-5 py-4 border-b border-[#282238] flex flex-wrap items-center justify-between gap-3 bg-[#0D0B18]">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white truncate max-w-xs sm:max-w-md">
            {image.name}
          </p>
          <p className="text-xs text-[#A1A1AA] mt-0.5">
            {formatMimeLabel(image.mimeType)} · {image.width} × {image.height}px ·{' '}
            {formatFileSize(image.sizeBytes)}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <SecondaryButton
            type="button"
            size="sm"
            onClick={onReset}
            disabled={isProcessing}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Change Image
          </SecondaryButton>
          <GradientButton
            type="button"
            size="sm"
            onClick={onRemoveBackground}
            isLoading={isProcessing}
            leftIcon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Remove Background
          </GradientButton>
        </div>
      </div>

      <div className="p-4 sm:p-6 flex items-center justify-center bg-[#05050B]/60 min-h-[320px] max-h-[520px]">
        <img
          src={image.previewUrl}
          alt={`Preview of ${image.name}`}
          className="max-h-[460px] w-auto object-contain rounded-xl border border-[#282238]"
        />
      </div>
    </div>
  );
};
