import React from 'react';

interface StageFallbackArtProps {
  title: string;
  categoryLabel?: string;
  styleKey: string;
  aspectRatio?: string;
  compact?: boolean;
}

const PALETTES: Record<
  string,
  { bgFrom: string; bgTo: string; stroke: string; text: string; muted: string }
> = {
  red: {
    bgFrom: '#4d1522',
    bgTo: '#240910',
    stroke: '#d8b36f',
    text: '#fdf6ed',
    muted: '#e5c9a8',
  },
  yellow: {
    bgFrom: '#4a3818',
    bgTo: '#241b0c',
    stroke: '#edd07c',
    text: '#fefaf0',
    muted: '#e8d7a4',
  },
  white: {
    bgFrom: '#3d3733',
    bgTo: '#211d1b',
    stroke: '#e8dfd4',
    text: '#faf7f2',
    muted: '#dcd3c7',
  },
  green: {
    bgFrom: '#16382b',
    bgTo: '#0c2019',
    stroke: '#b9decb',
    text: '#f3fbf6',
    muted: '#c3dfd0',
  },
};

export const StageFallbackArt: React.FC<StageFallbackArtProps> = ({
  title,
  categoryLabel,
  styleKey,
  aspectRatio = '3 / 2',
  compact = false,
}) => {
  const palette = PALETTES[styleKey] || PALETTES.red;

  return (
    <div
      className="relative flex w-full flex-col justify-between overflow-hidden select-none"
      style={{
        aspectRatio,
        background: `linear-gradient(155deg, ${palette.bgFrom} 0%, ${palette.bgTo} 100%)`,
        color: palette.text,
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 34%, transparent 56%)',
        }}
      />
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
      >
        <path
          d="M50 245 V130 C50 62 115 24 200 24 C285 24 350 62 350 130 V245"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="1.2"
        />
        <path
          d="M84 245 V138 C84 82 135 50 200 50 C265 50 316 82 316 138 V245"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.9"
          strokeDasharray="4 4"
        />
        <path
          d="M120 245 V148 C120 105 156 80 200 80 C244 80 280 105 280 148 V245"
          fill="none"
          stroke={palette.stroke}
          strokeWidth="0.9"
        />
        <line
          x1="36"
          y1="245"
          x2="364"
          y2="245"
          stroke={palette.stroke}
          strokeWidth="1.2"
        />
        <circle cx="200" cy="48" r="14" fill="none" stroke={palette.stroke} strokeWidth="0.9" />
        <circle cx="152" cy="64" r="6" fill="none" stroke={palette.stroke} strokeWidth="0.8" />
        <circle cx="248" cy="64" r="6" fill="none" stroke={palette.stroke} strokeWidth="0.8" />
      </svg>

      <div className="relative z-10 flex items-center justify-between px-4 pt-3.5 text-xs">
        {categoryLabel ? (
          <span style={{ color: palette.muted }} className="font-medium tracking-wide">
            {categoryLabel}
          </span>
        ) : null}
      </div>

      <div
        className={`relative z-10 px-4 pb-4 pt-6 ${compact ? 'text-left' : 'text-left'}`}
        style={{
          background: 'linear-gradient(to top, rgba(16,6,10,0.78) 0%, transparent 100%)',
        }}
      >
        <p
          className={`font-serif-display leading-snug ${
            compact ? 'text-sm' : 'text-base'
          }`}
          style={{ color: palette.text }}
        >
          {title}
        </p>
      </div>
    </div>
  );
};
