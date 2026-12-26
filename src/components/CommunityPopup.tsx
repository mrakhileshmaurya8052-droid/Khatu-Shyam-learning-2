import { MessageCircle, Play, Send, X } from 'lucide-react';

interface CommunityPopupProps {
  open: boolean;
  title?: string;
  onClose: () => void;
  onTelegram: () => void;
  onWhatsApp: () => void;
  onYouTube: () => void;
}

export function CommunityPopup({
  open,
  title = 'Khatu Shyam learning',
  onClose,
  onTelegram,
  onWhatsApp,
  onYouTube,
}: CommunityPopupProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center px-5 bg-black/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="Join Our Community"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[330px] rounded-[24px] p-5 relative animate-slide-up"
        style={{
          background: 'linear-gradient(180deg, rgba(16, 26, 22, 0.96) 0%, rgba(9, 14, 18, 0.98) 100%)',
          border: '1px solid rgba(52, 211, 153, 0.28)',
          boxShadow: '0 24px 60px -12px rgba(0, 0, 0, 0.9), 0 0 36px -12px rgba(16, 185, 129, 0.25)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close community popup"
          className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/8 hover:bg-white/15 text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center pr-4 pl-4 mb-5">
          <h2 className="text-[16px] font-extrabold tracking-[0.08em] text-white uppercase">
            JOIN OUR COMMUNITY
          </h2>
          <p className="mt-1 text-[11px] font-medium tracking-[0.06em] text-slate-400">
            Stay connected with {title}
          </p>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onTelegram}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#0c1a24] hover:bg-[#102535] border border-sky-500/35 flex items-center gap-3 text-left transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
              <Send className="w-4 h-4 -rotate-12" />
            </span>
            <span className="text-[13px] font-bold tracking-[0.08em] text-white uppercase">
              TELEGRAM
            </span>
          </button>

          <button
            type="button"
            onClick={onWhatsApp}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#0c1f19] hover:bg-[#102c23] border border-emerald-500/35 flex items-center gap-3 text-left transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <MessageCircle className="w-4 h-4" />
            </span>
            <span className="text-[13px] font-bold tracking-[0.08em] text-white uppercase">
              WHATSAPP
            </span>
          </button>

          <button
            type="button"
            onClick={onYouTube}
            className="w-full min-h-[48px] px-4 rounded-xl bg-[#1f1014] hover:bg-[#2c151b] border border-rose-500/35 flex items-center gap-3 text-left transition-colors cursor-pointer"
          >
            <span className="w-8 h-8 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
              <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
            </span>
            <span className="text-[13px] font-bold tracking-[0.08em] text-white uppercase">
              YOUTUBE
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
