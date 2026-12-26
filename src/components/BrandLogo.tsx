import { useState } from 'react';
import type { BatchItem } from '../types';

const CREST_SRC = '/src/assets/images/ks_golden_crest_1798226737876.jpg';

interface BrandLogoProps {
  size?: number;
  ring?: 'crimson' | 'dark' | 'subtle' | 'gold';
  className?: string;
}

export function BrandLogo({ size = 88, ring = 'gold', className = '' }: BrandLogoProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const ringClass =
    ring === 'gold'
      ? 'border-[1.75px] border-amber-400/80 shadow-[0_0_20px_-4px_rgba(251,191,36,0.48)] bg-[#07111f]'
      : ring === 'crimson'
      ? 'border-[2.5px] border-[#d92638] shadow-[0_14px_30px_-10px_rgba(217,38,56,0.32)] bg-white'
      : ring === 'subtle'
      ? 'border border-[var(--border-hairline)] shadow-sm bg-[#07111f]'
      : 'border-[1.75px] border-[#1f2937] dark:border-slate-500 shadow-[0_12px_28px_-10px_rgba(17,24,39,0.22)] bg-[#07111f]';

  const radius = Math.round(size * 0.27);

  return (
    <div
      style={{ width: size, height: size, borderRadius: radius }}
      className={`flex items-center justify-center overflow-hidden shrink-0 select-none ${ringClass} ${className}`}
      aria-label="Khatu Shyam learning logo"
    >
      {!imgFailed ? (
        <img
          src={CREST_SRC}
          alt="Khatu Shyam learning emblem"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="font-display font-bold text-amber-300" style={{ fontSize: size * 0.34 }}>
          KS
        </span>
      )}
    </div>
  );
}

interface BatchIconProps {
  style: BatchItem['iconStyle'];
  size?: number;
  variant?: 'rounded' | 'circle';
}

export function BatchIcon({ style, size = 60, variant = 'rounded' }: BatchIconProps) {
  const radius = variant === 'circle' ? 9999 : Math.round(size * 0.25);

  const wrapperClass =
    'flex items-center justify-center overflow-hidden shrink-0 shadow-[0_6px_18px_-4px_rgba(0,0,0,0.55)]';

  switch (style) {
    case 'physics-w':
      return (
        <div
          style={{ width: size, height: size, borderRadius: 9999 }}
          className={`${wrapperClass} bg-[#020617] border-2 border-white`}
        >
          <svg viewBox="0 0 80 80" className="w-[92%] h-[92%]">
            <circle cx="40" cy="40" r="35" fill="none" stroke="#ffffff" strokeWidth="1.8" />
            <text
              x="40"
              y="39"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="28"
              fontWeight="700"
              fontFamily="Playfair Display, Georgia, serif"
            >
              P
            </text>
            <text
              x="45"
              y="60"
              textAnchor="middle"
              fill="#ffffff"
              fontSize="24"
              fontWeight="700"
              fontFamily="Playfair Display, Georgia, serif"
            >
              W
            </text>
          </svg>
        </div>
      );

    case 'science-fun':
      return (
        <div
          style={{ width: size, height: size, borderRadius: 9999 }}
          className={`${wrapperClass} bg-[#facc15] border-2 border-sky-300/70`}
        >
          <svg viewBox="0 0 80 80" className="w-[92%] h-[92%]">
            <circle cx="40" cy="40" r="34" fill="#facc15" />
            <text
              x="40"
              y="44"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="24"
              fontWeight="900"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="-1"
            >
              S<tspan fontSize="13" dy="-3">&amp;</tspan>
              <tspan fontSize="24" dy="3">F</tspan>
            </text>
            <text
              x="40"
              y="58"
              textAnchor="middle"
              fill="#1e293b"
              fontSize="7"
              fontWeight="700"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Science &amp; fun
            </text>
          </svg>
        </div>
      );

    case 'rwa-circle':
      return (
        <div
          style={{ width: size, height: size, borderRadius: 9999 }}
          className={`${wrapperClass} bg-white border-[3px] border-[#b91c1c]`}
        >
          <svg viewBox="0 0 80 80" className="w-full h-full">
            <circle cx="40" cy="40" r="37" fill="#ffffff" stroke="#b91c1c" strokeWidth="4" />
            <circle cx="40" cy="40" r="26" fill="#0284c7" opacity="0.18" />
            <circle cx="40" cy="40" r="22" fill="none" stroke="#1e3a8a" strokeWidth="1.4" />
            <text
              x="40"
              y="18"
              textAnchor="middle"
              fill="#991b1b"
              fontSize="8"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              ROJGAR
            </text>
            <text
              x="40"
              y="43"
              textAnchor="middle"
              fill="#0f172a"
              fontSize="16"
              fontWeight="900"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              RWA
            </text>
            <text
              x="40"
              y="66"
              textAnchor="middle"
              fill="#991b1b"
              fontSize="8"
              fontWeight="800"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              ANKIT
            </text>
          </svg>
        </div>
      );

    case 'vidyakul-v':
      return (
        <div
          style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
          className={`${wrapperClass} bg-white border border-slate-200`}
        >
          <svg viewBox="0 0 80 80" className="w-[82%] h-[82%]">
            <path
              d="M20 22 L40 54 L60 22 L49 22 L40 38 L31 22 Z"
              fill="#4f46e5"
            />
            <circle cx="53" cy="20" r="5" fill="#7c3aed" />
            <text
              x="40"
              y="68"
              textAnchor="middle"
              fill="#1e1b4b"
              fontSize="8.5"
              fontWeight="800"
              letterSpacing="1"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              VIDYAKUL
            </text>
          </svg>
        </div>
      );

    case 'next-topper':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-[#4b5563] border-2 border-slate-400/40`}
        >
          <svg viewBox="0 0 64 64" className="w-[74%] h-[74%]">
            <path d="M16 17 L29 32 L16 47 L26 47 L39 32 L26 17 Z" fill="#10b981" />
            <path d="M30 17 L43 32 L30 47 L39 47 L52 32 L39 17 Z" fill="#34d399" />
          </svg>
        </div>
      );

    case 'selection-way':
      return (
        <div
          style={{ width: size, height: size, borderRadius: 9999 }}
          className={`${wrapperClass} bg-[#1e293b] border-2 border-slate-400/40`}
        >
          <svg viewBox="0 0 80 80" className="w-[78%] h-[78%]">
            <path
              d="M52 22 C44 14, 24 18, 24 30 C24 41, 56 38, 56 50 C56 62, 34 65, 24 56"
              fill="none"
              stroke="#38bdf8"
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M18 32 H34 M46 48 H62"
              stroke="#e2e8f0"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
      );

    case 'md-classes':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-white border border-rose-200`}
        >
          <svg viewBox="0 0 64 64" className="w-[88%] h-[88%]">
            <circle cx="32" cy="32" r="27" fill="none" stroke="#991b1b" strokeWidth="1.8" />
            <circle cx="32" cy="24" r="10" fill="#dc2626" opacity="0.16" />
            <path
              d="M32 48 L32 22 M32 34 L23 27 M32 31 L41 25 M32 25 L26 19 M32 25 L38 19"
              stroke="#b91c1c"
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="23" cy="24" r="2.2" fill="#dc2626" />
            <circle cx="41" cy="22" r="2.2" fill="#dc2626" />
            <circle cx="32" cy="17" r="2.2" fill="#dc2626" />
            <text
              x="32"
              y="53"
              textAnchor="middle"
              fill="#991b1b"
              fontSize="9.5"
              fontWeight="700"
              fontFamily="Playfair Display, serif"
            >
              MD
            </text>
          </svg>
        </div>
      );

    case 'sarthi-ias':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#0f172a] to-[#1e3a5f] border border-amber-400/50`}
        >
          <svg viewBox="0 0 64 64" className="w-[76%] h-[76%]">
            <polygon points="32,8 54,32 32,56 10,32" fill="#f59e0b" />
            <polygon points="32,16 45,32 32,48 19,32" fill="#0f172a" />
            <circle cx="32" cy="32" r="5" fill="#fbbf24" />
          </svg>
        </div>
      );

    case 'khatu-core':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#9f1239] to-[#4c0519] border border-amber-400/50`}
        >
          <span className="font-display font-bold text-amber-200 text-xl tracking-tight">KS</span>
        </div>
      );

    case 'pw-study':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-[#0f172a] border border-sky-400/40`}
        >
          <span className="font-bold text-white text-lg">UN</span>
        </div>
      );

    case 'kgs-portal':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#1d4ed8] to-[#0ea5e9] border border-sky-300/40`}
        >
          <span className="font-bold text-white text-lg tracking-wide">SA</span>
        </div>
      );

    case 'rojgar-hub':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#ea580c] to-[#b91c1c] border border-amber-300/40`}
        >
          <span className="font-bold text-white text-lg tracking-wide">RL</span>
        </div>
      );

    case 'utkarsh-ed':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#0f766e] to-[#115e59] border border-teal-300/40`}
        >
          <span className="font-bold text-white text-lg">CW</span>
        </div>
      );

    case 'allen-desk':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#15803d] to-[#166534] border border-emerald-300/40`}
        >
          <span className="font-bold text-white text-lg">ED</span>
        </div>
      );

    case 'adda-prep':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#dc2626] to-[#991b1b] border border-rose-300/40`}
        >
          <span className="font-bold text-white text-base tracking-tight">PA</span>
        </div>
      );

    case 'study-iq':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#334155] to-[#0f172a] border border-amber-300/40`}
        >
          <span className="font-display font-bold text-amber-300 text-lg">VG</span>
        </div>
      );

    case 'drishti-lib':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#4f46e5] to-[#312e81] border border-indigo-300/40`}
        >
          <span className="font-display font-bold text-white text-lg">VK</span>
        </div>
      );

    case 'exampur-box':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#d97706] to-[#92400e] border border-amber-300/40`}
        >
          <span className="font-bold text-white text-lg">TB</span>
        </div>
      );

    case 'career-will':
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#0284c7] to-[#0c4a6e] border border-sky-300/40`}
        >
          <span className="font-bold text-white text-lg">PB</span>
        </div>
      );

    case 'apni-kaksha':
    default:
      return (
        <div
          style={{ width: size, height: size, borderRadius: radius }}
          className={`${wrapperClass} bg-gradient-to-br from-[#be123c] to-[#881337] border border-rose-300/40`}
        >
          <span className="font-bold text-white text-lg">DO</span>
        </div>
      );
  }
}
