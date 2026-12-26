import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Bell,
  ChevronRight,
  Copy,
  Download,
  Eye,
  Flame,
  Gift,
  KeyRound,
  Megaphone,
  Phone,
  Search,
  Send,
  Star,
  Users,
  X,
} from 'lucide-react';
import type { LiveStats, PortalConfig } from '../types';

const DEFAULT_LOGO_SRC = '/src/assets/images/ks_golden_crest_1798226737876.jpg';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AuthFlowProps {
  portalConfig: PortalConfig;
  liveStats: LiveStats;
  onStartRegister: (prefillNumber?: string) => void;
  onVerifyUnlock: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onCheckNumber: (
    mobileNumber: string
  ) => Promise<{ ok: boolean; notFound?: boolean; error?: string }>;
  onOpenTelegram: () => void;
  onOpenBadgeLink: (url: string, label: string) => void;
  onOpenDemo: () => void;
  onNotify: (msg: string) => void;
}

export function AuthFlow({
  portalConfig,
  liveStats,
  onStartRegister,
  onVerifyUnlock,
  onCheckNumber,
  onOpenTelegram,
  onOpenBadgeLink,
  onOpenDemo,
  onNotify,
}: AuthFlowProps) {
  const [unlockInput, setUnlockInput] = useState(
    portalConfig.requireUnlockCode ? '' : portalConfig.unlockCode || ''
  );
  const [unlockError, setUnlockError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  // Modals
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [bellModalOpen, setBellModalOpen] = useState(false);
  const [referModalOpen, setReferModalOpen] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);

  // Check status state
  const [mobileNumber, setMobileNumber] = useState('');
  const [statusError, setStatusError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [checking, setChecking] = useState(false);

  // Deferred PWA install prompt
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setUnlockInput(portalConfig.requireUnlockCode ? '' : portalConfig.unlockCode || '');
  }, [portalConfig.unlockCode, portalConfig.requireUnlockCode]);

  useEffect(() => {
    setLogoFailed(false);
  }, [portalConfig.firstPageLogoUrl]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const topLeftText = portalConfig.topLeftBadgeText || 'KHATU SHYAM SINGLE BATCH';
  const topRightText = portalConfig.topRightOfferText || 'LIMITED OFFER';
  const welcomeLabel = portalConfig.welcomeLabel || 'WELCOME TO';
  const brandTitle = portalConfig.brandTitle || 'Khatu Shyam Learning';
  const tagline = portalConfig.tagline || 'Education Must Be Free For Everyone';
  const telegramText = portalConfig.telegramBannerText || 'Join our Telegram channel';
  const checkTitle = portalConfig.checkStatusTitle || 'CHECK MY STATUS';
  const checkSubtitle = portalConfig.checkStatusSubtitle || 'Track your approval instantly';
  const demoLabel = portalConfig.demoLabel || 'DEMO';
  const referLabel = portalConfig.referLabel || 'Refer & Earn ₹50';
  const referMessage =
    portalConfig.referMessage ||
    'Join Khatu Shyam Learning! Unlock VIP study batches, notes & live classes.';
  const installLabel = portalConfig.installLabel || 'INSTALL APP';
  const announcements =
    Array.isArray(portalConfig.announcements) && portalConfig.announcements.length > 0
      ? portalConfig.announcements
      : [
          'Welcome to Khatu Shyam Learning! All VIP batches & study apps are live.',
          'Pay once via QR & submit screenshot — access unlocks right after admin approval.',
        ];
  const logoSrc = portalConfig.firstPageLogoUrl || DEFAULT_LOGO_SRC;

  // Format tagline with gold highlight on "Free"
  const renderTagline = () => {
    const parts = tagline.split(/(free)/i);
    return parts.map((part, i) =>
      part.toLowerCase() === 'free' ? (
        <span key={i} className="text-amber-400 font-bold">
          {part}
        </span>
      ) : (
        <span key={i}>{part}</span>
      )
    );
  };

  // Format brand title gracefully in 2 lines when matching Khatu Shyam Learning
  const titleWords = brandTitle.trim().split(/\s+/);
  const splitIdx = titleWords.length > 2 ? titleWords.length - 1 : titleWords.length;
  const line1 = titleWords.slice(0, splitIdx).join(' ');
  const line2 = titleWords.slice(splitIdx).join(' ');

  const handleUnlockSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setUnlockError('');
    const entered = unlockInput.trim();

    if (portalConfig.requireUnlockCode) {
      if (!entered) {
        setUnlockError('Please enter your access code.');
        return;
      }
      setUnlocking(true);
      try {
        const res = await onVerifyUnlock(entered);
        if (!res.ok) {
          setUnlockError(res.error || 'Invalid unlock code. Please check with Khatu Shyam Learning.');
          return;
        }
      } finally {
        setUnlocking(false);
      }
    }

    onStartRegister('');
  };

  const handleCheckSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusError('');
    setNotFound(false);

    const digits = mobileNumber.replace(/\D/g, '');
    if (digits.length < 10) {
      setStatusError('Please enter your 10-digit registered mobile number.');
      return;
    }

    setChecking(true);
    try {
      const res = await onCheckNumber(digits);
      if (!res.ok) {
        setStatusError(res.error || 'Could not verify mobile number.');
        setNotFound(Boolean(res.notFound));
      } else {
        setStatusModalOpen(false);
      }
    } finally {
      setChecking(false);
    }
  };

  const handleInstallClick = async () => {
    if (portalConfig.installUrl && portalConfig.installUrl.trim()) {
      onOpenBadgeLink(portalConfig.installUrl, 'App Download');
      return;
    }
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setDeferredPrompt(null);
      } catch {
        setInstallModalOpen(true);
      }
      return;
    }
    setInstallModalOpen(true);
  };

  const handleCopyRefer = async () => {
    try {
      const shareText = `${referMessage}\n${window.location.origin}`;
      await navigator.clipboard.writeText(shareText);
      onNotify('Referral message copied!');
    } catch {
      onNotify('Unable to copy automatically');
    }
  };

  return (
    <div
      className="min-h-screen w-full relative overflow-x-hidden flex flex-col justify-between text-white"
      style={{
        backgroundColor: '#050402',
        backgroundImage: `
          radial-gradient(circle at 50% 23%, rgba(245, 158, 11, 0.22) 0%, rgba(180, 83, 9, 0.08) 28%, rgba(5, 4, 2, 0) 62%),
          radial-gradient(circle at 50% 85%, rgba(217, 119, 6, 0.1) 0%, transparent 55%),
          radial-gradient(rgba(251, 191, 36, 0.06) 1px, transparent 1px)
        `,
        backgroundSize: '100% 100%, 100% 100%, 24px 24px',
      }}
    >
      {/* Top Bar matching screenshot — safe responsive layout so Notifications Bell is always visible on mobile */}
      <header className="relative z-20 w-full max-w-5xl mx-auto px-3 sm:px-6 pt-3.5 pb-2 flex items-center justify-between gap-1.5 sm:gap-2.5 min-w-0">
        <button
          type="button"
          onClick={() => {
            if (portalConfig.topLeftBadgeUrl?.trim()) {
              onOpenBadgeLink(portalConfig.topLeftBadgeUrl, topLeftText);
            } else {
              onStartRegister('');
            }
          }}
          className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 rounded-full bg-[#1a0909]/90 border border-rose-500/45 hover:border-rose-400/75 text-[9.5px] sm:text-[11px] font-extrabold tracking-[0.04em] sm:tracking-[0.06em] text-amber-50 uppercase transition-colors cursor-pointer min-w-0 flex-1 sm:flex-initial max-w-full sm:max-w-[55%]"
        >
          <span className="w-[18px] h-[18px] sm:w-5 sm:h-5 rounded-full bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0">
            <Megaphone className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
          </span>
          <span className="truncate">{topLeftText}</span>
          <Star className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-amber-400 fill-amber-400 shrink-0" />
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onStartRegister('')}
            className="inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 rounded-full bg-[#181205]/90 border border-amber-400/55 hover:border-amber-300 text-[9.5px] sm:text-[11px] font-extrabold tracking-[0.04em] sm:tracking-[0.06em] text-amber-200 uppercase transition-colors cursor-pointer max-w-[106px] sm:max-w-none"
          >
            <Flame className="w-3 h-3 text-amber-400 fill-amber-400/40 shrink-0" />
            <span className="truncate">{topRightText}</span>
          </button>

          <button
            type="button"
            onClick={() => setBellModalOpen(true)}
            aria-label="Notifications"
            title="Notifications"
            className="relative w-10 h-10 rounded-full bg-[#1a1409]/95 border border-amber-400/55 hover:border-amber-300 shadow-[0_0_16px_-4px_rgba(251,191,36,0.45)] flex items-center justify-center text-amber-200 cursor-pointer shrink-0 active:scale-95 transition-transform"
          >
            <Bell className="w-[18px] h-[18px]" />
            {announcements.length > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 ring-2 ring-[#050402] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums leading-none">
                {announcements.length}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Main Centered Landing Column matching screenshot */}
      <main className="relative z-10 flex-1 w-full max-w-[440px] mx-auto px-5 py-4 sm:py-6 flex flex-col items-center justify-center">
        {/* Glowing Circular Emblem */}
        <div className="relative mb-4">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-full opacity-55 blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(251, 191, 36, 0.72) 0%, rgba(234, 88, 12, 0.28) 55%, transparent 78%)',
            }}
          />
          <div className="relative w-[108px] h-[108px] rounded-full p-[3px] bg-gradient-to-b from-amber-300 via-yellow-500 to-amber-700 shadow-[0_0_32px_rgba(245,158,11,0.45)] overflow-hidden">
            {!logoFailed ? (
              <img
                src={logoSrc}
                alt={brandTitle}
                referrerPolicy="no-referrer"
                onError={() => setLogoFailed(true)}
                className="w-full h-full rounded-full object-cover bg-[#120b02]"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-[#120b02] flex items-center justify-center font-display font-bold text-3xl text-amber-300">
                KS
              </div>
            )}
          </div>
        </div>

        {/* 5 Gold Stars */}
        <div className="flex items-center gap-1 mb-2.5" aria-label="5 star rating">
          {[0, 1, 2, 3, 4].map((idx) => (
            <Star
              key={idx}
              className="w-3.5 h-3.5 text-amber-400 fill-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]"
            />
          ))}
        </div>

        {/* Welcome Kicker + Golden Heading */}
        <p className="text-[11px] font-bold tracking-[0.28em] text-amber-50/90 uppercase text-center">
          {welcomeLabel}
        </p>

        <h1 className="mt-1.5 text-center font-sans font-extrabold text-[34px] sm:text-[38px] leading-[1.08] tracking-tight bg-gradient-to-b from-[#fde68a] via-[#fbbf24] to-[#f97316] bg-clip-text text-transparent text-balance">
          {line1}
          {line2 && (
            <>
              <br />
              {line2}
            </>
          )}
        </h1>

        {/* Tagline */}
        <p className="mt-2.5 text-[12.5px] font-medium text-slate-300 text-center">
          {renderTagline()}
        </p>

        {/* Real-Time Live Member Stats Strip */}
        <div className="mt-4 w-full flex flex-wrap items-center justify-center gap-2 text-[10px] sm:text-[10.5px] font-extrabold tracking-[0.1em] uppercase tabular-nums">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/75 border border-emerald-400/40 text-emerald-300 shadow-[0_0_16px_-6px_rgba(16,185,129,0.5)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            <span>{liveStats.onlineCount} ONLINE NOW</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1a1306]/90 border border-amber-400/35 text-amber-200">
            <Users className="w-3 h-3 text-amber-400 shrink-0" />
            <span>{liveStats.approvedMembers} APPROVED</span>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/6 border border-white/15 text-slate-200">
            <span>{liveStats.totalMembers} JOINED</span>
          </div>
        </div>

        {/* Action Stack matching screenshot verbatim */}
        <div className="w-full mt-5 space-y-3">
          {/* 1. Join our Telegram channel card */}
          <button
            type="button"
            onClick={onOpenTelegram}
            className="w-full min-h-[56px] rounded-2xl px-4 bg-[#11100e]/92 hover:bg-[#191612] border border-white/10 hover:border-amber-400/30 flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-full bg-white/6 border border-white/10 flex items-center justify-center text-white shrink-0">
                <Send className="w-4 h-4 -rotate-12" />
              </span>
              <span className="text-[13.5px] font-semibold text-white truncate">
                {telegramText}
              </span>
            </span>
            <span className="w-8 h-8 rounded-full bg-white/6 flex items-center justify-center text-slate-300 shrink-0">
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>

          {/* 2. Unlock Code Bar (proceeds to Payment Verification -> Admin Approval) */}
          <form onSubmit={(e) => void handleUnlockSubmit(e)} className="space-y-1.5">
            <div className="w-full min-h-[54px] rounded-full p-1.5 pl-4 bg-[#0d0a04]/95 border border-amber-400/55 focus-within:border-amber-300 shadow-[0_0_24px_-8px_rgba(245,158,11,0.4)] flex items-center gap-2.5 transition-colors">
              <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
              <input
                type="text"
                value={unlockInput}
                onChange={(e) => {
                  setUnlockInput(e.target.value);
                  if (unlockError) setUnlockError('');
                }}
                placeholder={portalConfig.requireUnlockCode ? 'Enter access code' : (portalConfig.unlockCode || 'Enter access code')}
                className="flex-1 min-w-0 bg-transparent text-[13.5px] font-bold tracking-[0.14em] text-amber-50 placeholder:text-slate-500 uppercase focus:outline-none"
              />
              <button
                type="submit"
                disabled={unlocking}
                className="min-h-[40px] px-4 rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f97316] hover:from-[#fde047] hover:to-[#fb923c] text-[#1a0d02] text-[12.5px] font-extrabold tracking-[0.04em] inline-flex items-center gap-1 shrink-0 shadow-[0_4px_14px_-2px_rgba(245,158,11,0.55)] active:scale-[0.97] transition-all cursor-pointer disabled:opacity-60"
              >
                <span>{unlocking ? 'Checking' : 'Unlock'}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
              </button>
            </div>
            {unlockError && (
              <p className="text-[12px] font-medium text-rose-300 text-center px-2">
                {unlockError}
              </p>
            )}
          </form>

          {/* 3. CHECK MY STATUS Card */}
          <button
            type="button"
            onClick={() => {
              setStatusError('');
              setNotFound(false);
              setStatusModalOpen(true);
            }}
            className="w-full min-h-[62px] rounded-2xl px-3.5 bg-gradient-to-r from-[#1a1204]/95 to-[#120d05]/95 hover:from-[#241805] hover:to-[#1a1207] border border-amber-400/40 hover:border-amber-300/70 flex items-center justify-between gap-3 text-left transition-all cursor-pointer shadow-[0_10px_24px_-12px_rgba(245,158,11,0.28)]"
          >
            <span className="flex items-center gap-3 min-w-0">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#fbbf24] to-[#ea580c] text-[#1a0d02] flex items-center justify-center shrink-0 shadow-md">
                <Search className="w-5 h-5" strokeWidth={2.5} />
              </span>
              <span className="min-w-0">
                <span className="block text-[12.5px] font-extrabold tracking-[0.06em] text-amber-50 uppercase truncate">
                  {checkTitle}
                </span>
                <span className="block text-[11px] text-amber-200/75 truncate">
                  {checkSubtitle}
                </span>
              </span>
            </span>
            <span className="w-8 h-8 rounded-full border border-amber-400/35 bg-amber-500/10 flex items-center justify-center text-amber-300 shrink-0">
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          {/* 4. DEMO & Refer & Earn ₹50 row */}
          <div className="grid grid-cols-2 gap-2.5 pt-0.5">
            <button
              type="button"
              onClick={onOpenDemo}
              className="min-h-[44px] rounded-full bg-gradient-to-r from-[#3f0e14] to-[#52121a] hover:from-[#52121a] hover:to-[#691721] border border-rose-500/40 text-rose-100 text-[12px] font-extrabold tracking-[0.08em] uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="truncate">{demoLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setReferModalOpen(true)}
              className="min-h-[44px] rounded-full bg-gradient-to-r from-[#07261f] to-[#0b382c] hover:from-[#0b382c] hover:to-[#0f4a3a] border border-emerald-400/40 text-emerald-100 text-[12px] font-extrabold tracking-[0.03em] inline-flex items-center justify-center gap-1.5 px-3 cursor-pointer transition-colors"
            >
              <Gift className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{referLabel}</span>
            </button>
          </div>

          {/* 5. Full-width solid golden INSTALL APP button */}
          <button
            type="button"
            onClick={handleInstallClick}
            className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-[#fde047] via-[#fbbf24] to-[#f59e0b] hover:from-[#fef08a] hover:to-[#fbbf24] text-[#1a0d02] text-[13px] font-extrabold tracking-[0.08em] uppercase inline-flex items-center justify-center gap-2 shadow-[0_10px_28px_-8px_rgba(245,158,11,0.6)] active:scale-[0.985] transition-all cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={2.5} />
            <span>{installLabel}</span>
          </button>
        </div>
      </main>

      <footer className="relative z-10 pb-4 text-center">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-amber-100/30 uppercase">
          POWERED BY {brandTitle}
        </p>
      </footer>

      {/* --- CHECK MY STATUS MODAL (10-digit Mobile Number) --- */}
      {statusModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex items-center justify-center px-5 animate-fade-in"
          onClick={() => setStatusModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-5 bg-[#120e07] border border-amber-400/40 shadow-2xl space-y-4 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[17px] font-extrabold text-amber-50 uppercase tracking-[0.04em]">
                  {checkTitle}
                </h2>
                <p className="text-[12px] text-amber-200/70 mt-0.5">
                  Enter your 10-digit registered mobile number
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStatusModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/8 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCheckSubmit} className="space-y-3">
              <div className="flex items-center gap-2.5 rounded-2xl bg-[#070503] border border-amber-400/35 focus-within:border-amber-300 px-3.5 py-2.5">
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={12}
                  value={mobileNumber}
                  onChange={(e) => {
                    setMobileNumber(e.target.value);
                    if (statusError) {
                      setStatusError('');
                      setNotFound(false);
                    }
                  }}
                  placeholder="Enter 10-digit mobile number"
                  autoFocus
                  className="w-full bg-transparent text-[15px] text-white placeholder:text-slate-500 focus:outline-none tabular-nums"
                />
              </div>

              {statusError && (
                <div className="rounded-xl px-3.5 py-2.5 bg-rose-950/60 border border-rose-500/35 text-[12px] text-rose-200 space-y-1.5">
                  <p>{statusError}</p>
                  {notFound && (
                    <button
                      type="button"
                      onClick={() => {
                        setStatusModalOpen(false);
                        onStartRegister(mobileNumber.replace(/\D/g, ''));
                      }}
                      className="text-[12px] font-bold text-amber-300 hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>Proceed to Payment &amp; Register</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={checking}
                className="w-full min-h-[48px] rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f97316] text-[#1a0d02] text-[13px] font-extrabold tracking-[0.06em] uppercase cursor-pointer disabled:opacity-60"
              >
                {checking ? 'CHECKING...' : 'CHECK STATUS NOW'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- ANNOUNCEMENTS / NOTIFICATIONS BELL MODAL --- */}
      {bellModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex items-center justify-center px-5 animate-fade-in"
          onClick={() => setBellModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-5 bg-[#120e07] border border-amber-400/35 shadow-2xl space-y-3 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-extrabold text-amber-50 uppercase tracking-[0.06em] inline-flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>Notifications</span>
              </h2>
              <button
                type="button"
                onClick={() => setBellModalOpen(false)}
                aria-label="Close notifications"
                className="w-8 h-8 rounded-full bg-white/8 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {announcements.map((msg, idx) => (
                <div
                  key={idx}
                  className="rounded-xl p-3 bg-white/5 border border-white/8 text-[13px] text-amber-50/90 leading-relaxed"
                >
                  {msg}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- REFER & EARN MODAL --- */}
      {referModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex items-center justify-center px-5 animate-fade-in"
          onClick={() => setReferModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-5 bg-[#0a1a15] border border-emerald-400/35 shadow-2xl space-y-4 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-extrabold text-emerald-100 uppercase tracking-[0.05em] inline-flex items-center gap-2">
                <Gift className="w-4 h-4 text-emerald-400" />
                <span>{referLabel}</span>
              </h2>
              <button
                type="button"
                onClick={() => setReferModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/8 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-emerald-50/90 leading-relaxed bg-black/25 rounded-xl p-3 border border-emerald-400/20">
              {referMessage}
            </p>
            <button
              type="button"
              onClick={() => void handleCopyRefer()}
              className="w-full min-h-[46px] rounded-full bg-emerald-500 hover:bg-emerald-400 text-[#031c15] text-[13px] font-extrabold uppercase inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Share Message</span>
            </button>
          </div>
        </div>
      )}

      {/* --- INSTALL APP GUIDE MODAL --- */}
      {installModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex items-center justify-center px-5 animate-fade-in"
          onClick={() => setInstallModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-5 bg-[#120e07] border border-amber-400/40 shadow-2xl space-y-3 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-extrabold text-amber-100 uppercase tracking-[0.06em] inline-flex items-center gap-2">
                <Download className="w-4 h-4 text-amber-400" />
                <span>{installLabel}</span>
              </h2>
              <button
                type="button"
                onClick={() => setInstallModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/8 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-amber-50/85 leading-relaxed">
              Tap your browser menu (<strong>⋮</strong> on Chrome or Share on Safari) and select{' '}
              <strong>Add to Home Screen</strong> to install {brandTitle} like a native app.
            </p>
            <button
              type="button"
              onClick={() => setInstallModalOpen(false)}
              className="w-full min-h-[44px] rounded-full bg-amber-400 text-[#1a0d02] text-[13px] font-extrabold uppercase cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
