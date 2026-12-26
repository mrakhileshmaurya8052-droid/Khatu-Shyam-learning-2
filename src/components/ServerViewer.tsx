import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  FileText,
  MessageCircle,
  PlayCircle,
  Radio,
  RefreshCw,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { BatchItem, PortalConfig } from '../types';
import { BrandLogo } from './BrandLogo';

interface ServerViewerProps {
  batch: BatchItem;
  portalConfig: PortalConfig;
  onBack: () => void;
  onNotify: (msg: string) => void;
}

/**
 * Convert common video/document URLs into embeddable preview URLs while
 * keeping the raw link hidden from the viewer chrome.
 */
function toEmbedUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return '';

    // YouTube watch / short links -> clean embed URL
    if (u.hostname.includes('youtube.com')) {
      const vid = u.searchParams.get('v');
      if (vid) return `https://www.youtube.com/embed/${vid}?rel=0`;
    }
    if (u.hostname === 'youtu.be') {
      const vid = u.pathname.replace('/', '');
      if (vid) return `https://www.youtube.com/embed/${vid}?rel=0`;
    }
    // Google Drive preview link
    if (u.hostname.includes('drive.google.com') && u.pathname.includes('/file/d/')) {
      const parts = u.pathname.split('/file/d/');
      const fileId = parts[1]?.split('/')[0];
      if (fileId) return `https://drive.google.com/file/d/${fileId}/preview`;
    }
    return u.toString();
  } catch {
    return '';
  }
}

export function ServerViewer({
  batch,
  portalConfig,
  onBack,
  onNotify,
}: ServerViewerProps) {
  const [isLoadingServer, setIsLoadingServer] = useState(true);
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [blockedToast, setBlockedToast] = useState(false);
  const [frameKey, setFrameKey] = useState(0);
  const [isReloading, setIsReloading] = useState(false);
  const [activeSubjectIdx, setActiveSubjectIdx] = useState(0);

  const blockedTimerRef = useRef<number | null>(null);

  const embedUrl = useMemo(
    () => (batch.hiddenUrl ? toEmbedUrl(batch.hiddenUrl) : ''),
    [batch.hiddenUrl]
  );

  // Brief realistic loading card -> shows Khatu Shyam learning community override popup
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsLoadingServer(false);
      if (portalConfig.blockCommunityPopups) {
        setShowCommunityModal(true);
      }
    }, 650);
    return () => window.clearTimeout(timer);
  }, [frameKey, portalConfig.blockCommunityPopups]);

  useEffect(() => {
    return () => {
      if (blockedTimerRef.current) window.clearTimeout(blockedTimerRef.current);
    };
  }, []);

  const triggerBlockedNotice = () => {
    setBlockedToast(true);
    if (blockedTimerRef.current) window.clearTimeout(blockedTimerRef.current);
    blockedTimerRef.current = window.setTimeout(() => setBlockedToast(false), 2600);
  };

  const handleReload = () => {
    setIsReloading(true);
    setIsLoadingServer(true);
    setShowCommunityModal(false);
    setFrameKey((k) => k + 1);
    window.setTimeout(() => {
      setIsReloading(false);
      onNotify(`Server — ${batch.name} refreshed`);
    }, 700);
  };

  const openHiddenCommunityLink = (url: string, label: string) => {
    const clean = url.trim();
    if (!clean) {
      triggerBlockedNotice();
      onNotify(`Add your ${label} link in Manage Links & QR`);
      return;
    }
    try {
      const parsed = new URL(clean.startsWith('http') ? clean : `https://${clean}`);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        onNotify(`Invalid ${label} link`);
        return;
      }
      // Open via ephemeral anchor without exposing raw URL in UI
      const link = document.createElement('a');
      link.href = parsed.toString();
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      onNotify(`Opening Khatu Shyam learning ${label}`);
    } catch {
      onNotify(`Invalid ${label} link`);
    }
  };

  const activeSubject = batch.subjects[activeSubjectIdx] || batch.subjects[0];

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[var(--bg-canvas)] animate-fade-in">
      {/* Top Bar matching attached screenshot (Server — TARGET BOARD) */}
      <header className="h-[66px] px-3.5 sm:px-6 bg-[var(--surface-card)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-3 shrink-0 shadow-sm">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to batches"
          className="w-11 h-11 rounded-2xl icon-tile-elevated flex items-center justify-center text-[var(--text-primary)] active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center min-w-0">
          <h1 className="text-[17px] sm:text-[19px] font-bold text-[var(--text-primary)] truncate max-w-[240px] sm:max-w-md">
            Server — {batch.name}
          </h1>
          <span
            className="mt-1 h-[3px] w-10 rounded-full"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          />
        </div>

        <button
          type="button"
          onClick={handleReload}
          aria-label="Reload server"
          className="w-11 h-11 rounded-2xl icon-tile-elevated flex items-center justify-center text-[var(--text-primary)] active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-[18px] h-[18px] ${isReloading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Main Content / Hidden Sandboxed Server Area */}
      <div className="relative flex-1 overflow-hidden">
        {/* Background layer: either sandboxed hidden URL iframe OR built-in subject view */}
        <div
          className={`w-full h-full overflow-y-auto transition-all duration-200 ${
            showCommunityModal ? 'blur-[6px] scale-[1.01] pointer-events-none select-none' : ''
          }`}
        >
          {embedUrl ? (
            <div className="w-full h-full flex flex-col bg-white dark:bg-slate-950">
              {/* Quiet protection strip — never shows raw URL */}
              <div className="px-4 py-2 bg-[var(--surface-soft)] border-b border-[var(--border-hairline)] flex items-center justify-between gap-2 text-[12px] text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Protected View · Third-party community popups blocked</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowCommunityModal(true)}
                  className="font-semibold text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap cursor-pointer"
                >
                  Our Community
                </button>
              </div>
              <iframe
                key={frameKey}
                src={embedUrl}
                title={`Server — ${batch.name}`}
                className="w-full flex-1 border-0 bg-white"
                /* Sandbox intentionally omits allow-popups & allow-top-navigation so external
                   sites cannot force redirect/pop up their own Telegram/WhatsApp community pages */
                sandbox="allow-scripts allow-same-origin allow-forms allow-presentation"
                referrerPolicy="no-referrer"
              />
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">
              <div className="card-elevated rounded-[26px] p-5 flex items-center justify-between gap-4 flex-wrap">
                <div>
                  <p className="text-[12px] font-bold tracking-[0.1em] text-[var(--text-muted)] uppercase">
                    Khatu Shyam learning
                  </p>
                  <h2 className="mt-1 font-display font-bold text-[24px] text-[var(--text-primary)]">
                    {batch.name}
                  </h2>
                  <p className="mt-0.5 text-[13.5px] text-[var(--text-secondary)]">
                    {batch.shortTag} · All classes &amp; PDF notes ready
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowCommunityModal(true)}
                  className="px-4 py-2 rounded-xl bg-sky-500/12 text-sky-600 dark:text-sky-400 text-[13px] font-semibold cursor-pointer"
                >
                  Community
                </button>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                {batch.subjects.map((sub, idx) => (
                  <button
                    key={sub.name}
                    type="button"
                    onClick={() => setActiveSubjectIdx(idx)}
                    className={`px-4 py-2 rounded-xl text-[13px] font-semibold whitespace-nowrap shrink-0 border cursor-pointer ${
                      idx === activeSubjectIdx
                        ? 'border-transparent'
                        : 'bg-[var(--surface-card)] text-[var(--text-primary)] border-[var(--border-hairline)]'
                    }`}
                    style={
                      idx === activeSubjectIdx
                        ? { backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }
                        : undefined
                    }
                  >
                    {sub.name}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 text-[13px] text-[var(--text-secondary)] tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <PlayCircle className="w-4 h-4" /> {activeSubject.lecturesCount} lectures
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" /> {activeSubject.notesCount} PDF notes
                </span>
              </div>

              <div className="card-elevated rounded-[24px] divide-y divide-[var(--border-hairline)] overflow-hidden">
                {activeSubject.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    type="button"
                    onClick={() => onNotify(`Playing "${lesson.title}"`)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-3 hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          lesson.type === 'Live'
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : lesson.type === 'PDF'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                        }`}
                      >
                        {lesson.type === 'Live' ? (
                          <Radio className="w-4 h-4" />
                        ) : lesson.type === 'PDF' ? (
                          <FileText className="w-4 h-4" />
                        ) : (
                          <PlayCircle className="w-4 h-4" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-semibold text-[var(--text-primary)] truncate">
                          {lesson.title}
                        </p>
                        <p className="text-[12.5px] text-[var(--text-secondary)]">
                          {lesson.type} · {lesson.duration} · {lesson.date}
                        </p>
                      </div>
                    </div>
                    <span className="text-[12.5px] font-bold text-[var(--accent-text)] shrink-0">
                      Open
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Loading State Card matching screen recording 00:06-00:11 */}
        {isLoadingServer && (
          <div className="absolute inset-0 z-30 bg-[var(--bg-canvas)] flex items-center justify-center p-6">
            <div className="w-full max-w-[300px] card-elevated rounded-[28px] py-12 px-8 flex flex-col items-center justify-center gap-6 animate-fade-in">
              <BrandLogo size={88} ring="subtle" />
              <div
                className="w-10 h-10 rounded-full border-[3.5px] border-[var(--border-hairline)] animate-spin"
                style={{ borderTopColor: '#0284c7' }}
                aria-label="Loading server"
              />
              <p className="text-[12.5px] font-semibold tracking-[0.1em] uppercase text-[var(--text-muted)]">
                Connecting securely…
              </p>
            </div>
          </div>
        )}

        {/* Blurred Overlay Community Popup Card (Exact match to attached screenshot!) */}
        {!isLoadingServer && showCommunityModal && (
          <div
            className="absolute inset-0 z-20 bg-slate-900/55 backdrop-blur-[4px] flex items-center justify-center p-5 animate-fade-in"
            onClick={() => setShowCommunityModal(false)}
          >
            <div
              className="relative w-full max-w-[390px] bg-[var(--surface-card)] border border-[var(--border-hairline)] rounded-[28px] px-6 pt-8 pb-7 shadow-2xl text-center animate-slide-up"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setShowCommunityModal(false)}
                aria-label="Close popup"
                className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Brand Logo (Khatu Shyam learning replacing third-party logo) */}
              <div className="flex justify-center mb-5">
                <div className="p-2 rounded-[26px] border border-[var(--border-hairline)] bg-[var(--surface-soft)]">
                  <BrandLogo size={78} ring="subtle" />
                </div>
              </div>

              <h2 className="text-[24px] font-bold tracking-[0.03em] text-[var(--text-primary)] uppercase">
                {batch.name}
              </h2>
              <p className="mt-1 text-[12.5px] font-medium text-[var(--text-secondary)]">
                {portalConfig.communityTitle || 'Khatu Shyam learning'}
              </p>

              {/* Outlined Join Telegram & Join WhatsApp Buttons */}
              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => openHiddenCommunityLink(portalConfig.telegramLink, 'Telegram')}
                  className="w-full min-h-[48px] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold text-[15px] inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4 text-sky-500 -rotate-12" />
                  <span>Join Telegram</span>
                </button>

                <button
                  type="button"
                  onClick={() => openHiddenCommunityLink(portalConfig.whatsappLink, 'WhatsApp')}
                  className="w-full min-h-[48px] rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-card)] hover:bg-[var(--surface-soft)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold text-[15px] inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-500" />
                  <span>Join WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowCommunityModal(false)}
                  className="mt-1 w-full min-h-[50px] rounded-xl bg-[#0284c7] hover:bg-[#0369a1] text-white font-bold text-[15.5px] shadow-md active:scale-[0.985] transition-all cursor-pointer"
                >
                  Start Learning
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Exact Blocked Notice Toast from recording 01:36 */}
        {blockedToast && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-40 px-4 py-3 rounded-2xl bg-[#18181b] text-white shadow-2xl flex items-center gap-3 text-[13px] font-medium max-w-[92%] animate-slide-up">
            <span className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
            </span>
            <span>Telegram / WhatsApp links are blocked inside the app</span>
          </div>
        )}
      </div>
    </div>
  );
}
