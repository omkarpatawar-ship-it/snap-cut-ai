import React, { useRef, useState } from 'react';
import { FileImage, UploadCloud } from 'lucide-react';
import { APP_CONFIG } from '@/utils/config';
import { GradientButton } from './Buttons';

interface ImageUploaderProps {
  onFileSelected: (file: File) => void | Promise<unknown>;
  compact?: boolean;
  disabled?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  onFileSelected,
  compact = false,
  disabled = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0 || disabled) return;
    onFileSelected(files[0]);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const openFilePicker = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative rounded-2xl border-2 border-dashed transition-all duration-300 bg-[#121020]/90 ${
        isDragging
          ? 'border-[#00D9FF] bg-[#161329] shadow-neon-md scale-[1.01]'
          : 'border-[#282238] hover:border-[#7B2CFF]/70 shadow-card-dark'
      } ${compact ? 'p-6 sm:p-8' : 'p-8 sm:p-14'}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div className="flex flex-col items-center text-center">
        <div
          className={`relative flex items-center justify-center rounded-2xl border border-[#282238] bg-[#0D0B18] transition-transform duration-300 ${
            isDragging ? 'scale-110 border-[#00D9FF]/70' : ''
          } ${compact ? 'w-14 h-14 mb-4' : 'w-16 h-16 mb-5'}`}
        >
          <div className="absolute inset-0 rounded-2xl bg-brand-gradient opacity-15 blur-md" />
          <UploadCloud
            className={`relative ${compact ? 'w-7 h-7' : 'w-8 h-8'} ${
              isDragging ? 'text-[#00D9FF]' : 'text-[#C044FF]'
            }`}
          />
        </div>

        <h3 className={`font-display font-bold text-white ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}>
          {isDragging ? 'Drop your image here' : 'Drag & drop an image to remove background'}
        </h3>
        <p className="mt-2 text-sm text-[#A1A1AA] max-w-md">
          Upload a crisp photo, product shot, or portrait. We process it securely and return a
          transparent PNG.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <GradientButton
            type="button"
            size={compact ? 'md' : 'lg'}
            onClick={openFilePicker}
            disabled={disabled}
            leftIcon={<FileImage className="w-4 h-4" />}
          >
            Browse Image
          </GradientButton>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs text-[#A1A1AA]">
          <span className="px-2.5 py-1 rounded-full bg-[#0D0B18] border border-[#282238]">
            PNG, JPG, JPEG, WEBP
          </span>
          <span className="px-2.5 py-1 rounded-full bg-[#0D0B18] border border-[#282238]">
            Max {APP_CONFIG.maxFileSizeMb} MB
          </span>
        </div>
      </div>
    </div>
  );
};
