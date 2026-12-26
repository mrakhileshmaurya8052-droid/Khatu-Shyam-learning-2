import { ArrowRight, X } from 'lucide-react';
import type { BatchItem } from '../types';
import { BatchIcon } from './BrandLogo';

interface ServerPickerSheetProps {
  batch: BatchItem;
  onClose: () => void;
  onSelectServer: (serverIndex: number) => void;
}

export function ServerPickerSheet({
  batch,
  onClose,
  onSelectServer,
}: ServerPickerSheetProps) {
  const servers = Array.from({ length: Math.max(1, batch.servers) }, (_, i) => i + 1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/45 backdrop-blur-[3px] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-[440px] bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-t-[30px] sm:rounded-[30px] p-5 sm:p-6 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Row: Icon, Name, Badges, Close */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <BatchIcon style={batch.iconStyle} size={56} />
            <div className="min-w-0">
              <h2 className="text-[20px] font-bold leading-snug text-[var(--text-primary)] truncate">
                {batch.name}
              </h2>
              <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-[0.06em] uppercase bg-[var(--surface-soft)] border border-[var(--border-hairline)] text-[var(--text-secondary)]">
                  {batch.category}
                </span>
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold tracking-[0.06em] uppercase border"
                  style={{
                    backgroundColor: 'var(--badge-live-bg)',
                    borderColor: 'var(--badge-live-border)',
                    color: 'var(--badge-live-text)',
                  }}
                >
                  FREE ACCESS
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close server picker"
            className="w-10 h-10 rounded-full bg-[var(--surface-soft)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-[13.5px] text-[var(--text-secondary)]">
          Pick a server below — it opens inside the app in full screen.
        </p>

        {/* Server Rows */}
        <div className="mt-3.5 space-y-2.5">
          {servers.map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => onSelectServer(num)}
              className="w-full min-h-[68px] rounded-[20px] bg-[var(--surface-soft)] hover:bg-[var(--surface-tint)] border border-[var(--border-hairline)] px-3.5 py-3 flex items-center justify-between gap-3 text-left transition-colors active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] border border-[var(--border-hairline)] flex items-center justify-center font-bold text-[15px] tabular-nums text-[var(--text-primary)] shrink-0">
                  {String(num).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="text-[15.5px] font-bold text-[var(--text-primary)] truncate">
                    Server{servers.length > 1 ? ` ${num}` : ''}
                  </p>
                  <p
                    className="text-[12.5px] font-medium flex items-center gap-1.5 mt-0.5"
                    style={{ color: 'var(--badge-live-text)' }}
                  >
                    <span className="w-2 h-2 rounded-full bg-current shrink-0" />
                    <span>Ready · In-app player</span>
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-[14px] font-bold text-[var(--text-primary)] shrink-0 pr-1">
                <span>Open</span>
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
