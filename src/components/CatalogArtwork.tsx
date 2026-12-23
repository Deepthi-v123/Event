import { useState } from 'react';
import type { CatalogArtStyle } from '../types';

interface CatalogArtworkProps {
  imageUrl?: string;
  alt: string;
  artStyle: CatalogArtStyle;
  accentHex: string;
  surfaceTint: string;
  title: string;
  tier: string;
}

function StudioIllustration({
  artStyle,
  accentHex,
  surfaceTint,
  title,
  tier,
}: {
  artStyle: CatalogArtStyle;
  accentHex: string;
  surfaceTint: string;
  title: string;
  tier: string;
}) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden p-5"
      style={{ backgroundColor: surfaceTint }}
    >
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium tracking-wide text-zinc-500">{tier}</span>
        <span
          className="h-2.5 w-2.5 rounded-full opacity-80"
          style={{ backgroundColor: accentHex }}
          aria-hidden="true"
        />
      </div>

      <div className="flex flex-1 items-center justify-center py-2">
        <svg
          viewBox="0 0 180 120"
          className="h-28 w-44"
          role="img"
          aria-label={`${title} illustration`}
        >
          {artStyle === 'tattoo' && (
            <g fill="none" stroke={accentHex} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M90 22 L101 50 L132 50 L107 69 L116 98 L90 80 L64 98 L73 69 L48 50 L79 50 Z" fill={accentHex} fillOpacity="0.14" />
              <circle cx="42" cy="30" r="5" fill="#F59E0B" stroke="none" />
              <circle cx="142" cy="34" r="4" fill="#0284C7" stroke="none" />
              <circle cx="148" cy="84" r="6" fill="#E11D48" stroke="none" opacity="0.65" />
              <path d="M36 82 L44 90 M44 82 L36 90" stroke="#10B981" strokeWidth="2.5" />
            </g>
          )}

          {artStyle === 'paper-crafts' && (
            <g strokeLinecap="round" strokeLinejoin="round">
              <polygon points="36,92 86,28 112,78" fill="#EF4444" fillOpacity="0.16" stroke={accentHex} strokeWidth="2" />
              <polygon points="86,28 144,44 112,78" fill="#F59E0B" fillOpacity="0.28" stroke="#D97706" strokeWidth="2" />
              <polygon points="56,92 112,78 134,102" fill="#0284C7" fillOpacity="0.2" stroke="#0284C7" strokeWidth="2" />
              <circle cx="42" cy="36" r="8" fill="#10B981" fillOpacity="0.25" />
            </g>
          )}

          {artStyle === 'hair-braiding' && (
            <g fill="none" strokeLinecap="round">
              <path d="M52 24 C66 44, 42 64, 56 88 C62 98, 70 104, 70 104" stroke="#DB2777" strokeWidth="8" opacity="0.7" />
              <path d="M90 18 C108 40, 74 62, 92 86 C98 96, 102 104, 102 104" stroke="#7C3AED" strokeWidth="8" opacity="0.62" />
              <path d="M126 24 C140 46, 114 66, 128 90" stroke="#F59E0B" strokeWidth="8" opacity="0.72" />
              <circle cx="52" cy="52" r="5" fill="#F59E0B" />
              <circle cx="91" cy="64" r="5" fill="#10B981" />
              <circle cx="127" cy="46" r="5" fill="#0284C7" />
              <circle cx="124" cy="76" r="5" fill="#E11D48" />
            </g>
          )}

          {artStyle === 'slime' && (
            <g>
              <path
                d="M44 52 C44 36, 136 36, 136 52 L136 66 C136 74, 128 74, 124 88 C120 100, 110 92, 104 78 C98 66, 86 76, 80 92 C74 108, 62 98, 58 82 C54 70, 44 74, 44 66 Z"
                fill="#0D9488"
                fillOpacity="0.24"
                stroke="#0D9488"
                strokeWidth="2.5"
              />
              <circle cx="72" cy="54" r="5" fill="#F59E0B" />
              <circle cx="96" cy="48" r="4" fill="#E11D48" />
              <circle cx="116" cy="58" r="6" fill="#7C3AED" opacity="0.65" />
              <circle cx="82" cy="70" r="3.5" fill="#FFFFFF" />
            </g>
          )}

          {artStyle === 'magnets' && (
            <g strokeLinecap="round" strokeLinejoin="round">
              <rect x="34" y="24" width="44" height="44" rx="10" fill="#2563EB" fillOpacity="0.16" stroke="#2563EB" strokeWidth="2.2" transform="rotate(-6 56 46)" />
              <circle cx="118" cy="44" r="24" fill="#F59E0B" fillOpacity="0.24" stroke="#D97706" strokeWidth="2.2" />
              <polygon points="94,72 118,108 70,108" fill="#E11D48" fillOpacity="0.2" stroke="#E11D48" strokeWidth="2.2" />
              <circle cx="56" cy="46" r="5" fill="#2563EB" />
              <circle cx="118" cy="44" r="5" fill="#D97706" />
              <rect x="132" y="76" width="20" height="20" rx="5" fill="#10B981" fillOpacity="0.3" stroke="#059669" strokeWidth="2" />
            </g>
          )}

          {artStyle === 'nail-art' && (
            <g strokeLinecap="round" strokeLinejoin="round">
              <rect x="44" y="42" width="24" height="58" rx="12" fill="#E11D48" fillOpacity="0.24" stroke="#E11D48" strokeWidth="2" />
              <rect x="78" y="24" width="26" height="76" rx="13" fill="#9333EA" fillOpacity="0.22" stroke="#9333EA" strokeWidth="2" />
              <rect x="114" y="38" width="24" height="62" rx="12" fill="#0284C7" fillOpacity="0.22" stroke="#0284C7" strokeWidth="2" />
              <circle cx="56" cy="54" r="4" fill="#E11D48" />
              <path d="M84 40 Q91 32 98 40" fill="none" stroke="#F59E0B" strokeWidth="3" />
              <circle cx="126" cy="52" r="3.5" fill="#0284C7" />
              <circle cx="126" cy="63" r="2.5" fill="#F59E0B" />
            </g>
          )}

          {artStyle === 'balloon-ceiling' && (
            <g>
              <line x1="56" y1="68" x2="56" y2="110" stroke="#A1A1AA" strokeWidth="1.5" />
              <line x1="92" y1="56" x2="92" y2="112" stroke="#A1A1AA" strokeWidth="1.5" />
              <line x1="128" y1="66" x2="128" y2="110" stroke="#A1A1AA" strokeWidth="1.5" />
              <ellipse cx="56" cy="48" rx="20" ry="23" fill="#F59E0B" fillOpacity="0.34" stroke="#D97706" strokeWidth="2" />
              <ellipse cx="92" cy="36" rx="22" ry="26" fill="#E11D48" fillOpacity="0.28" stroke="#E11D48" strokeWidth="2" />
              <ellipse cx="128" cy="46" rx="20" ry="23" fill="#0284C7" fillOpacity="0.28" stroke="#0284C7" strokeWidth="2" />
              <ellipse cx="83" cy="24" rx="5" ry="7" fill="#FFFFFF" opacity="0.55" transform="rotate(-18 83 24)" />
            </g>
          )}

          {artStyle === 'flower-tables' && (
            <g strokeLinecap="round" strokeLinejoin="round">
              <path d="M36 92 H144" stroke="#78716C" strokeWidth="2.5" />
              <rect x="74" y="64" width="32" height="28" rx="6" fill="#B45309" fillOpacity="0.2" stroke="#B45309" strokeWidth="2" />
              <circle cx="90" cy="46" r="14" fill="#F59E0B" fillOpacity="0.45" stroke="#EA580C" strokeWidth="2" />
              <circle cx="68" cy="54" r="11" fill="#FB923C" fillOpacity="0.4" stroke="#EA580C" strokeWidth="1.8" />
              <circle cx="112" cy="54" r="11" fill="#FDE047" fillOpacity="0.5" stroke="#D97706" strokeWidth="1.8" />
              <circle cx="52" cy="70" r="8" fill="#10B981" fillOpacity="0.3" />
              <circle cx="128" cy="70" r="8" fill="#10B981" fillOpacity="0.3" />
            </g>
          )}

          {(artStyle === 'bouncy' ||
            artStyle === 'caricature' ||
            artStyle === 'face-paint' ||
            artStyle === 'pottery' ||
            artStyle === 'pot-painting' ||
            artStyle === 'balloon-organic' ||
            artStyle === 'balloon-neon' ||
            artStyle === 'flower-stage' ||
            artStyle === 'flower-marigold') && (
            <g>
              <circle cx="66" cy="60" r="28" fill={accentHex} fillOpacity="0.2" />
              <circle cx="112" cy="58" r="22" fill="#F59E0B" fillOpacity="0.24" />
              <rect x="52" y="76" width="76" height="16" rx="8" fill={accentHex} fillOpacity="0.35" />
            </g>
          )}
        </svg>
      </div>

      <div className="text-[11px] font-medium text-zinc-500 truncate">{title}</div>
    </div>
  );
}

export function CatalogArtwork({
  imageUrl,
  alt,
  artStyle,
  accentHex,
  surfaceTint,
  title,
  tier,
}: CatalogArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (!imageUrl || failed) {
    return (
      <StudioIllustration
        artStyle={artStyle}
        accentHex={accentHex}
        surfaceTint={surfaceTint}
        title={title}
        tier={tier}
      />
    );
  }

  return (
    <img
      src={imageUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
    />
  );
}
