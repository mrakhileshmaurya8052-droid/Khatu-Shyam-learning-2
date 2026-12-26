import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  BookOpen,
  Crown,
  Film,
  GraduationCap,
  HelpCircle,
  LayoutGrid,
  Newspaper,
  PhoneCall,
  Search,
  Send,
  Sparkles,
  Trophy,
  ClipboardList,
} from 'lucide-react';
import type { BatchItem, BatchSection } from '../types';
import { PORTAL_SECTIONS } from '../data/batches';
import { BatchIcon } from './BrandLogo';

const HERO_BANNER_SRC = '/src/assets/images/hero_ks_portal_1798226738241.jpg';

interface HomePortalProps {
  batches: BatchItem[];
  onOpenBatch: (batch: BatchItem) => void;
  onOpenTelegram: () => void;
}

const SECTION_ICONS: Record<BatchSection, typeof LayoutGrid> = {
  apps: LayoutGrid,
  batch: GraduationCap,
  books: BookOpen,
  test: ClipboardList,
  quiz: HelpCircle,
  newspaper: Newspaper,
  'current-affairs': Sparkles,
  movie: Film,
  cricket: Trophy,
  'khatu-premium-number': PhoneCall,
};

export function HomePortal({
  batches,
  onOpenBatch,
  onOpenTelegram,
}: HomePortalProps) {
  const [activeSection, setActiveSection] = useState<BatchSection>('apps');
  const [searchQuery, setSearchQuery] = useState('');
  const [heroSlide, setHeroSlide] = useState(0);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % 2);
    }, 5200);
    return () => window.clearInterval(id);
  }, []);

  const currentSectionDef = useMemo(
    () => PORTAL_SECTIONS.find((s) => s.id === activeSection) || PORTAL_SECTIONS[0],
    [activeSection]
  );

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return batches.filter((item) => {
      const itemSection: BatchSection = item.section || 'apps';
      if (itemSection !== activeSection) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortTag.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [batches, activeSection, searchQuery]);

  const isAppsSection = activeSection === 'apps';

  return (
    <div className="space-y-4">
      {/* Search Bar matching Screenshot 2 */}
      <div className="rounded-full px-4 min-h-[48px] flex items-center gap-3 bg-[#091221]/92 border border-sky-400/22 focus-within:border-cyan-400/60 transition-colors shadow-[0_6px_20px_-8px_rgba(0,0,0,0.65)]">
        <Search className="w-[18px] h-[18px] text-cyan-400 shrink-0" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isAppsSection ? 'SEARCH APP...' : `SEARCH ${currentSectionDef.shortLabel.toUpperCase()}...`}
          className="w-full bg-transparent text-[13px] font-semibold tracking-[0.06em] text-white placeholder:text-slate-400/80 focus:outline-none uppercase"
        />
        {searchQuery ? (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="text-[11px] font-bold text-cyan-300 hover:text-white px-2 py-1 rounded-full bg-cyan-500/15 cursor-pointer whitespace-nowrap"
          >
            Clear
          </button>
        ) : (
          <span
            aria-hidden="true"
            className="w-7 h-7 flex items-center justify-center text-emerald-400/90 shrink-0"
          >
            <AudioLines className="w-[18px] h-[18px]" />
          </span>
        )}
      </div>

      {/* Glowing Hero Banner matching Screenshot 2 */}
      <section className="ks-hero-frame relative rounded-[20px] overflow-hidden min-h-[168px] sm:min-h-[210px] flex flex-col items-center justify-center text-center px-5 py-7 bg-[#040d1b]">
        {!heroImgFailed && (
          <img
            src={HERO_BANNER_SRC}
            alt="Khatu Shyam learning banner"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="absolute inset-0 w-full h-full object-cover opacity-90"
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 42%, rgba(4,12,24,0.32) 0%, rgba(4,12,24,0.68) 78%, rgba(4,12,24,0.85) 100%)',
          }}
        />

        <div className="relative z-10 max-w-md mx-auto">
          {heroSlide === 0 ? (
            <>
              <h2 className="text-[24px] sm:text-[32px] font-extrabold leading-[1.12] tracking-[0.04em] text-white uppercase drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
                KHATU SHYAM
                <br />
                LEARNING
              </h2>
              <p className="mt-2 text-[11px] sm:text-[12.5px] font-bold tracking-[0.2em] text-amber-300 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                ALL STUDY APPS IN ONE PLACE
              </p>
            </>
          ) : (
            <>
              <h2 className="text-[22px] sm:text-[30px] font-extrabold leading-[1.14] tracking-[0.04em] text-white uppercase drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
                10 VIP SECTIONS
                <br />
                ONE PORTAL
              </h2>
              <p className="mt-2 text-[11px] sm:text-[12.5px] font-bold tracking-[0.18em] text-cyan-300 uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                APPS · BATCH · BOOKS · TEST · QUIZ · MORE
              </p>
            </>
          )}

          {/* 2 Carousel Indicator Dots matching Screenshot 2 */}
          <div className="mt-5 flex items-center justify-center">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/55 border border-white/10">
              {[0, 1].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setHeroSlide(idx)}
                  aria-label={`Hero slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    heroSlide === idx ? 'w-2.5 bg-sky-400' : 'w-2.5 bg-slate-500/70 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Split Ticker + Telegram Join Now Bar matching Screenshot 2 */}
      <div className="rounded-[14px] overflow-hidden border border-cyan-400/35 bg-[#081523] flex items-stretch shadow-[0_8px_22px_-10px_rgba(6,182,212,0.3)]">
        <div className="flex-1 min-w-0 overflow-hidden flex items-center px-3 py-2.5 bg-[#07111e]">
          <div className="ks-marquee-track text-[11.5px] font-bold tracking-[0.1em] text-slate-200 uppercase">
            <span className="pr-8">
              KHATU SHYAM LEARNING VIP STUDY APPS • DAILY UPDATES • ALL BATCHES &amp; BOOKS • PROTECTED HIDDEN VIEW •
            </span>
            <span className="pr-8">
              KHATU SHYAM LEARNING VIP STUDY APPS • DAILY UPDATES • ALL BATCHES &amp; BOOKS • PROTECTED HIDDEN VIEW •
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenTelegram}
          className="shrink-0 px-3.5 sm:px-4 py-2 bg-gradient-to-r from-[#0e7490] to-[#0891b2] hover:from-[#0891b2] hover:to-[#06b6d4] flex items-center gap-2 text-left transition-colors cursor-pointer border-l border-cyan-300/30"
        >
          <span className="w-7 h-7 rounded-full bg-sky-400/30 border border-white/40 flex items-center justify-center shrink-0">
            <Send className="w-3.5 h-3.5 text-white -rotate-12" />
          </span>
          <span className="leading-tight">
            <span className="block text-[9px] font-semibold tracking-[0.12em] text-cyan-100 uppercase">
              TELEGRAM
            </span>
            <span className="block text-[11px] font-extrabold tracking-[0.04em] text-white uppercase whitespace-nowrap">
              JOIN NOW
            </span>
          </span>
        </button>
      </div>

      {/* 10-Section Horizontal Slider */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
        {PORTAL_SECTIONS.map((sec) => {
          const Icon = SECTION_ICONS[sec.id];
          const active = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => {
                setActiveSection(sec.id);
                setSearchQuery('');
              }}
              className={`min-h-[42px] px-3.5 rounded-xl text-[12px] font-bold tracking-[0.03em] whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer border ${
                active
                  ? 'text-white border-amber-400/70 shadow-[0_6px_18px_-6px_rgba(245,158,11,0.55)]'
                  : 'bg-[#0b1525] border-white/10 text-slate-300 hover:border-cyan-400/40 hover:text-white'
              }`}
              style={
                active
                  ? {
                      background: 'linear-gradient(135deg, #c2410c 0%, #ea580c 55%, #d97706 100%)',
                    }
                  : undefined
              }
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      {/* Empty Search / Section State */}
      {visibleItems.length === 0 ? (
        <div className="ks-thumb-card rounded-[20px] p-8 text-center">
          <p className="text-[15px] font-bold text-white">
            No items found in {currentSectionDef.label}
          </p>
          <p className="mt-1 text-[12.5px] text-slate-400">
            {searchQuery
              ? 'Try clearing your search to view all items.'
              : 'New items added from the Admin Panel will appear here.'}
          </p>
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-4 px-4 py-2 rounded-full text-[12px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer"
            >
              Clear Search
            </button>
          )}
        </div>
      ) : isAppsSection ? (
        /* --- EXACT 2-COLUMN VIP APPS GRID (Screenshots 1 & 2) --- */
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 pt-3">
          {visibleItems.map((batch) => (
            <article
              key={batch.id}
              onClick={() => onOpenBatch(batch)}
              className="ks-vip-card relative rounded-[20px] px-3 pt-7 pb-3.5 flex flex-col items-center text-center transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              {/* Floating Orange VIP Crown Badge */}
              <span className="ks-vip-badge absolute -top-[12px] left-1/2 -translate-x-1/2 px-3 py-1 rounded-full inline-flex items-center gap-1 text-[10.5px] font-extrabold tracking-[0.08em] text-white uppercase whitespace-nowrap">
                <Crown className="w-3 h-3 fill-white" />
                <span>{batch.badge === 'VIP' ? 'VIP' : batch.badge}</span>
              </span>

              {/* Circular App Emblem */}
              <div className="mt-1 mb-3.5 flex items-center justify-center">
                {batch.thumbnailUrl ? (
                  <img
                    src={batch.thumbnailUrl}
                    alt={batch.name}
                    referrerPolicy="no-referrer"
                    className="w-[74px] h-[74px] sm:w-[82px] sm:h-[82px] rounded-full object-cover border-2 border-white/80 shadow-lg bg-slate-900"
                  />
                ) : (
                  <BatchIcon style={batch.iconStyle} size={76} variant="circle" />
                )}
              </div>

              {/* Bold Uppercase Title */}
              <h3 className="text-[14px] sm:text-[15.5px] font-extrabold tracking-[0.04em] text-white uppercase leading-tight line-clamp-1 w-full">
                {batch.name}
              </h3>

              {/* Muted Subtitle */}
              <p className="mt-1 text-[11px] font-medium text-amber-100/60 line-clamp-1 w-full">
                Protected Hidden View
              </p>

              {/* Full-width Rounded Purple Gradient Button matching Screenshots */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenBatch(batch);
                }}
                className="ks-open-btn mt-4 w-full min-h-[38px] px-3 rounded-full text-[11px] font-extrabold tracking-[0.05em] text-white uppercase inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer"
              >
                <span className="truncate">OPEN THIS APP</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            </article>
          ))}
        </div>
      ) : (
        /* --- COMPACT THUMBNAIL-SIZE CARDS (Other 9 Sections) --- */
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div>
              <h2 className="text-[16px] font-extrabold tracking-[0.03em] text-white">
                {currentSectionDef.label}
              </h2>
              <p className="text-[11.5px] text-slate-400">
                {currentSectionDef.description}
              </p>
            </div>
            <span className="text-[11.5px] font-bold text-amber-300 tabular-nums shrink-0">
              {visibleItems.length} {visibleItems.length === 1 ? 'Item' : 'Items'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {visibleItems.map((item) => {
              const SecIcon = SECTION_ICONS[currentSectionDef.id];
              return (
                <article
                  key={item.id}
                  onClick={() => onOpenBatch(item)}
                  className="ks-thumb-card rounded-[16px] overflow-hidden flex flex-col cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                >
                  {/* Compact Thumbnail Visual */}
                  <div
                    className="relative aspect-[16/10] w-full flex items-center justify-center overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${currentSectionDef.accentFrom}28 0%, #091220 55%, ${currentSectionDef.accentTo}45 100%)`,
                    }}
                  >
                    {item.thumbnailUrl ? (
                      <img
                        src={item.thumbnailUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-1.5">
                        <span
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
                          style={{
                            background: `linear-gradient(135deg, ${currentSectionDef.accentFrom}, ${currentSectionDef.accentTo})`,
                          }}
                        >
                          <SecIcon className="w-5 h-5" />
                        </span>
                        <span className="text-[9.5px] font-bold tracking-[0.14em] text-slate-300/80 uppercase">
                          {item.status}
                        </span>
                      </div>
                    )}
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-black/65 text-[9px] font-extrabold text-amber-300 uppercase">
                      {item.badge}
                    </span>
                  </div>

                  {/* Compact Thumbnail Footer */}
                  <div className="p-2.5 flex flex-col justify-between flex-1">
                    <div>
                      <h3 className="text-[12.5px] font-bold text-white leading-snug line-clamp-1">
                        {item.name}
                      </h3>
                      <p className="text-[10.5px] text-slate-400 line-clamp-1 mt-0.5">
                        {item.shortTag}
                      </p>
                    </div>
                    <div className="mt-2 pt-1.5 border-t border-white/8 flex items-center justify-between text-[10.5px] font-bold text-cyan-300">
                      <span>Open View</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
