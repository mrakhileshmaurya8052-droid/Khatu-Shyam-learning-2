import {
  ArrowRight,
  Clock,
  LifeBuoy,
  LogOut,
  MessageCircle,
  Play,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Unlock,
} from 'lucide-react';
import { PORTAL_SECTIONS } from '../data/batches';
import type { BatchItem, StudentAccount } from '../types';
import { BatchIcon, BrandLogo } from './BrandLogo';

/* OWNER / ACCOUNT TAB (dark screenshot-matched theme) */
export function OwnerTab({
  user,
  unlockedBatches,
  paymentsCount,
  onOpenPayment,
  onOpenBatch,
  onOpenTelegram,
  onOpenSocialInfo,
  onOpenHelp,
  onRefreshAccount,
  onLogout,
}: {
  user: StudentAccount;
  unlockedBatches: BatchItem[];
  paymentsCount: number;
  onOpenPayment: () => void;
  onOpenBatch: (batch: BatchItem) => void;
  onOpenTelegram: () => void;
  onOpenSocialInfo: (platform: 'youtube' | 'whatsapp') => void;
  onOpenHelp: () => void;
  onRefreshAccount: () => void;
  onLogout: () => void;
}) {
  const initial = user.username.charAt(0).toUpperCase();
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Today';

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      {/* Owner / Brand Banner Card */}
      <div className="ks-vip-card rounded-[22px] p-5 flex items-center gap-4">
        <BrandLogo size={62} ring="gold" />
        <div className="min-w-0 flex-1">
          <h2 className="text-[19px] font-extrabold tracking-[0.04em] text-white uppercase truncate">
            Khatu Shyam learning
          </h2>
          <p className="text-[12.5px] text-amber-200/80 mt-0.5">
            Official Owner &amp; Verified Student Desk
          </p>
        </div>
      </div>

      {/* Logged-in Student Profile Card */}
      <div className="ks-thumb-card rounded-[22px] p-4 flex items-center gap-3.5">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center font-extrabold text-[22px] text-white shrink-0 shadow-lg">
          {initial}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[17px] font-bold text-white truncate">{user.username}</p>
          <p className="text-[12px] text-slate-400 tabular-nums truncate">
            {user.mobileNumber || 'Verified Student'} · Member since {memberSince}
          </p>
          <span className="mt-1.5 inline-flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-400 uppercase tracking-[0.06em]">
            <ShieldCheck className="w-3.5 h-3.5" />
            Approved Access Active
          </span>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-3 gap-2.5">
        <div className="ks-thumb-card rounded-[16px] py-3.5 px-2 text-center">
          <p className="text-[20px] font-extrabold tabular-nums text-white">
            {unlockedBatches.length}
          </p>
          <p className="text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase mt-0.5">
            Opened
          </p>
        </div>
        <div className="ks-thumb-card rounded-[16px] py-3.5 px-2 text-center">
          <p className="text-[20px] font-extrabold tabular-nums text-amber-300">
            {PORTAL_SECTIONS.length}
          </p>
          <p className="text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase mt-0.5">
            Sections
          </p>
        </div>
        <div className="ks-thumb-card rounded-[16px] py-3.5 px-2 text-center">
          <p className="text-[20px] font-extrabold tabular-nums text-emerald-400">
            {paymentsCount}
          </p>
          <p className="text-[10px] font-bold tracking-[0.12em] text-slate-400 uppercase mt-0.5">
            Verified
          </p>
        </div>
      </div>

      {/* Device Lock Info */}
      <div className="ks-thumb-card rounded-[18px] p-4 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center shrink-0">
          <Smartphone className="w-4 h-4" />
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-bold text-white">1 Device = 1 Number Protected</p>
          <p className="text-[11.5px] text-slate-400">
            Your account is safely locked to this device for Khatu Shyam learning.
          </p>
        </div>
      </div>

      {/* Official Contact & Actions */}
      <div className="ks-thumb-card rounded-[20px] divide-y divide-white/8 overflow-hidden">
        <button
          type="button"
          onClick={onOpenTelegram}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 text-[14px] font-semibold text-white">
            <Send className="w-4 h-4 text-sky-400 -rotate-12" />
            <span>Telegram Channel</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onOpenSocialInfo('whatsapp')}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 text-[14px] font-semibold text-white">
            <MessageCircle className="w-4 h-4 text-emerald-400" />
            <span>WhatsApp Updates</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={() => onOpenSocialInfo('youtube')}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 text-[14px] font-semibold text-white">
            <Play className="w-4 h-4 text-red-400 fill-red-400" />
            <span>YouTube Channel</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenPayment}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 text-[14px] font-semibold text-white">
            <QrCode className="w-4 h-4 text-amber-400" />
            <span>Payment Verification Page</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>

        <button
          type="button"
          onClick={onOpenHelp}
          className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-white/5 transition-colors cursor-pointer"
        >
          <span className="flex items-center gap-3 text-[14px] font-semibold text-white">
            <LifeBuoy className="w-4 h-4 text-cyan-400" />
            <span>Help &amp; Support</span>
          </span>
          <ArrowRight className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      {/* Refresh & Sign Out */}
      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={onRefreshAccount}
          className="min-h-[46px] ks-thumb-card rounded-2xl text-[13.5px] font-bold text-white flex items-center justify-center gap-2 hover:bg-white/5 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-cyan-300" />
          <span>Refresh</span>
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="min-h-[46px] rounded-2xl border border-rose-500/35 bg-rose-950/35 text-rose-300 text-[13.5px] font-bold flex items-center justify-center gap-2 hover:bg-rose-950/55 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Recently Opened */}
      {unlockedBatches.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <h3 className="text-[11px] font-bold tracking-[0.16em] text-slate-400 uppercase px-1">
            Recently Opened
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {unlockedBatches.slice(0, 6).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => onOpenBatch(b)}
                className="ks-thumb-card rounded-2xl p-3 flex items-center gap-3 text-left hover:border-cyan-400/40 cursor-pointer"
              >
                <BatchIcon style={b.iconStyle} size={42} variant="circle" />
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-bold text-white truncate">{b.name}</p>
                  <p className="text-[11px] text-emerald-400 inline-flex items-center gap-1">
                    <Unlock className="w-3 h-3" /> Active
                  </p>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* SOON TAB (matching bottom pill nav item 3 from screenshots) */
export function SoonTab({
  totalItems,
  onSync,
  onOpenTelegram,
  onGoHome,
}: {
  totalItems: number;
  onSync: () => void;
  onOpenTelegram: () => void;
  onGoHome: () => void;
}) {
  const upcoming = [
    { title: 'AI Doubt Solver Notes', detail: 'Instant topic summaries inside every batch' },
    { title: 'Live Test Leaderboard', detail: 'Weekly rankings across Quiz & Test sections' },
    { title: 'Offline PDF Locker', detail: 'Bookmark Books & Newspapers for quick revision' },
    { title: 'Live Cricket Alerts', detail: 'One-tap match reminders inside Khatu Shyam learning' },
  ];

  return (
    <div className="space-y-4 max-w-2xl mx-auto">
      <div className="ks-hero-frame rounded-[22px] p-5 text-center bg-[#061224]">
        <span className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-400/35 text-amber-300 mx-auto flex items-center justify-center mb-3">
          <Clock className="w-6 h-6" />
        </span>
        <h2 className="text-[22px] font-extrabold tracking-[0.06em] text-white uppercase">
          Coming Soon
        </h2>
        <p className="mt-1.5 text-[12.5px] text-slate-300">
          More VIP features are rolling out on Khatu Shyam learning.
        </p>
        <p className="mt-2 text-[11px] font-bold tracking-[0.14em] text-cyan-300 uppercase tabular-nums">
          {totalItems} Live Items Across 10 Sections
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {upcoming.map((item) => (
          <div key={item.title} className="ks-thumb-card rounded-[18px] p-4">
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
              <h3 className="text-[14px] font-bold text-white">{item.title}</h3>
            </div>
            <p className="text-[12px] text-slate-400 leading-relaxed">{item.detail}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 pt-1">
        <button
          type="button"
          onClick={onSync}
          className="min-h-[46px] ks-thumb-card rounded-2xl text-[13px] font-bold text-white flex items-center justify-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-cyan-300" />
          <span>Sync Updates</span>
        </button>
        <button
          type="button"
          onClick={onOpenTelegram}
          className="min-h-[46px] rounded-2xl text-[13px] font-bold text-white flex items-center justify-center gap-2 cursor-pointer bg-gradient-to-r from-sky-600 to-cyan-600"
        >
          <Send className="w-4 h-4 -rotate-12" />
          <span>Join Telegram</span>
        </button>
      </div>

      <button
        type="button"
        onClick={onGoHome}
        className="w-full min-h-[44px] ks-open-btn rounded-full text-[12px] font-extrabold tracking-[0.06em] text-white uppercase inline-flex items-center justify-center gap-1.5 cursor-pointer"
      >
        <span>Back to All Sections</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
