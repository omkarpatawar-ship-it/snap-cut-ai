import React, { useState } from 'react';
import { MoveHorizontal, Sparkles } from 'lucide-react';

/**
 * Interactive visual demonstration on the Landing Page comparing a studio scene
 * (Before) with an isolated transparent cutout over checkerboard (After).
 * Clearly labeled as a visual sample preview — does not simulate API responses.
 */
export const HeroShowcaseComparison: React.FC = () => {
  const [slider, setSlider] = useState(52);

  return (
    <div className="rounded-2xl bg-[#121020] border border-[#282238] p-3 sm:p-4 shadow-card-dark">
      <div className="flex items-center justify-between px-1 pb-3">
        <div className="flex items-center gap-2 text-xs text-[#A1A1AA]">
          <Sparkles className="w-3.5 h-3.5 text-[#00D9FF]" />
          <span>Interactive Before / After Preview</span>
        </div>
        <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0D0B18] border border-[#282238] text-[#A1A1AA]">
          Sample Cutout
        </span>
      </div>

      <div className="relative h-72 sm:h-80 rounded-xl overflow-hidden border border-[#282238] select-none bg-checkerboard">
        {/* AFTER LAYER: Transparent PNG over checkerboard */}
        <div className="absolute inset-0 flex items-center justify-center">
          <HeadphoneVector showBackdrop={false} />
        </div>

        {/* BEFORE LAYER: Studio backdrop */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - slider}% 0 0)` }}
        >
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#1b1438] via-[#17214a] to-[#0a2f45] relative">
            {/* Ambient studio light & props */}
            <div className="absolute -top-10 -left-10 w-52 h-52 rounded-full bg-[#C044FF]/30 blur-3xl" />
            <div className="absolute -bottom-10 right-0 w-56 h-56 rounded-full bg-[#00D9FF]/25 blur-3xl" />
            <div className="absolute bottom-6 left-6 right-6 h-16 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm" />
            <HeadphoneVector showBackdrop />
          </div>
        </div>

        {/* Divider */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#C044FF] via-[#315CFF] to-[#00D9FF] pointer-events-none"
          style={{ left: `${slider}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#05050B] border-2 border-[#00D9FF] shadow-neon-sm flex items-center justify-center">
            <MoveHorizontal className="w-4 h-4 text-white" />
          </div>
        </div>

        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#05050B]/80 border border-[#282238] text-[#A1A1AA]">
          Original
        </span>
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#05050B]/80 border border-[#00D9FF]/40 text-[#00D9FF]">
          Transparent PNG
        </span>

        <input
          type="range"
          min={5}
          max={95}
          value={slider}
          onChange={(e) => setSlider(Number(e.target.value))}
          aria-label="Drag to compare original image and transparent PNG"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
};

const HeadphoneVector: React.FC<{ showBackdrop: boolean }> = ({ showBackdrop }) => (
  <svg
    viewBox="0 0 280 240"
    className={`w-56 h-56 sm:w-64 sm:h-64 relative z-10 ${
      showBackdrop ? 'drop-shadow-[0_18px_28px_rgba(0,0,0,0.65)]' : 'drop-shadow-[0_10px_18px_rgba(0,0,0,0.4)]'
    }`}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="bandGrad" x1="40" y1="30" x2="240" y2="180" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C044FF" />
        <stop offset="45%" stopColor="#7B2CFF" />
        <stop offset="80%" stopColor="#315CFF" />
        <stop offset="100%" stopColor="#00D9FF" />
      </linearGradient>
      <linearGradient id="cupGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#26213f" />
        <stop offset="100%" stopColor="#0d0b18" />
      </linearGradient>
    </defs>
    {/* Headband */}
    <path
      d="M64 132C64 78 98 42 140 42C182 42 216 78 216 132"
      stroke="url(#bandGrad)"
      strokeWidth="16"
      strokeLinecap="round"
    />
    <path
      d="M84 120C84 82 108 58 140 58C172 58 196 82 196 120"
      stroke="#1A1630"
      strokeWidth="7"
      strokeLinecap="round"
    />
    {/* Left Ear Cup */}
    <rect x="44" y="114" width="38" height="72" rx="18" fill="url(#cupGrad)" stroke="url(#bandGrad)" strokeWidth="3" />
    <rect x="74" y="122" width="14" height="56" rx="7" fill="#18142B" />
    <circle cx="63" cy="150" r="10" stroke="#00D9FF" strokeWidth="2.5" opacity="0.85" />
    {/* Right Ear Cup */}
    <rect x="198" y="114" width="38" height="72" rx="18" fill="url(#cupGrad)" stroke="url(#bandGrad)" strokeWidth="3" />
    <rect x="192" y="122" width="14" height="56" rx="7" fill="#18142B" />
    <circle cx="217" cy="150" r="10" stroke="#C044FF" strokeWidth="2.5" opacity="0.85" />
  </svg>
);
