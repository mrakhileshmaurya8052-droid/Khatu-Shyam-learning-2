import {
  ArrowRight,
  Bell,
  Check,
  CheckCheck,
  LifeBuoy,
  MessageCircle,
  Moon,
  Play,
  Sun,
  X,
} from 'lucide-react';
import type { AccentTheme, NotificationItem } from '../types';

const ACCENT_OPTIONS: { id: AccentTheme; label: string; swatch: string }[] = [
  { id: 'crimson', label: 'Crimson', swatch: '#d92638' },
  { id: 'blue', label: 'Royal Blue', swatch: '#2563eb' },
  { id: 'emerald', label: 'Emerald', swatch: '#059669' },
  { id: 'amber', label: 'Amber', swatch: '#d97706' },
  { id: 'plum', label: 'Plum', swatch: '#9333ea' },
];

function SheetShell({
  onClose,
  children,
}: {
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-[3px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[440px] bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-t-[32px] sm:rounded-[32px] px-6 pt-3 pb-7 shadow-2xl animate-slide-up max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-11 h-1.5 rounded-full bg-[var(--border-hairline)] mx-auto mb-5 sm:hidden" />
        {children}
      </div>
    </div>
  );
}

/* Telegram Bottom Sheet matching screenshot 5 */
export function TelegramSheet({
  open,
  onClose,
  onJoin,
}: {
  open: boolean;
  onClose: () => void;
  onJoin: () => void;
}) {
  if (!open) return null;

  return (
    <SheetShell onClose={onClose}>
      <div className="flex flex-col items-center text-center pt-2">
        {/* Clean crisp airplane illustration matching screenshot 5 */}
        <div className="w-20 h-20 flex items-center justify-center mb-4">
          <svg viewBox="0 0 96 96" className="w-full h-full" aria-hidden="true">
            <path d="M14 58 L84 22 L62 66 L48 54 Z" fill="#0284c7" />
            <path d="M14 58 L48 54 L84 22 L38 46 Z" fill="#e2e8f0" />
            <path d="M40 50 L84 22 L48 54 L44 74 Z" fill="#0369a1" />
            <path d="M36 48 L12 36 L22 31 L48 41 Z" fill="#38bdf8" />
            <path d="M52 52 L74 74 L63 78 L44 58 Z" fill="#0284c7" />
            <path d="M26 56 L16 74 L24 76 L35 60 Z" fill="#38bdf8" />
            <circle cx="72" cy="28" r="2.2" fill="#e0f2fe" />
          </svg>
        </div>

        <h2 className="text-[24px] font-bold leading-snug text-[var(--text-primary)]">
          Join our Telegram channel
        </h2>
        <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-[330px]">
          Updates, study resources and new batches — stay connected with Khatu Shyam learning.
        </p>

        <button
          type="button"
          onClick={onJoin}
          className="mt-6 w-full min-h-[54px] rounded-2xl font-bold text-[16px] flex items-center justify-center gap-2 shadow-lg active:scale-[0.985] transition-transform cursor-pointer"
          style={{
            backgroundColor: 'var(--cta-bg)',
            color: 'var(--cta-fg)',
          }}
        >
          <span>Join Telegram</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 min-h-[44px] px-6 text-[15px] font-semibold text-[var(--text-primary)] hover:text-[var(--text-secondary)] transition-colors cursor-pointer"
        >
          Maybe later
        </button>
      </div>
    </SheetShell>
  );
}

/* Themes & Night Mode Sheet */
export function ThemesSheet({
  open,
  accent,
  darkMode,
  onSelectAccent,
  onToggleDarkMode,
  onClose,
}: {
  open: boolean;
  accent: AccentTheme;
  darkMode: boolean;
  onSelectAccent: (theme: AccentTheme) => void;
  onToggleDarkMode: (dark: boolean) => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <SheetShell onClose={onClose}>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-[20px] font-bold text-[var(--text-primary)]">
            Themes &amp; Night Mode
          </h2>
          <p className="text-[13px] text-[var(--text-secondary)] mt-0.5">
            Personalize Khatu Shyam learning
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close themes sheet"
          className="w-9 h-9 rounded-xl bg-[var(--surface-soft)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Light / Dark Toggle */}
      <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-1.5 grid grid-cols-2 gap-1.5 mb-6">
        <button
          type="button"
          onClick={() => onToggleDarkMode(false)}
          className={`min-h-[44px] rounded-xl text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
            !darkMode
              ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Sun className="w-4 h-4 text-amber-500" />
          <span>Light Mode</span>
        </button>
        <button
          type="button"
          onClick={() => onToggleDarkMode(true)}
          className={`min-h-[44px] rounded-xl text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer ${
            darkMode
              ? 'bg-[var(--surface-card)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
              : 'text-[var(--text-secondary)]'
          }`}
        >
          <Moon className="w-4 h-4 text-sky-400" />
          <span>Night Mode</span>
        </button>
      </div>

      {/* Accent Colors */}
      <p className="text-[11px] font-bold tracking-[0.16em] text-[var(--text-muted)] uppercase mb-3">
        Accent Color
      </p>
      <div className="grid grid-cols-5 gap-2.5">
        {ACCENT_OPTIONS.map((opt) => {
          const active = opt.id === accent;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectAccent(opt.id)}
              className={`rounded-2xl p-2.5 flex flex-col items-center gap-2 border transition-all cursor-pointer ${
                active
                  ? 'border-[var(--text-primary)] bg-[var(--surface-soft)]'
                  : 'border-[var(--border-hairline)] hover:bg-[var(--surface-soft)]'
              }`}
            >
              <span
                className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm"
                style={{ backgroundColor: opt.swatch }}
              >
                {active && <Check className="w-4 h-4 text-white" strokeWidth={2.8} />}
              </span>
              <span className="text-[10.5px] font-semibold text-[var(--text-primary)] truncate max-w-full">
                {opt.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-6 w-full min-h-[48px] rounded-2xl font-bold text-[14.5px] cursor-pointer"
        style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
      >
        Done
      </button>
    </SheetShell>
  );
}

/* Notifications Sheet */
export function NotificationsSheet({
  open,
  items,
  onMarkAllRead,
  onClose,
}: {
  open: boolean;
  items: NotificationItem[];
  onMarkAllRead: () => void;
  onClose: () => void;
}) {
  if (!open) return null;

  return (
    <SheetShell onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-amber-500" />
          <h2 className="text-[20px] font-bold text-[var(--text-primary)]">Notifications</h2>
        </div>
        <button
          type="button"
          onClick={onMarkAllRead}
          className="text-[12.5px] font-semibold text-[var(--accent-text)] inline-flex items-center gap-1 cursor-pointer hover:underline"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark all read</span>
        </button>
      </div>

      <div className="space-y-2.5">
        {items.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl p-4 border ${
              n.read
                ? 'bg-[var(--surface-soft)] border-[var(--border-hairline)]'
                : 'bg-[var(--accent-soft)] border-[var(--border-hairline)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[14.5px] font-bold text-[var(--text-primary)]">{n.title}</p>
              <span className="text-[11px] font-medium text-[var(--text-muted)] whitespace-nowrap">
                {n.time}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[var(--text-secondary)] leading-relaxed">
              {n.detail}
            </p>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onClose}
        className="mt-5 w-full min-h-[46px] rounded-2xl font-bold text-[14px] cursor-pointer"
        style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
      >
        Close
      </button>
    </SheetShell>
  );
}

/* Help & Support Sheet */
export function HelpSheet({
  open,
  onClose,
  onOpenTelegram,
}: {
  open: boolean;
  onClose: () => void;
  onOpenTelegram: () => void;
}) {
  if (!open) return null;

  return (
    <SheetShell onClose={onClose}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <LifeBuoy className="w-5 h-5 text-rose-500" />
          <h2 className="text-[20px] font-bold text-[var(--text-primary)]">Help &amp; Support</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close help sheet"
          className="w-9 h-9 rounded-xl bg-[var(--surface-soft)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3 text-[14px] text-[var(--text-secondary)] leading-relaxed">
        <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4">
          <p className="font-bold text-[var(--text-primary)]">How do I save batches?</p>
          <p className="mt-1">Tap the Save button on any batch card to pin it under Favourites for quick daily access.</p>
        </div>
        <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4">
          <p className="font-bold text-[var(--text-primary)]">Can I switch themes or Night Mode?</p>
          <p className="mt-1">Tap the palette icon in the top header or open Themes &amp; Night Mode from the side menu anytime.</p>
        </div>
        <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4">
          <p className="font-bold text-[var(--text-primary)]">Need batch updates?</p>
          <p className="mt-1">Stay connected with the official Khatu Shyam learning Telegram channel for instant notes and announcements.</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          onClose();
          onOpenTelegram();
        }}
        className="mt-5 w-full min-h-[48px] rounded-2xl font-bold text-[14.5px] inline-flex items-center justify-center gap-2 cursor-pointer"
        style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
      >
        <span>Contact on Telegram</span>
        <ArrowRight className="w-4 h-4" />
      </button>
    </SheetShell>
  );
}

/* Social Info Sheet (YouTube / WhatsApp) */
export function SocialInfoSheet({
  platform,
  onClose,
  onConfirm,
}: {
  platform: 'youtube' | 'whatsapp' | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  if (!platform) return null;

  const isYT = platform === 'youtube';

  return (
    <SheetShell onClose={onClose}>
      <div className="flex flex-col items-center text-center pt-2">
        <div
          className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
            isYT ? 'bg-red-600/12 text-red-600' : 'bg-emerald-500/15 text-emerald-600'
          }`}
        >
          {isYT ? <Play className="w-8 h-8 fill-current" /> : <MessageCircle className="w-8 h-8" />}
        </div>
        <h2 className="text-[22px] font-bold text-[var(--text-primary)]">
          {isYT ? 'YouTube Channel' : 'WhatsApp Updates'}
        </h2>
        <p className="mt-2 text-[14.5px] text-[var(--text-secondary)] max-w-[320px] leading-relaxed">
          {isYT
            ? 'Watch free revision classes, strategy videos, and marathons from Khatu Shyam learning.'
            : 'Get daily PDF alerts, timetable notices, and batch updates from Khatu Shyam learning on WhatsApp.'}
        </p>

        <button
          type="button"
          onClick={onConfirm}
          className="mt-6 w-full min-h-[50px] rounded-2xl font-bold text-[15px] flex items-center justify-center gap-2 cursor-pointer"
          style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
        >
          <span>{isYT ? 'Open YouTube Channel' : 'Join WhatsApp Channel'}</span>
          <ArrowRight className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={onClose}
          className="mt-2.5 min-h-[42px] px-6 text-[14px] font-semibold text-[var(--text-secondary)] cursor-pointer"
        >
          Maybe later
        </button>
      </div>
    </SheetShell>
  );
}
