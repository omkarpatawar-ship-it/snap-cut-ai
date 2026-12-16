import React, { useState } from 'react';
import { Columns2, Download, MoveHorizontal, RotateCcw, Sparkles } from 'lucide-react';
import type { ProcessedImageResult, UploadedImageMeta } from '@/types';
import { GradientButton, SecondaryButton } from './Buttons';

interface BeforeAfterComparisonProps {
  original: UploadedImageMeta;
  processed: ProcessedImageResult;
  onDownload: () => void;
  onReset: () => void;
  showCheckerboard?: boolean;
}

export const BeforeAfterComparison: React.FC<BeforeAfterComparisonProps> = ({
  original,
  processed,
  onDownload,
  onReset,
  showCheckerboard = true,
}) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50);
  const [viewMode, setViewMode] = useState<'slider' | 'split'>('slider');

  return (
    <div className="rounded-2xl bg-[#121020] border border-[#282238] overflow-hidden shadow-card-dark">
      {/* Top Action Bar */}
      <div className="px-5 py-4 border-b border-[#282238] bg-[#0D0B18] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#121020] border border-[#00D9FF]/40 text-xs font-medium text-[#00D9FF]">
            <Sparkles className="w-3.5 h-3.5" />
            Transparent PNG Ready
          </div>
          {processed.processingTimeMs !== undefined && (
            <span className="text-xs text-[#A1A1AA]">
              Processed in {(processed.processingTimeMs / 1000).toFixed(2)}s
            </span>
          )}
          {processed.cloudinaryPublicId && (
            <span className="hidden sm:inline-flex text-[11px] px-2.5 py-0.5 rounded-full bg-[#121020] border border-[#282238] text-[#A1A1AA] truncate max-w-[200px]">
              {processed.cloudinaryPublicId}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg bg-[#05050B] border border-[#282238] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('slider')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'slider' ? 'bg-[#121020] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <MoveHorizontal className="w-3.5 h-3.5" />
              Slider
            </button>
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                viewMode === 'split' ? 'bg-[#121020] text-white' : 'text-[#A1A1AA] hover:text-white'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              Side-by-Side
            </button>
          </div>

          <SecondaryButton
            type="button"
            size="sm"
            onClick={onReset}
            leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
          >
            Upload Another
          </SecondaryButton>
          <GradientButton
            type="button"
            size="sm"
            onClick={onDownload}
            leftIcon={<Download className="w-3.5 h-3.5" />}
          >
            Download PNG
          </GradientButton>
        </div>
      </div>

      {/* Comparison Viewport */}
      <div className="p-4 sm:p-6 bg-[#05050B]/70">
        {viewMode === 'slider' ? (
          <div
            className={`relative mx-auto max-w-3xl rounded-xl overflow-hidden border border-[#282238] select-none ${
              showCheckerboard ? 'bg-checkerboard' : 'bg-[#0D0B18]'
            }`}
          >
            {/* Processed transparent PNG (base layer) */}
            <img
              src={processed.processedUrl}
              alt="Processed transparent PNG"
              className="w-full max-h-[500px] object-contain block mx-auto"
              draggable={false}
            />

            {/* Original image clipped by slider percentage */}
            <div
              className="absolute inset-0 overflow-hidden bg-[#0D0B18]"
              style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
            >
              <img
                src={original.previewUrl}
                alt="Original uploaded image"
                className="w-full h-full max-h-[500px] object-contain block mx-auto"
                draggable={false}
              />
            </div>

            {/* Divider line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#C044FF] via-[#315CFF] to-[#00D9FF] pointer-events-none"
              style={{ left: `${sliderPosition}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#05050B] border-2 border-[#00D9FF] shadow-neon-sm flex items-center justify-center">
                <MoveHorizontal className="w-4 h-4 text-white" />
              </div>
            </div>

            {/* Labels */}
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-xs font-medium bg-[#05050B]/80 border border-[#282238] text-[#A1A1AA]">
              Before
            </span>
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-xs font-medium bg-[#05050B]/80 border border-[#00D9FF]/40 text-[#00D9FF]">
              Transparent PNG
            </span>

            {/* Accessible full-overlay range slider */}
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPosition}
              onChange={(e) => setSliderPosition(Number(e.target.value))}
              aria-label="Before and after comparison slider"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-[#282238] bg-[#0D0B18] overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#282238] text-xs font-medium text-[#A1A1AA]">
                Original Image
              </div>
              <div className="p-4 flex items-center justify-center min-h-[280px]">
                <img
                  src={original.previewUrl}
                  alt="Original"
                  className="max-h-[400px] w-auto object-contain rounded-lg"
                />
              </div>
            </div>

            <div className="rounded-xl border border-[#282238] bg-[#0D0B18] overflow-hidden">
              <div className="px-3.5 py-2 border-b border-[#282238] text-xs font-medium text-[#00D9FF]">
                Removed Background (PNG)
              </div>
              <div className="p-4 flex items-center justify-center min-h-[280px] bg-checkerboard">
                <img
                  src={processed.processedUrl}
                  alt="Processed transparent PNG"
                  className="max-h-[400px] w-auto object-contain rounded-lg"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
