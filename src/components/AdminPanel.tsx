import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Layers,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import type {
  BatchBadge,
  BatchItem,
  BatchSection,
  LiveStats,
  PaymentSubmission,
  PortalConfig,
  StudentAccount,
} from '../types';
import { PORTAL_SECTIONS } from '../data/batches';
import { BrandLogo } from './BrandLogo';

interface AdminPanelProps {
  token: string;
  portalConfig: PortalConfig;
  liveStats: LiveStats;
  batches: BatchItem[];
  accounts: StudentAccount[];
  submissions: PaymentSubmission[];
  onAuthSuccess: (token: string) => void;
  onLogout: () => void;
  onExit: () => void;
  onSaveConfig: (next: PortalConfig) => void;
  onAddBatch: (batch: {
    name: string;
    shortTag: string;
    section: BatchSection;
    category: BatchItem['category'];
    badge: BatchBadge;
    servers: number;
    hiddenUrl: string;
    thumbnailUrl?: string;
  }) => void;
  onUpdateBatchUrl: (batchId: string, hiddenUrl: string) => void;
  onDeleteBatch: (batchId: string) => void;
  onSetSubmissionStatus: (submissionId: string, status: 'approved' | 'pending' | 'rejected') => void;
  onDeleteSubmission: (submissionId: string) => void;
  onSetStudentStatus: (username: string, status: 'approved' | 'pending' | 'rejected') => void;
  onResetStudentDevice: (username: string) => void;
  onDeleteStudent: (username: string) => void;
  onRefreshAdmin: () => void;
  onNotify: (msg: string) => void;
}

type AdminTab = 'overview' | 'firstpage' | 'payments' | 'batches' | 'settings';

export function AdminPanel({
  token,
  portalConfig,
  liveStats,
  batches,
  accounts,
  submissions,
  onAuthSuccess,
  onLogout,
  onExit,
  onSaveConfig,
  onAddBatch,
  onUpdateBatchUrl,
  onDeleteBatch,
  onSetSubmissionStatus,
  onDeleteSubmission,
  onSetStudentStatus,
  onResetStudentDevice,
  onDeleteStudent,
  onRefreshAdmin,
  onNotify,
}: AdminPanelProps) {
  const [accessCode, setAccessCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isCheckingToken, setIsCheckingToken] = useState(Boolean(token));

  const [tab, setTab] = useState<AdminTab>('overview');
  const [draft, setDraft] = useState<PortalConfig>(portalConfig);
  const [batchSearch, setBatchSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingUrl, setEditingUrl] = useState('');
  const [previewImage, setPreviewImage] = useState<PaymentSubmission | null>(null);

  // Add batch / section item form state
  const [newName, setNewName] = useState('');
  const [newTag, setNewTag] = useState('');
  const [newSection, setNewSection] = useState<BatchSection>('apps');
  const [newCategory, setNewCategory] = useState<BatchItem['category']>('Boards');
  const [newBadge, setNewBadge] = useState<BatchBadge>('VIP');
  const [newServers, setNewServers] = useState(1);
  const [newUrl, setNewUrl] = useState('');
  const [newThumbUrl, setNewThumbUrl] = useState('');
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const qrInputRef = useRef<HTMLInputElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraft(portalConfig);
  }, [portalConfig]);

  // Verify existing session token against server on mount
  useEffect(() => {
    if (!token) {
      setIsCheckingToken(false);
      return;
    }
    let active = true;
    fetch('/api/admin/verify', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!active) return;
        if (!r.ok) {
          onLogout();
        }
      })
      .catch(() => {
        // Keep session offline if network drops briefly
      })
      .finally(() => {
        if (active) setIsCheckingToken(false);
      });
    return () => {
      active = false;
    };
  }, [token, onLogout]);

  const hiddenLinksCount = useMemo(
    () => batches.filter((b) => Boolean(b.hiddenUrl && b.hiddenUrl.trim())).length,
    [batches]
  );

  const filteredBatches = useMemo(() => {
    const q = batchSearch.trim().toLowerCase();
    if (!q) return batches;
    return batches.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.shortTag.toLowerCase().includes(q)
    );
  }, [batches, batchSearch]);

  const pendingPaymentsCount = submissions.filter((s) => s.status !== 'approved').length;
  const onlineUserSet = useMemo(
    () => new Set((liveStats.onlineUsernames || []).map((u) => u.toLowerCase())),
    [liveStats.onlineUsernames]
  );
  const onlineDeviceSet = useMemo(
    () => new Set(liveStats.onlineDeviceIds || []),
    [liveStats.onlineDeviceIds]
  );
  const isAccountOnline = (acc: StudentAccount) =>
    onlineUserSet.has(acc.username.toLowerCase()) ||
    Boolean(acc.deviceId && onlineDeviceSet.has(acc.deviceId));
  const onlineAccounts = useMemo(
    () => accounts.filter(isAccountOnline),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [accounts, onlineUserSet, onlineDeviceSet]
  );

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoginError('');
    const code = accessCode.trim();
    if (!code) {
      setLoginError('Please enter your admin access code.');
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessCode: code }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setLoginError(data.error || 'Invalid admin access code.');
        return;
      }
      setAccessCode('');
      onAuthSuccess(data.token);
      onNotify('Admin panel unlocked');
    } catch {
      setLoginError('Unable to reach server. Please try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleQrUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      onNotify('Please select a valid QR code image');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, qrImageDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFirstPageLogoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) {
      onNotify('Please select a valid logo image');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      onNotify('Logo image should be under 3 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, firstPageLogoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateBatch = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    if (!cleanName) {
      onNotify('Please enter an item / batch name');
      return;
    }
    onAddBatch({
      name: cleanName,
      shortTag: newTag.trim() || 'Protected Hidden View',
      section: newSection,
      category: newCategory,
      badge: newBadge,
      servers: newServers,
      hiddenUrl: newUrl.trim(),
      thumbnailUrl: newThumbUrl.trim() || undefined,
    });
    setNewName('');
    setNewTag('');
    setNewUrl('');
    setNewThumbUrl('');
    const secLabel = PORTAL_SECTIONS.find((s) => s.id === newSection)?.label || newSection;
    onNotify(`Added "${cleanName}" to ${secLabel}`);
  };

  // --- LOGIN VIEW ---
  if (!token || isCheckingToken) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-[420px] flex flex-col items-center">
          <div className="flex flex-col items-center text-center mb-6">
            <BrandLogo size={82} ring="dark" className="mb-4" />
            <h1 className="font-display font-bold text-[28px] leading-[1.12] tracking-[0.06em] text-[var(--text-primary)] uppercase">
              KHATU SHYAM
              <br />
              LEARNING
            </h1>
            <p className="mt-2.5 text-[11px] font-semibold tracking-[0.22em] text-[var(--text-muted)] uppercase">
              ADMIN CONTROL PANEL
            </p>
          </div>

          <div className="w-full card-elevated rounded-[30px] p-6 sm:p-7 animate-slide-up">
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[36px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to App</span>
            </button>

            <div className="mt-3 flex items-center gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-[20px] font-bold text-[var(--text-primary)]">
                  Admin Login
                </h2>
                <p className="text-[13px] text-[var(--text-secondary)]">
                  Enter access code to manage portal
                </p>
              </div>
            </div>

            {isCheckingToken ? (
              <div className="py-10 flex flex-col items-center gap-3">
                <div
                  className="w-8 h-8 rounded-full border-[3px] border-[var(--border-hairline)] animate-spin"
                  style={{ borderTopColor: 'var(--accent-primary)' }}
                />
                <p className="text-[13px] text-[var(--text-muted)]">Verifying admin session…</p>
              </div>
            ) : (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="admin-access-code"
                    className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-2"
                  >
                    ACCESS CODE
                  </label>
                  <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] px-3.5 py-2.5 transition-colors">
                    <span className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                      <Lock className="w-4 h-4" />
                    </span>
                    <input
                      id="admin-access-code"
                      type={showCode ? 'text' : 'password'}
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      placeholder="Enter admin access code"
                      autoComplete="off"
                      className="w-full bg-transparent text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCode((v) => !v)}
                      aria-label={showCode ? 'Hide access code' : 'Show access code'}
                      className="w-8 h-8 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0 cursor-pointer"
                    >
                      {showCode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-[13px] font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2">
                    {loginError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full min-h-[54px] rounded-2xl font-bold text-[15px] tracking-[0.04em] uppercase flex items-center justify-center gap-2 shadow-lg active:scale-[0.985] transition-all cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--cta-bg)',
                    color: 'var(--cta-fg)',
                  }}
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isLoggingIn ? 'VERIFYING...' : 'UNLOCK ADMIN PANEL'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED DASHBOARD VIEW ---
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)]">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-[var(--surface-card)]/92 backdrop-blur-md border-b border-[var(--border-hairline)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo size={40} ring="dark" />
            <div className="min-w-0">
              <h1 className="font-display font-bold text-[17px] sm:text-[19px] leading-tight text-[var(--text-primary)] truncate">
                Khatu Shyam learning
              </h1>
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[var(--accent-text)] uppercase">
                Admin Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRefreshAdmin}
              aria-label="Refresh admin data"
              className="w-10 h-10 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-primary)] hover:bg-[var(--surface-tint)] cursor-pointer shrink-0"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[40px] px-3.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] text-[13px] font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-tint)] cursor-pointer whitespace-nowrap"
            >
              View App
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="min-h-[40px] px-3.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
          </div>
        </div>

        {/* Admin Section Tabs */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pb-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {[
            { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
            { id: 'firstpage' as const, label: 'First Page', icon: Sparkles },
            {
              id: 'payments' as const,
              label: `Payments & Users (${submissions.length})`,
              icon: Receipt,
            },
            { id: 'batches' as const, label: `Batches & Links (${batches.length})`, icon: Link2 },
            { id: 'settings' as const, label: 'Community & QR', icon: QrCode },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-[40px] px-4 rounded-xl text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-2 transition-all cursor-pointer border ${
                  active
                    ? 'border-transparent shadow-sm'
                    : 'bg-[var(--surface-soft)] border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
                style={
                  active
                    ? { backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }
                    : undefined
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="card-elevated rounded-[24px] p-5 border-emerald-500/35 bg-emerald-500/[0.06]">
                <div className="flex items-center justify-between mb-3">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
                  </span>
                  <span className="text-[10px] font-extrabold tracking-[0.12em] uppercase text-emerald-600 dark:text-emerald-400">
                    Real-Time
                  </span>
                </div>
                <p className="text-[28px] font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {liveStats.onlineCount}
                </p>
                <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                  Online Now
                </p>
              </div>
              <div className="card-elevated rounded-[24px] p-5">
                <Users className="w-5 h-5 text-sky-500 mb-3" />
                <p className="text-[28px] font-bold tabular-nums text-[var(--text-primary)]">
                  {accounts.length}
                </p>
                <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                  Joined ({liveStats.approvedMembers} approved)
                </p>
              </div>
              <div className="card-elevated rounded-[24px] p-5">
                <Receipt className="w-5 h-5 text-amber-500 mb-3" />
                <p className="text-[28px] font-bold tabular-nums text-[var(--text-primary)]">
                  {submissions.length}
                </p>
                <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                  Payments ({pendingPaymentsCount} pending)
                </p>
              </div>
              <div className="card-elevated rounded-[24px] p-5">
                <Layers className="w-5 h-5 text-rose-500 mb-3" />
                <p className="text-[28px] font-bold tabular-nums text-[var(--text-primary)]">
                  {batches.length}
                </p>
                <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                  Active Batches
                </p>
              </div>
              <div className="card-elevated rounded-[24px] p-5">
                <Link2 className="w-5 h-5 text-emerald-500 mb-3" />
                <p className="text-[28px] font-bold tabular-nums text-[var(--text-primary)]">
                  {hiddenLinksCount}
                </p>
                <p className="text-[12.5px] font-medium text-[var(--text-secondary)]">
                  Hidden Links Set
                </p>
              </div>
            </div>

            {/* Real-Time Online Members Live Panel */}
            <section className="card-elevated rounded-[26px] p-5 space-y-3">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <h2 className="text-[16px] font-bold text-[var(--text-primary)]">
                    Live Online Members ({liveStats.onlineCount} active devices)
                  </h2>
                </div>
                <span className="text-[11px] font-semibold text-[var(--text-muted)] tabular-nums">
                  Updated {new Date(liveStats.updatedAt).toLocaleTimeString()}
                </span>
              </div>

              {onlineAccounts.length === 0 ? (
                <p className="text-[13px] text-[var(--text-secondary)] py-2">
                  {liveStats.onlineCount > 0
                    ? `${liveStats.onlineCount} visitor(s) currently browsing the First Page.`
                    : 'No members online right now.'}
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {onlineAccounts.map((acc) => {
                    const isApproved = acc.approvalStatus === 'approved';
                    return (
                      <div
                        key={acc.username}
                        className="rounded-2xl p-3 bg-[var(--surface-soft)] border border-emerald-500/30 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-bold text-[var(--text-primary)] truncate flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                            <span className="truncate">{acc.username}</span>
                          </p>
                          <p className="text-[11.5px] text-[var(--text-secondary)] tabular-nums truncate">
                            {acc.mobileNumber || 'No number'} ·{' '}
                            {isApproved ? 'Approved' : acc.approvalStatus || 'Pending'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onSetStudentStatus(acc.username, isApproved ? 'rejected' : 'approved')
                          }
                          className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold shrink-0 cursor-pointer ${
                            isApproved
                              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                              : 'bg-emerald-600 text-white'
                          }`}
                        >
                          {isApproved ? 'Revoke' : 'Approve'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setTab('payments')}
                className="card-elevated rounded-[24px] p-5 text-left hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
              >
                <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                  Verify Payments
                </h3>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                  Check uploaded screenshots, student names, numbers &amp; approve access.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTab('batches')}
                className="card-elevated rounded-[24px] p-5 text-left hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
              >
                <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                  Add Hidden Links
                </h3>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                  Attach URLs to any batch so they open hidden with third-party popups blocked.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setTab('settings')}
                className="card-elevated rounded-[24px] p-5 text-left hover:bg-[var(--surface-soft)] transition-colors cursor-pointer"
              >
                <h3 className="text-[16px] font-bold text-[var(--text-primary)]">
                  Update QR &amp; Community
                </h3>
                <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
                  Upload your payment QR and set your own Telegram, WhatsApp &amp; YouTube links.
                </p>
              </button>
            </div>
          </div>
        )}

        {/* FIRST PAGE MANAGER TAB */}
        {tab === 'firstpage' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
              {/* Branding, Logo & Header Badges */}
              <section className="card-elevated rounded-[26px] p-5 sm:p-6 space-y-4">
                <h2 className="text-[18px] font-bold text-[var(--text-primary)]">
                  Logo, Title &amp; Top Badges
                </h2>

                <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400 bg-[#0d0a04] shrink-0 flex items-center justify-center">
                    {draft.firstPageLogoUrl ? (
                      <img
                        src={draft.firstPageLogoUrl}
                        alt="First page logo"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BrandLogo size={60} ring="gold" />
                    )}
                  </div>
                  <div className="space-y-2 min-w-0">
                    <input
                      ref={logoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFirstPageLogoUpload}
                      className="hidden"
                    />
                    <div className="flex items-center gap-2 flex-wrap">
                      <button
                        type="button"
                        onClick={() => logoInputRef.current?.click()}
                        className="px-3.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[12.5px] font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>Upload Logo</span>
                      </button>
                      {draft.firstPageLogoUrl && (
                        <button
                          type="button"
                          onClick={() => setDraft((p) => ({ ...p, firstPageLogoUrl: '' }))}
                          className="px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 text-[12.5px] font-semibold cursor-pointer"
                        >
                          Reset Default
                        </button>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[var(--text-muted)]">
                      Circular golden crest displayed on the First Page.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Top Left Badge Text
                    </label>
                    <input
                      type="text"
                      value={draft.topLeftBadgeText || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, topLeftBadgeText: e.target.value }))}
                      placeholder="KHATU SHYAM SINGLE BATCH"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Top Right Offer Badge
                    </label>
                    <input
                      type="text"
                      value={draft.topRightOfferText || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, topRightOfferText: e.target.value }))}
                      placeholder="LIMITED OFFER"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                    Top Left Badge Link (optional)
                  </label>
                  <input
                    type="url"
                    value={draft.topLeftBadgeUrl || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, topLeftBadgeUrl: e.target.value }))}
                    placeholder="https://... (leave blank to open Payment page)"
                    className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Welcome Kicker
                    </label>
                    <input
                      type="text"
                      value={draft.welcomeLabel || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, welcomeLabel: e.target.value }))}
                      placeholder="WELCOME TO"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Live Members (Auto Real-Time)
                    </label>
                    <div className="w-full rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-[12px] font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                      {liveStats.onlineCount} Online · {liveStats.approvedMembers} Approved ·{' '}
                      {liveStats.totalMembers} Joined
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                    Main Heading
                  </label>
                  <input
                    type="text"
                    value={draft.brandTitle || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, brandTitle: e.target.value }))}
                    placeholder="Khatu Shyam Learning"
                    className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13.5px] font-semibold text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={draft.tagline || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, tagline: e.target.value }))}
                    placeholder="Education Must Be Free For Everyone"
                    className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                    Telegram Card Text
                  </label>
                  <input
                    type="text"
                    value={draft.telegramBannerText || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, telegramBannerText: e.target.value }))}
                    placeholder="Join our Telegram channel"
                    className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>
              </section>

              {/* Unlock Code, Buttons, Links & Bell Announcements */}
              <section className="card-elevated rounded-[26px] p-5 sm:p-6 space-y-4">
                <h2 className="text-[18px] font-bold text-[var(--text-primary)]">
                  Unlock Code, Buttons &amp; Bell Updates
                </h2>

                <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[13.5px] font-bold text-[var(--text-primary)]">
                      Require exact Unlock Code
                    </p>
                    <p className="text-[12px] text-[var(--text-secondary)]">
                      ON = student must enter code below to reach Payment page.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({ ...p, requireUnlockCode: !p.requireUnlockCode }))
                    }
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold cursor-pointer shrink-0 ${
                      draft.requireUnlockCode
                        ? 'bg-emerald-500 text-white'
                        : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {draft.requireUnlockCode ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                    Unlock Code Text
                  </label>
                  <input
                    type="text"
                    value={draft.unlockCode || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, unlockCode: e.target.value }))}
                    placeholder="e.g. POOJA8528"
                    className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13.5px] font-bold tracking-[0.08em] uppercase text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Check Status Title
                    </label>
                    <input
                      type="text"
                      value={draft.checkStatusTitle || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, checkStatusTitle: e.target.value }))}
                      placeholder="CHECK MY STATUS"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Check Status Subtitle
                    </label>
                    <input
                      type="text"
                      value={draft.checkStatusSubtitle || ''}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, checkStatusSubtitle: e.target.value }))
                      }
                      placeholder="Track your approval instantly"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Demo Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.demoLabel || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, demoLabel: e.target.value }))}
                      placeholder="DEMO"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Demo Hidden URL
                    </label>
                    <input
                      type="url"
                      value={draft.demoUrl || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, demoUrl: e.target.value }))}
                      placeholder="https://..."
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Refer Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.referLabel || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, referLabel: e.target.value }))}
                      placeholder="Refer & Earn ₹50"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                      Install Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.installLabel || ''}
                      onChange={(e) => setDraft((p) => ({ ...p, installLabel: e.target.value }))}
                      placeholder="INSTALL APP"
                      className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                    Refer Share Message
                  </label>
                  <input
                    type="text"
                    value={draft.referMessage || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, referMessage: e.target.value }))}
                    placeholder="Join Khatu Shyam Learning..."
                    className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                    Install / APK URL (optional)
                  </label>
                  <input
                    type="url"
                    value={draft.installUrl || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, installUrl: e.target.value }))}
                    placeholder="https://... (blank = browser Add to Home Screen guide)"
                    className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                  />
                </div>

                {/* Bell Announcements Manager */}
                <div className="pt-2 border-t border-[var(--border-hairline)] space-y-2.5">
                  <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase">
                    Bell Announcements ({(draft.announcements || []).length})
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={newAnnouncement}
                      onChange={(e) => setNewAnnouncement(e.target.value)}
                      placeholder="Write a notice for the bell popup..."
                      className="flex-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = newAnnouncement.trim();
                        if (!clean) return;
                        setDraft((p) => ({
                          ...p,
                          announcements: [clean, ...(p.announcements || [])],
                        }));
                        setNewAnnouncement('');
                      }}
                      className="px-3.5 py-2 rounded-xl text-[12.5px] font-bold cursor-pointer"
                      style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
                    >
                      Add
                    </button>
                  </div>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {(draft.announcements || []).map((msg, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[12.5px] text-[var(--text-primary)]"
                      >
                        <span className="min-w-0 truncate">{msg}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((p) => ({
                              ...p,
                              announcements: (p.announcements || []).filter((_, i) => i !== idx),
                            }))
                          }
                          aria-label="Remove announcement"
                          className="text-rose-500 hover:text-rose-600 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </div>

            <button
              type="button"
              onClick={() => {
                onSaveConfig(draft);
                onNotify('First Page settings saved live!');
              }}
              className="w-full min-h-[52px] rounded-2xl font-bold text-[15px] inline-flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
            >
              <Check className="w-4 h-4" />
              <span>Save All First Page Settings</span>
            </button>
          </div>
        )}

        {/* PAYMENTS & STUDENTS TAB */}
        {tab === 'payments' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Payment Submissions */}
            <section className="lg:col-span-7 space-y-3">
              <h2 className="text-[18px] font-bold text-[var(--text-primary)]">
                Payment Verifications ({submissions.length})
              </h2>

              {submissions.length === 0 ? (
                <div className="card-elevated rounded-[24px] p-8 text-center text-[var(--text-secondary)] text-[14px]">
                  No payment screenshots submitted yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {submissions.map((sub) => {
                    const status = sub.status || 'pending';
                    const approved = status === 'approved';
                    const rejected = status === 'rejected';
                    return (
                      <div
                        key={sub.id}
                        className="card-elevated rounded-[24px] p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                      >
                        <button
                          type="button"
                          onClick={() => setPreviewImage(sub)}
                          className="w-20 h-20 rounded-xl overflow-hidden border border-[var(--border-hairline)] shrink-0 bg-white cursor-pointer hover:opacity-90"
                          title="Tap to enlarge screenshot"
                        >
                          <img
                            src={sub.screenshotDataUrl}
                            alt={`Payment from ${sub.fullName}`}
                            className="w-full h-full object-cover"
                          />
                        </button>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="text-[15.5px] font-bold text-[var(--text-primary)] truncate">
                              {sub.fullName}
                            </p>
                            <span
                              className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase border"
                              style={
                                approved
                                  ? {
                                      backgroundColor: 'var(--badge-live-bg)',
                                      borderColor: 'var(--badge-live-border)',
                                      color: 'var(--badge-live-text)',
                                    }
                                  : rejected
                                  ? {
                                      backgroundColor: 'rgba(244, 63, 94, 0.14)',
                                      borderColor: 'rgba(244, 63, 94, 0.35)',
                                      color: '#e11d48',
                                    }
                                  : {
                                      backgroundColor: 'rgba(245, 158, 11, 0.14)',
                                      borderColor: 'rgba(245, 158, 11, 0.35)',
                                      color: '#b45309',
                                    }
                              }
                            >
                              {approved ? 'Approved' : rejected ? 'Rejected' : 'Pending'}
                            </span>
                          </div>
                          <p className="text-[13.5px] text-[var(--text-secondary)] tabular-nums mt-0.5">
                            {sub.mobileNumber} · @{sub.username}
                          </p>
                          <p className="text-[11.5px] text-[var(--text-muted)] mt-0.5">
                            {new Date(sub.submittedAt).toLocaleString()}
                            {sub.deviceId ? ` · Device ${sub.deviceId.slice(0, 6)}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap shrink-0">
                          {!approved && (
                            <button
                              type="button"
                              onClick={() => onSetSubmissionStatus(sub.id, 'approved')}
                              className="min-h-[38px] px-3.5 rounded-xl text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve</span>
                            </button>
                          )}
                          {!rejected && (
                            <button
                              type="button"
                              onClick={() => onSetSubmissionStatus(sub.id, 'rejected')}
                              className="min-h-[38px] px-3 rounded-xl text-[12.5px] font-bold cursor-pointer bg-[var(--surface-soft)] border border-[var(--border-hairline)] text-[var(--text-secondary)] hover:text-rose-600"
                            >
                              {approved ? 'Revoke' : 'Reject'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onDeleteSubmission(sub.id)}
                            aria-label="Delete submission"
                            className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Student Accounts */}
            <section className="lg:col-span-5 space-y-3">
              <h2 className="text-[18px] font-bold text-[var(--text-primary)]">
                Student Accounts ({accounts.length})
              </h2>

              {accounts.length === 0 ? (
                <div className="card-elevated rounded-[24px] p-8 text-center text-[var(--text-secondary)] text-[14px]">
                  No registered student accounts yet.
                </div>
              ) : (
                <div className="card-elevated rounded-[24px] divide-y divide-[var(--border-hairline)] overflow-hidden">
                  {accounts.map((acc) => {
                    const isApproved = acc.approvalStatus === 'approved' || acc.verified;
                    return (
                      <div
                        key={acc.username}
                        className="p-4 flex flex-col gap-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[14.5px] font-bold text-[var(--text-primary)] truncate flex items-center gap-2">
                              <span className="truncate">{acc.username}</span>
                              {isAccountOnline(acc) && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[9.5px] font-extrabold uppercase tracking-[0.06em] text-emerald-600 dark:text-emerald-400 shrink-0">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                  Online
                                </span>
                              )}
                            </p>
                            <p className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                              {acc.mobileNumber || 'No number yet'} ·{' '}
                              <span
                                className={
                                  isApproved
                                    ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                                    : acc.approvalStatus === 'rejected'
                                    ? 'text-rose-600 dark:text-rose-400 font-semibold'
                                    : 'text-amber-600 dark:text-amber-400 font-semibold'
                                }
                              >
                                {isApproved
                                  ? 'Approved'
                                  : acc.approvalStatus === 'rejected'
                                  ? 'Rejected'
                                  : acc.approvalStatus === 'pending'
                                  ? 'Pending'
                                  : 'Unpaid'}
                              </span>
                            </p>
                            <p className="mt-0.5 text-[11px] text-[var(--text-muted)] inline-flex items-center gap-1">
                              <Smartphone className="w-3 h-3" />
                              <span>
                                {acc.deviceId
                                  ? `Locked: ${acc.deviceId.slice(0, 8)}…`
                                  : 'No device bound'}
                              </span>
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => onDeleteStudent(acc.username)}
                            aria-label={`Remove ${acc.username}`}
                            className="w-8 h-8 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() =>
                              onSetStudentStatus(
                                acc.username,
                                isApproved ? 'rejected' : 'approved'
                              )
                            }
                            className="px-3 py-1.5 rounded-lg text-[11.5px] font-bold cursor-pointer border border-[var(--border-hairline)] bg-[var(--surface-soft)] text-[var(--text-primary)]"
                          >
                            {isApproved ? 'Revoke Access' : 'Approve Access'}
                          </button>

                          {acc.deviceId && (
                            <button
                              type="button"
                              onClick={() => onResetStudentDevice(acc.username)}
                              className="px-3 py-1.5 rounded-lg text-[11.5px] font-bold cursor-pointer bg-sky-500/12 text-sky-600 dark:text-sky-400"
                            >
                              Reset Device
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* BATCHES & HIDDEN LINKS TAB */}
        {tab === 'batches' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Add Batch Form */}
            <form
              onSubmit={handleCreateBatch}
              className="lg:col-span-5 card-elevated rounded-[26px] p-5 space-y-3.5"
            >
              <h2 className="text-[18px] font-bold text-[var(--text-primary)]">
                Add New Item to Any Section
              </h2>
              <div>
                <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1">
                  Section
                </label>
                <select
                  value={newSection}
                  onChange={(e) => setNewSection(e.target.value as BatchSection)}
                  className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2.5 text-[13.5px] font-semibold text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                >
                  {PORTAL_SECTIONS.map((sec) => (
                    <option key={sec.id} value={sec.id}>
                      {sec.label}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Name (e.g. PHYSICS W, Daily CA, Live Match)"
                className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
              <input
                type="text"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                placeholder="Short subtitle (e.g. Protected Hidden View)"
                className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
              />
              <div className="grid grid-cols-3 gap-2.5">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as BatchItem['category'])}
                  className="col-span-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-2.5 py-2.5 text-[13px] text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="General">General</option>
                  <option value="Boards">Boards</option>
                  <option value="SSC & Railways">SSC</option>
                  <option value="UPSC & State">UPSC</option>
                  <option value="JEE & NEET">JEE/NEET</option>
                </select>
                <select
                  value={newBadge}
                  onChange={(e) => setNewBadge(e.target.value as BatchBadge)}
                  className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-2.5 py-2.5 text-[13px] text-[var(--text-primary)] focus:outline-none"
                >
                  <option value="VIP">VIP</option>
                  <option value="HOT">HOT</option>
                  <option value="NEW">NEW</option>
                  <option value="PRO">PRO</option>
                </select>
                <select
                  value={newServers}
                  onChange={(e) => setNewServers(Number(e.target.value))}
                  className="rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-2.5 py-2.5 text-[13px] text-[var(--text-primary)] focus:outline-none"
                >
                  <option value={1}>1 Server</option>
                  <option value={2}>2 Servers</option>
                </select>
              </div>
              <input
                type="url"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="https://... (hidden inside protected server viewer)"
                className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
              />
              <input
                type="url"
                value={newThumbUrl}
                onChange={(e) => setNewThumbUrl(e.target.value)}
                placeholder="Optional thumbnail image URL (https://...)"
                className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[13.5px] text-[var(--text-primary)] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full min-h-[48px] rounded-2xl font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
              >
                <Plus className="w-4 h-4" />
                <span>Add to Section</span>
              </button>
            </form>

            {/* Existing Batches List */}
            <section className="lg:col-span-7 space-y-3">
              <div className="card-elevated rounded-2xl px-4 py-2.5 flex items-center gap-2.5">
                <Search className="w-4 h-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={batchSearch}
                  onChange={(e) => setBatchSearch(e.target.value)}
                  placeholder="Search batches…"
                  className="w-full bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>

              <div className="space-y-2.5">
                {filteredBatches.map((b) => {
                  const isEditing = editingId === b.id;
                  return (
                    <div
                      key={b.id}
                      className="card-elevated rounded-2xl p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[14.5px] font-bold text-[var(--text-primary)] truncate">
                            {b.name}
                          </p>
                          <p className="text-[12px] text-[var(--text-secondary)]">
                            {(PORTAL_SECTIONS.find((s) => s.id === (b.section || 'apps'))?.label ||
                              'Apps')}{' '}
                            · {b.hiddenUrl ? 'Hidden URL active' : 'Built-in view'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(isEditing ? null : b.id);
                              setEditingUrl(b.hiddenUrl || '');
                            }}
                            className="px-3 py-1.5 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] text-[12px] font-semibold text-[var(--text-primary)] cursor-pointer"
                          >
                            {isEditing ? 'Cancel' : b.hiddenUrl ? 'Edit Link' : 'Set Link'}
                          </button>
                          {b.id.startsWith('custom-') && (
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteBatch(b.id);
                                onNotify(`Removed ${b.name}`);
                              }}
                              aria-label={`Delete ${b.name}`}
                              className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {isEditing && (
                        <div className="flex items-center gap-2">
                          <input
                            type="url"
                            value={editingUrl}
                            onChange={(e) => setEditingUrl(e.target.value)}
                            placeholder="https://... (hidden URL)"
                            className="flex-1 rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3 py-2 text-[13px] text-[var(--text-primary)] focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateBatchUrl(b.id, editingUrl.trim());
                              setEditingId(null);
                              onNotify(`Updated hidden link for ${b.name}`);
                            }}
                            className="px-3.5 py-2 rounded-xl text-[12.5px] font-bold cursor-pointer"
                            style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
                          >
                            Save
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* COMMUNITY & PAYMENT QR TAB */}
        {tab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* QR Code Config */}
            <section className="card-elevated rounded-[26px] p-5 sm:p-6 space-y-4">
              <h2 className="text-[18px] font-bold text-[var(--text-primary)]">
                Payment QR Settings
              </h2>

              <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-5 flex flex-col items-center text-center">
                {draft.qrImageDataUrl ? (
                  <img
                    src={draft.qrImageDataUrl}
                    alt="Payment QR Code"
                    className="w-44 h-44 object-contain rounded-xl bg-white p-2 border border-[var(--border-hairline)]"
                  />
                ) : (
                  <div className="w-44 h-44 rounded-xl bg-white border border-dashed border-[var(--border-hairline)] flex flex-col items-center justify-center text-[var(--text-muted)] text-[12px] p-3">
                    <QrCode className="w-10 h-10 mb-2 opacity-60" />
                    <span>Default QR active</span>
                  </div>
                )}

                <input
                  ref={qrInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleQrUpload}
                  className="hidden"
                />
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => qrInputRef.current?.click()}
                    className="px-4 py-2 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[13px] font-semibold text-[var(--text-primary)] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4" />
                    <span>Upload QR</span>
                  </button>
                  {draft.qrImageDataUrl && (
                    <button
                      type="button"
                      onClick={() => setDraft((p) => ({ ...p, qrImageDataUrl: '' }))}
                      className="px-3 py-2 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 text-[13px] font-semibold cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1.5">
                  Amount Label
                </label>
                <input
                  type="text"
                  value={draft.amountLabel}
                  onChange={(e) => setDraft((p) => ({ ...p, amountLabel: e.target.value }))}
                  placeholder="e.g. ₹199 One-time Access"
                  className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1.5">
                  UPI Instructions
                </label>
                <input
                  type="text"
                  value={draft.upiLabel}
                  onChange={(e) => setDraft((p) => ({ ...p, upiLabel: e.target.value }))}
                  placeholder="Scan with any UPI app to pay"
                  className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onSaveConfig(draft);
                  onNotify('QR settings saved');
                }}
                className="w-full min-h-[48px] rounded-2xl font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
              >
                <Check className="w-4 h-4" />
                <span>Save QR Settings</span>
              </button>
            </section>

            {/* Community Links & Popup Override */}
            <section className="card-elevated rounded-[26px] p-5 sm:p-6 space-y-4">
              <h2 className="text-[18px] font-bold text-[var(--text-primary)]">
                Community &amp; Popup Block
              </h2>

              <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[14px] font-bold text-[var(--text-primary)]">
                    Block 3rd-party community popups
                  </p>
                  <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
                    Replace with your Khatu Shyam learning popup
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({
                      ...p,
                      blockCommunityPopups: !p.blockCommunityPopups,
                    }))
                  }
                  className={`px-3.5 py-1.5 rounded-full text-[12px] font-bold cursor-pointer shrink-0 ${
                    draft.blockCommunityPopups
                      ? 'bg-emerald-500 text-white'
                      : 'bg-[var(--surface-card)] border border-[var(--border-hairline)] text-[var(--text-secondary)]'
                  }`}
                >
                  {draft.blockCommunityPopups ? 'ON' : 'OFF'}
                </button>
              </div>

              <div>
                <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1.5">
                  Community Display Name
                </label>
                <input
                  type="text"
                  value={draft.communityTitle}
                  onChange={(e) => setDraft((p) => ({ ...p, communityTitle: e.target.value }))}
                  className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1.5">
                  Your Telegram Link
                </label>
                <input
                  type="url"
                  value={draft.telegramLink}
                  onChange={(e) => setDraft((p) => ({ ...p, telegramLink: e.target.value }))}
                  placeholder="https://t.me/your_channel"
                  className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1.5">
                  Your WhatsApp Channel Link
                </label>
                <input
                  type="url"
                  value={draft.whatsappLink}
                  onChange={(e) => setDraft((p) => ({ ...p, whatsappLink: e.target.value }))}
                  placeholder="https://whatsapp.com/channel/..."
                  className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-1.5">
                  Your YouTube Channel Link
                </label>
                <input
                  type="url"
                  value={draft.youtubeLink}
                  onChange={(e) => setDraft((p) => ({ ...p, youtubeLink: e.target.value }))}
                  placeholder="https://youtube.com/@your_channel"
                  className="w-full rounded-xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onSaveConfig(draft);
                  onNotify('Community settings saved');
                }}
                className="w-full min-h-[48px] rounded-2xl font-bold text-[14px] inline-flex items-center justify-center gap-2 cursor-pointer"
                style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
              >
                <Check className="w-4 h-4" />
                <span>Save Community Links</span>
              </button>
            </section>
          </div>
        )}
      </main>

      {/* Full-size Screenshot Lightbox */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="w-full max-w-md bg-[var(--surface-card)] rounded-[26px] overflow-hidden shadow-2xl border border-[var(--border-hairline)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[14.5px] font-bold text-[var(--text-primary)] truncate">
                  {previewImage.fullName}
                </p>
                <p className="text-[12px] text-[var(--text-secondary)] tabular-nums">
                  {previewImage.mobileNumber} · @{previewImage.username}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="w-9 h-9 rounded-xl bg-[var(--surface-soft)] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 bg-black/5">
              <img
                src={previewImage.screenshotDataUrl}
                alt={`Payment proof from ${previewImage.fullName}`}
                className="w-full max-h-[70vh] object-contain rounded-xl bg-white"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
