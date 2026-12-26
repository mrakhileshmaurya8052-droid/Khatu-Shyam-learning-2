import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Clock,
  Home,
  User,
  X,
} from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { ApprovalPendingScreen } from './components/ApprovalPendingScreen';
import { AuthFlow } from './components/AuthFlow';
import { BrandLogo } from './components/BrandLogo';
import { CommunityPopup } from './components/CommunityPopup';
import { HomePortal } from './components/HomePortal';
import { PaymentVerification } from './components/PaymentVerification';
import { ServerPickerSheet } from './components/ServerPickerSheet';
import { ServerViewer } from './components/ServerViewer';
import {
  HelpSheet,
  SocialInfoSheet,
  TelegramSheet,
} from './components/Sheets';
import { SplashScreen } from './components/SplashScreen';
import { OwnerTab, SoonTab } from './components/TabViews';
import { BATCHES } from './data/batches';
import type {
  AccentTheme,
  AppScreen,
  BatchBadge,
  BatchItem,
  BatchSection,
  LiveStats,
  MainTab,
  PaymentSubmission,
  PortalConfig,
  StudentAccount,
} from './types';

const STORAGE_KEYS = {
  currentUser: 'ks_learning_user',
  deviceId: 'ks_learning_device_id',
  favourites: 'ks_learning_favourites',
  unlocked: 'ks_learning_unlocked',
  accent: 'ks_learning_accent',
  dark: 'ks_learning_dark',
  adminToken: 'ks_learning_admin_token',
};

const DEFAULT_PORTAL_CONFIG: PortalConfig = {
  qrImageDataUrl: '',
  upiLabel: 'Scan with any UPI app to pay',
  amountLabel: 'Khatu Shyam learning Portal Access',
  telegramLink: '',
  whatsappLink: '',
  youtubeLink: '',
  communityTitle: 'Khatu Shyam learning',
  blockCommunityPopups: true,
  firstPageLogoUrl: '',
  topLeftBadgeText: 'KHATU SHYAM SINGLE BATCH',
  topLeftBadgeUrl: '',
  topRightOfferText: 'LIMITED OFFER',
  announcements: [
    'Welcome to Khatu Shyam Learning! All VIP batches & study apps are live.',
    'Pay once via QR & submit screenshot — access unlocks right after admin approval.',
    '1 Device = 1 Mobile Number protection is active for your account safety.',
  ],
  welcomeLabel: 'WELCOME TO',
  brandTitle: 'Khatu Shyam Learning',
  tagline: 'Education Must Be Free For Everyone',
  activeMembersText: '123 ACTIVE MEMBERS',
  telegramBannerText: 'Join our Telegram channel',
  unlockCode: 'POOJA8528',
  requireUnlockCode: false,
  checkStatusTitle: 'CHECK MY STATUS',
  checkStatusSubtitle: 'Track your approval instantly',
  demoLabel: 'DEMO',
  demoUrl: '',
  referLabel: 'Refer & Earn ₹50',
  referMessage: 'Join Khatu Shyam Learning! Unlock VIP study batches, notes & live classes.',
  installLabel: 'INSTALL APP',
  installUrl: '',
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed === null || parsed === undefined ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}

function writeJSON(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors in restricted environments
  }
}

function getOrCreateDeviceId(): string {
  try {
    const existing = window.localStorage.getItem(STORAGE_KEYS.deviceId);
    if (existing && existing.length >= 8) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(STORAGE_KEYS.deviceId, generated);
    return generated;
  } catch {
    return `dev-session-${Math.random().toString(36).slice(2, 12)}`;
  }
}

function clearLegacyAdminSession(): void {
  try {
    window.sessionStorage.removeItem(STORAGE_KEYS.adminToken);
  } catch {
    // ignore
  }
}

function isAdminRoute(): boolean {
  try {
    return (
      window.location.pathname.toLowerCase().endsWith('/admin') ||
      window.location.hash.toLowerCase() === '#admin'
    );
  } catch {
    return false;
  }
}

function screenForAccount(acc: StudentAccount | null): AppScreen {
  if (!acc) return 'welcome';
  const status = acc.approvalStatus || (acc.verified ? 'approved' : 'unpaid');
  if (status === 'approved') return 'main';
  if (status === 'pending' || status === 'rejected') return 'pending';
  return 'payment';
}

function launchExternalUrl(url: string, label: string, notify: (m: string) => void) {
  const clean = url.trim();
  if (!clean) {
    notify(`${label} link is not configured yet`);
    return;
  }
  try {
    const parsed = new URL(clean.startsWith('http') ? clean : `https://${clean}`);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      notify(`Invalid ${label} link`);
      return;
    }
    const anchor = document.createElement('a');
    anchor.href = parsed.toString();
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    notify(`Opening Khatu Shyam learning ${label}`);
  } catch {
    notify(`Invalid ${label} link`);
  }
}

export default function App() {
  const [deviceId] = useState<string>(() => getOrCreateDeviceId());
  const [currentUser, setCurrentUser] = useState<StudentAccount | null>(() => {
    const raw = readJSON<unknown>(STORAGE_KEYS.currentUser, null);
    if (
      raw &&
      typeof raw === 'object' &&
      typeof (raw as StudentAccount).username === 'string' &&
      (raw as StudentAccount).username.trim().length > 0
    ) {
      return raw as StudentAccount;
    }
    return null;
  });
  const [favourites, setFavourites] = useState<string[]>(() =>
    readJSON<string[]>(STORAGE_KEYS.favourites, [])
  );
  const [unlockedIds, setUnlockedIds] = useState<string[]>(() =>
    readJSON<string[]>(STORAGE_KEYS.unlocked, [])
  );
  const [accent, setAccent] = useState<AccentTheme>(() =>
    readJSON<AccentTheme>(STORAGE_KEYS.accent, 'crimson')
  );
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    readJSON<boolean>(STORAGE_KEYS.dark, false)
  );

  // Server-backed shared state
  const [portalConfig, setPortalConfig] = useState<PortalConfig>(DEFAULT_PORTAL_CONFIG);
  const [customBatches, setCustomBatches] = useState<BatchItem[]>([]);
  const [urlOverrides, setUrlOverrides] = useState<Record<string, string>>({});
  const [liveStats, setLiveStats] = useState<LiveStats>({
    onlineCount: 1,
    totalMembers: 0,
    approvedMembers: 0,
    pendingMembers: 0,
    onlineUsernames: [],
    onlineDeviceIds: [],
    updatedAt: new Date().toISOString(),
  });

  // Admin-only server-backed state (kept strictly in memory, never persisted to browser storage)
  const [adminToken, setAdminToken] = useState<string>('');
  const [adminAccounts, setAdminAccounts] = useState<StudentAccount[]>([]);
  const [adminSubmissions, setAdminSubmissions] = useState<PaymentSubmission[]>([]);

  const [screen, setScreen] = useState<AppScreen>(() =>
    isAdminRoute() ? 'admin' : 'splash'
  );
  const [activeTab, setActiveTab] = useState<MainTab>('home');
  const [communityOpen, setCommunityOpen] = useState(false);
  const [hasShownCommunity, setHasShownCommunity] = useState(false);
  const [telegramOpen, setTelegramOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [socialPlatform, setSocialPlatform] = useState<'youtube' | 'whatsapp' | null>(null);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [pickerBatch, setPickerBatch] = useState<BatchItem | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<BatchItem | null>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [prefillMobile, setPrefillMobile] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Refs to read fresh values inside SSE listeners without churning connections
  const screenRef = useRef(screen);
  const currentUserRef = useRef(currentUser);
  const announcementsHashRef = useRef<string | null>(null);
  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);
  useEffect(() => {
    currentUserRef.current = currentUser;
  }, [currentUser]);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Listen to hash changes for #admin navigation
  useEffect(() => {
    const onHash = () => {
      if (window.location.hash.toLowerCase() === '#admin') {
        setScreen('admin');
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  // Clear any legacy stored admin token & apply lightweight anti-copy / anti-tamper protection
  useEffect(() => {
    clearLegacyAdminSession();

    const isEditable = (target: EventTarget | null): boolean => {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
    };

    const onContextMenu = (e: MouseEvent) => {
      if (!isEditable(e.target)) e.preventDefault();
    };
    const onDragStart = (e: DragEvent) => {
      if (e.target instanceof HTMLImageElement) e.preventDefault();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditable(e.target)) return;
      const key = e.key.toLowerCase();
      const mod = e.ctrlKey || e.metaKey;
      if (
        e.key === 'F12' ||
        (mod && (key === 's' || key === 'u')) ||
        (mod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c'))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', onContextMenu);
    document.addEventListener('dragstart', onDragStart);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('contextmenu', onContextMenu);
      document.removeEventListener('dragstart', onDragStart);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Theme & Dark Mode classes
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-accent', accent);
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    writeJSON(STORAGE_KEYS.accent, accent);
    writeJSON(STORAGE_KEYS.dark, darkMode);
  }, [accent, darkMode]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.currentUser, currentUser);
  }, [currentUser]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.favourites, favourites);
  }, [favourites]);

  useEffect(() => {
    writeJSON(STORAGE_KEYS.unlocked, unlockedIds);
  }, [unlockedIds]);

  const fetchPublicPortal = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ deviceId });
      if (currentUserRef.current?.username) {
        qs.set('username', currentUserRef.current.username);
      }
      const res = await fetch(`/api/portal/public?${qs.toString()}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        ok?: boolean;
        portalConfig?: PortalConfig;
        customBatches?: BatchItem[];
        urlOverrides?: Record<string, string>;
        liveStats?: LiveStats;
      };
      if (data.portalConfig) setPortalConfig({ ...DEFAULT_PORTAL_CONFIG, ...data.portalConfig });
      if (Array.isArray(data.customBatches)) setCustomBatches(data.customBatches);
      if (data.urlOverrides) setUrlOverrides(data.urlOverrides);
      if (data.liveStats) {
        setLiveStats((prev) => ({
          ...prev,
          ...data.liveStats,
          // Keep admin-only presence lists if already loaded
          onlineUsernames: data.liveStats?.onlineUsernames ?? prev.onlineUsernames,
          onlineDeviceIds: data.liveStats?.onlineDeviceIds ?? prev.onlineDeviceIds,
        }));
      }
    } catch {
      // keep existing state if offline briefly
    }
  }, [deviceId]);

  const fetchAdminOverview = useCallback(
    async (tok?: string) => {
      const activeTok = tok ?? adminToken;
      if (!activeTok) return;
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${activeTok}` },
        });
        if (res.status === 401) {
          setAdminToken('');
          return;
        }
        if (!res.ok) return;
        const data = (await res.json()) as {
          accounts?: StudentAccount[];
          submissions?: PaymentSubmission[];
          portalConfig?: PortalConfig;
          customBatches?: BatchItem[];
          urlOverrides?: Record<string, string>;
          liveStats?: LiveStats;
        };
        if (Array.isArray(data.accounts)) setAdminAccounts(data.accounts);
        if (Array.isArray(data.submissions)) setAdminSubmissions(data.submissions);
        if (data.portalConfig) setPortalConfig({ ...DEFAULT_PORTAL_CONFIG, ...data.portalConfig });
        if (Array.isArray(data.customBatches)) setCustomBatches(data.customBatches);
        if (data.urlOverrides) setUrlOverrides(data.urlOverrides);
        if (data.liveStats) setLiveStats(data.liveStats);
      } catch {
        // ignore transient error
      }
    },
    [adminToken]
  );

  // Initial public config sync
  useEffect(() => {
    void fetchPublicPortal();
  }, [fetchPublicPortal]);

  // Sync admin dashboard whenever entering admin screen with valid token
  useEffect(() => {
    if (screen === 'admin' && adminToken) {
      void fetchAdminOverview(adminToken);
    }
  }, [screen, adminToken, fetchAdminOverview]);

  // Check student's live approval status & 1-device lock against server
  const refreshStudentStatus = useCallback(
    async (silent = false) => {
      if (!currentUser) return;
      if (!silent) setIsCheckingStatus(true);
      try {
        const qs = new URLSearchParams({
          username: currentUser.username,
          deviceId,
        });
        const res = await fetch(`/api/auth/status?${qs.toString()}`);
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          account?: StudentAccount;
          deviceMismatch?: boolean;
          error?: string;
        };

        if (res.status === 404 || data.deviceMismatch) {
          setCurrentUser(null);
          setScreen('welcome');
          showToast(
            data.error || 'Account removed or locked to another device. Please sign in again.'
          );
          return;
        }
        if (res.ok && data.account) {
          setCurrentUser(data.account);
          if (screen !== 'admin') {
            const target = screenForAccount(data.account);
            if (target === 'main' && screen !== 'main') {
              showToast('Approved! Welcome to Khatu Shyam learning');
            }
            if (target === 'pending' && screen === 'main') {
              showToast('Access revoked by admin');
            }
            setScreen(target);
          }
          if (!silent) {
            if (data.account.approvalStatus === 'approved') {
              showToast('Approved! Opening app');
            } else if (data.account.approvalStatus === 'rejected') {
              showToast('Payment declined — please resubmit');
            } else {
              showToast('Still waiting for admin approval');
            }
          }
        }
      } catch {
        if (!silent) showToast('Unable to check status right now');
      } finally {
        if (!silent) setIsCheckingStatus(false);
      }
    },
    [currentUser, deviceId, screen, showToast]
  );

  // Reliable real-time HTTP live sync for portal config, notifications, batches, live online members & approval status
  // Uses short stateless JSON requests (zero stalled SSE streams in preview iframes or mobile proxies)
  useEffect(() => {
    let inFlight = false;

    const tick = async () => {
      if (inFlight || document.visibilityState !== 'visible') return;
      inFlight = true;
      try {
        const qs = new URLSearchParams({ deviceId });
        const user = currentUserRef.current;
        if (user?.username) {
          qs.set('username', user.username);
        }
        const res = await fetch(`/api/portal/public?${qs.toString()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            portalConfig?: PortalConfig;
            customBatches?: BatchItem[];
            urlOverrides?: Record<string, string>;
            liveStats?: LiveStats;
          };
          if (data.portalConfig) {
            const merged = { ...DEFAULT_PORTAL_CONFIG, ...data.portalConfig };
            const nextHash = JSON.stringify(merged.announcements || []);
            if (
              announcementsHashRef.current !== null &&
              announcementsHashRef.current !== nextHash &&
              (merged.announcements || []).length > 0 &&
              screenRef.current !== 'admin'
            ) {
              showToast('New notification received!');
            }
            announcementsHashRef.current = nextHash;
            setPortalConfig(merged);
          }
          if (Array.isArray(data.customBatches)) setCustomBatches(data.customBatches);
          if (data.urlOverrides) setUrlOverrides(data.urlOverrides);
          if (data.liveStats) {
            setLiveStats((prev) => ({
              ...prev,
              ...data.liveStats,
              onlineUsernames: data.liveStats?.onlineUsernames ?? prev.onlineUsernames,
              onlineDeviceIds: data.liveStats?.onlineDeviceIds ?? prev.onlineDeviceIds,
            }));
          }
        }

        // Real-time approval/revocation/device-lock check for signed-in students
        if (user && screenRef.current !== 'admin' && screenRef.current !== 'splash') {
          const statusQs = new URLSearchParams({
            username: user.username,
            deviceId,
          });
          const stRes = await fetch(`/api/auth/status?${statusQs.toString()}`, {
            cache: 'no-store',
          });
          const stData = (await stRes.json().catch(() => ({}))) as {
            account?: StudentAccount;
            deviceMismatch?: boolean;
            error?: string;
          };
          if (stRes.status === 404 || stData.deviceMismatch) {
            setCurrentUser(null);
            setScreen('welcome');
            showToast(
              stData.error || 'Account removed or locked to another device. Please verify again.'
            );
          } else if (stRes.ok && stData.account) {
            const prevStatus = currentUserRef.current?.approvalStatus;
            setCurrentUser(stData.account);
            const target = screenForAccount(stData.account);
            if (target === 'main' && prevStatus !== 'approved') {
              showToast('Approved! Welcome to Khatu Shyam learning');
            } else if (target === 'pending' && prevStatus === 'approved') {
              showToast('Access updated by admin');
            }
            setScreen(target);
          }
        }
      } catch {
        // ignore transient offline hiccups
      } finally {
        inFlight = false;
      }
    };

    const timer = window.setInterval(() => {
      void tick();
    }, 2500);

    const onFocusOrOnline = () => {
      void tick();
    };
    window.addEventListener('online', onFocusOrOnline);
    window.addEventListener('focus', onFocusOrOnline);
    document.addEventListener('visibilitychange', onFocusOrOnline);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', onFocusOrOnline);
      window.removeEventListener('focus', onFocusOrOnline);
      document.removeEventListener('visibilitychange', onFocusOrOnline);
    };
  }, [deviceId, showToast]);

  // Real-time live sync for Admin Panel (new payments, online members, approvals across tabs)
  useEffect(() => {
    if (screen !== 'admin' || !adminToken) return;
    let inFlight = false;

    const tickAdmin = async () => {
      if (inFlight || document.visibilityState !== 'visible') return;
      inFlight = true;
      try {
        await fetchAdminOverview(adminToken);
      } finally {
        inFlight = false;
      }
    };

    const timer = window.setInterval(() => {
      void tickAdmin();
    }, 2500);

    const onFocus = () => {
      void tickAdmin();
    };
    window.addEventListener('online', onFocus);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onFocus);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('online', onFocus);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onFocus);
    };
  }, [screen, adminToken, fetchAdminOverview]);

  // Show Join Our Community popup once when approved student enters Home (matching recording 00:04-00:05)
  useEffect(() => {
    if (
      screen === 'main' &&
      currentUser?.approvalStatus === 'approved' &&
      !hasShownCommunity
    ) {
      setHasShownCommunity(true);
      const t = window.setTimeout(() => setCommunityOpen(true), 250);
      return () => window.clearTimeout(t);
    }
  }, [screen, currentUser, hasShownCommunity]);

  const handleSplashFinish = useCallback(() => {
    if (!currentUser) {
      setScreen('welcome');
      return;
    }
    setScreen(screenForAccount(currentUser));
    void refreshStudentStatus(true);
  }, [currentUser, refreshStudentStatus]);

  const handleStartRegister = (mobile?: string) => {
    setPrefillMobile(mobile || '');
    setScreen('payment');
  };

  const handleVerifyUnlock = async (
    code: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/verify-unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        return {
          ok: false,
          error: data.error || 'Invalid unlock code. Please check with Khatu Shyam Learning.',
        };
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to verify unlock code right now.' };
    }
  };

  const handleOpenDemo = () => {
    const cleanUrl = (portalConfig.demoUrl || '').trim();
    if (!cleanUrl) {
      showToast('Demo preview is not available right now');
      return;
    }
    setSelectedBatch({
      id: 'firstpage-demo-preview',
      name: portalConfig.demoLabel || 'DEMO',
      shortTag: 'DEMO',
      section: 'apps',
      category: 'General',
      badge: 'VIP',
      status: 'DEMO',
      rating: '5.0',
      students: 'Preview',
      servers: 1,
      description: 'Official Khatu Shyam Learning Demo Preview',
      hiddenUrl: cleanUrl,
      iconStyle: 'khatu-core',
      subjects: [
        {
          name: 'Demo Preview',
          lecturesCount: 1,
          notesCount: 1,
          lessons: [
            {
              id: 'demo-l1',
              title: 'Khatu Shyam Learning — Demo Overview',
              duration: 'Preview',
              type: 'Video',
              date: 'Live',
            },
          ],
        },
      ],
    });
  };

  const handleCheckNumber = async (
    mobileNumber: string
  ): Promise<{ ok: boolean; notFound?: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/auth/check-number', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobileNumber, deviceId }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        account?: StudentAccount;
        notFound?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.account) {
        return {
          ok: false,
          notFound: Boolean(data.notFound),
          error: data.error || 'Could not verify this mobile number.',
        };
      }
      setCurrentUser(data.account);
      setActiveTab('home');
      const nextScreen = screenForAccount(data.account);
      setScreen(nextScreen);
      if (nextScreen === 'main') {
        showToast('Approved! Opening Khatu Shyam learning');
      } else if (nextScreen === 'pending') {
        showToast(
          data.account.approvalStatus === 'rejected'
            ? 'Payment declined — please resubmit'
            : 'Waiting for admin approval'
        );
      } else {
        showToast('Please complete payment verification');
      }
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to connect to server.' };
    }
  };

  const handlePaymentSubmit = async (
    payload: Omit<PaymentSubmission, 'id' | 'submittedAt'>
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/payments/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, deviceId }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        account?: StudentAccount;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.account) {
        return { ok: false, error: data.error || 'Could not submit payment.' };
      }
      setCurrentUser(data.account);
      setScreen('pending');
      showToast('Submitted! App will open after admin approval');
      return { ok: true };
    } catch {
      return { ok: false, error: 'Unable to connect to server.' };
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCommunityOpen(false);
    setHasShownCommunity(false);
    setScreen('welcome');
    showToast('Signed out');
  };

  // --- Admin Server Handlers ---
  const handleAdminAuthSuccess = useCallback(
    (token: string) => {
      setAdminToken(token);
      void fetchAdminOverview(token);
    },
    [fetchAdminOverview]
  );

  const handleAdminLogout = useCallback(() => {
    if (adminToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken('');
    clearLegacyAdminSession();
    showToast('Admin panel locked');
  }, [adminToken, showToast]);

  const handleSaveConfig = async (next: PortalConfig) => {
    setPortalConfig(next);
    if (!adminToken) return;
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ portalConfig: next }),
      });
      if (!res.ok) showToast('Failed to save settings on server');
    } catch {
      showToast('Unable to reach server');
    }
  };

  const syncBatchesToServer = async (
    nextCustom: BatchItem[],
    nextOverrides: Record<string, string>
  ) => {
    if (!adminToken) return;
    try {
      await fetch('/api/admin/batches', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ customBatches: nextCustom, urlOverrides: nextOverrides }),
      });
    } catch {
      showToast('Failed to sync batches');
    }
  };

  const handleAddBatch = (input: {
    name: string;
    shortTag: string;
    section: BatchSection;
    category: BatchItem['category'];
    badge: BatchBadge;
    servers: number;
    hiddenUrl: string;
    thumbnailUrl?: string;
  }) => {
    const id = `custom-${Date.now()}`;
    const newBatch: BatchItem = {
      id,
      name: input.name,
      shortTag: input.shortTag,
      section: input.section,
      category: input.category,
      badge: input.badge,
      status: 'LIVE',
      rating: '4.9',
      students: 'New',
      servers: input.servers,
      description: `${input.category} · Official Khatu Shyam learning Portal`,
      hiddenUrl: input.hiddenUrl,
      thumbnailUrl: input.thumbnailUrl,
      iconStyle: 'khatu-core',
      subjects: [
        {
          name: 'All Lectures & Notes',
          lecturesCount: 12,
          notesCount: 8,
          lessons: [
            {
              id: `${id}-l1`,
              title: `${input.name} — Orientation & Schedule`,
              duration: '40 min',
              type: 'Live',
              date: 'Today',
            },
          ],
        },
      ],
    };
    const nextCustom = [newBatch, ...customBatches];
    const nextOverrides = input.hiddenUrl
      ? { ...urlOverrides, [id]: input.hiddenUrl }
      : urlOverrides;
    setCustomBatches(nextCustom);
    setUrlOverrides(nextOverrides);
    void syncBatchesToServer(nextCustom, nextOverrides);
  };

  const handleUpdateBatchUrl = (batchId: string, hiddenUrl: string) => {
    const nextOverrides = { ...urlOverrides, [batchId]: hiddenUrl };
    setUrlOverrides(nextOverrides);
    void syncBatchesToServer(customBatches, nextOverrides);
  };

  const handleDeleteBatch = (batchId: string) => {
    const nextCustom = customBatches.filter((b) => b.id !== batchId);
    const nextOverrides = { ...urlOverrides };
    delete nextOverrides[batchId];
    setCustomBatches(nextCustom);
    setUrlOverrides(nextOverrides);
    setFavourites((prev) => prev.filter((id) => id !== batchId));
    void syncBatchesToServer(nextCustom, nextOverrides);
  };

  const handleSetSubmissionStatus = async (
    submissionId: string,
    status: 'approved' | 'pending' | 'rejected'
  ) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/submissions/${encodeURIComponent(submissionId)}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        await fetchAdminOverview();
        showToast(
          status === 'approved'
            ? 'Student approved! App unlocked on their device'
            : status === 'rejected'
            ? 'Payment rejected'
            : 'Marked pending'
        );
      }
    } catch {
      showToast('Failed to update status');
    }
  };

  const handleDeleteSubmission = async (submissionId: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/submissions/${encodeURIComponent(submissionId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await fetchAdminOverview();
        showToast('Submission deleted');
      }
    } catch {
      showToast('Failed to delete submission');
    }
  };

  const handleSetStudentStatus = async (
    username: string,
    status: 'approved' | 'pending' | 'rejected'
  ) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/students/${encodeURIComponent(username)}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ approvalStatus: status }),
      });
      if (res.ok) {
        await fetchAdminOverview();
        showToast(status === 'approved' ? `${username} approved` : `${username} access revoked`);
      }
    } catch {
      showToast('Failed to update student');
    }
  };

  const handleResetStudentDevice = async (username: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(
        `/api/admin/students/${encodeURIComponent(username)}/reset-device`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      if (res.ok) {
        await fetchAdminOverview();
        showToast(`Device reset for ${username}`);
      }
    } catch {
      showToast('Failed to reset device');
    }
  };

  const handleDeleteStudent = async (username: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/admin/students/${encodeURIComponent(username)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        await fetchAdminOverview();
        showToast(`${username} removed`);
      }
    } catch {
      showToast('Failed to delete student');
    }
  };

  const handleExitAdmin = () => {
    try {
      if (window.location.hash.toLowerCase() === '#admin') {
        window.history.replaceState(null, '', window.location.pathname);
      }
    } catch {
      // ignore
    }
    setScreen(screenForAccount(currentUser));
  };

  const handleToggleFavourite = (id: string) => {
    setFavourites((prev) => {
      const exists = prev.includes(id);
      const batch = allBatches.find((b) => b.id === id);
      if (exists) {
        showToast(batch ? `Removed ${batch.name} from Favourites` : 'Removed from Favourites');
        return prev.filter((item) => item !== id);
      }
      showToast(batch ? `Saved ${batch.name} to Favourites` : 'Saved to Favourites');
      return [...prev, id];
    });
  };

  const handleOpenBatch = (batch: BatchItem) => {
    setPickerBatch(batch);
  };

  const handleSelectServer = (batch: BatchItem) => {
    setPickerBatch(null);
    if (!unlockedIds.includes(batch.id)) {
      setUnlockedIds((prev) => [...prev, batch.id]);
    }
    setSelectedBatch(batch);
  };

  const handleSync = () => {
    void fetchPublicPortal().finally(() => {
      showToast(`Synced all ${allBatches.length} items across 10 sections`);
    });
  };

  const allBatches: BatchItem[] = [...customBatches, ...BATCHES].map((b) => ({
    ...b,
    section: b.section || 'apps',
    hiddenUrl: urlOverrides[b.id] !== undefined ? urlOverrides[b.id] : b.hiddenUrl,
  }));

  // Separate Admin Panel Screen (/admin or #admin only)
  if (screen === 'admin') {
    return (
      <>
        <AdminPanel
          token={adminToken}
          portalConfig={portalConfig}
          liveStats={liveStats}
          batches={allBatches}
          accounts={adminAccounts}
          submissions={adminSubmissions}
          onAuthSuccess={handleAdminAuthSuccess}
          onLogout={handleAdminLogout}
          onExit={handleExitAdmin}
          onSaveConfig={handleSaveConfig}
          onAddBatch={handleAddBatch}
          onUpdateBatchUrl={handleUpdateBatchUrl}
          onDeleteBatch={handleDeleteBatch}
          onSetSubmissionStatus={handleSetSubmissionStatus}
          onDeleteSubmission={handleDeleteSubmission}
          onSetStudentStatus={handleSetStudentStatus}
          onResetStudentDevice={handleResetStudentDevice}
          onDeleteStudent={handleDeleteStudent}
          onRefreshAdmin={() => {
            void fetchAdminOverview();
            showToast('Admin data refreshed');
          }}
          onNotify={showToast}
        />
        {toast && (
          <div
            className="fixed bottom-6 left-1/2 z-[60] px-5 py-2.5 rounded-full text-[13px] font-semibold shadow-xl animate-toast whitespace-nowrap"
            style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  // Screen 1: Splash Loading Screen
  if (screen === 'splash') {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  // Screen 2: Direct Payment QR + Screenshot Upload + Name/Number Registration (No Login Required!)
  if (screen === 'payment') {
    return (
      <>
        <PaymentVerification
          username={currentUser?.username}
          initialMobileNumber={prefillMobile || currentUser?.mobileNumber || ''}
          portalConfig={portalConfig}
          onBack={() =>
            setScreen(
              currentUser?.approvalStatus === 'rejected'
                ? 'pending'
                : currentUser?.approvalStatus === 'approved'
                ? 'main'
                : 'welcome'
            )
          }
          onSubmit={handlePaymentSubmit}
        />
        {toast && (
          <div
            className="fixed bottom-6 left-1/2 z-[60] px-5 py-2.5 rounded-full text-[13px] font-semibold shadow-xl animate-toast whitespace-nowrap"
            style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  // Screen 3: First Page — Screenshot-matched Golden Landing Portal (Admin Editable)
  if (screen === 'welcome' || screen === 'login' || screen === 'register' || !currentUser) {
    return (
      <>
        <AuthFlow
          portalConfig={portalConfig}
          liveStats={liveStats}
          onStartRegister={handleStartRegister}
          onVerifyUnlock={handleVerifyUnlock}
          onCheckNumber={handleCheckNumber}
          onOpenTelegram={() => launchExternalUrl(portalConfig.telegramLink, 'Telegram', showToast)}
          onOpenBadgeLink={(url, label) => launchExternalUrl(url, label, showToast)}
          onOpenDemo={handleOpenDemo}
          onNotify={showToast}
        />
        {selectedBatch && (
          <ServerViewer
            batch={selectedBatch}
            portalConfig={portalConfig}
            onBack={() => setSelectedBatch(null)}
            onNotify={showToast}
          />
        )}
        {toast && (
          <div
            className="fixed bottom-6 left-1/2 z-[60] px-5 py-2.5 rounded-full text-[13px] font-semibold shadow-xl animate-toast whitespace-nowrap border border-amber-400/30 bg-[#141008] text-amber-100"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  // Screen 5: Waiting for Admin Approval (blocks main app until explicitly approved!)
  if (screen === 'pending' || currentUser.approvalStatus !== 'approved') {
    return (
      <>
        <ApprovalPendingScreen
          account={currentUser}
          isChecking={isCheckingStatus}
          onCheckStatus={() => void refreshStudentStatus(false)}
          onResubmit={() => setScreen('payment')}
          onLogout={handleLogout}
        />
        {toast && (
          <div
            className="fixed bottom-6 left-1/2 z-[60] px-5 py-2.5 rounded-full text-[13px] font-semibold shadow-xl animate-toast whitespace-nowrap"
            style={{ backgroundColor: 'var(--cta-bg)', color: 'var(--cta-fg)' }}
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  const unlockedBatches = allBatches.filter((b) => unlockedIds.includes(b.id));

  // Main Portal Screen — Screenshot-matched dark glowing shell (ONLY accessible when Admin Approved!)
  return (
    <div className="min-h-screen flex flex-col ks-dark-canvas">
      {/* Top Bar matching Screenshot 2 verbatim + mobile-safe Notifications Bell */}
      <header className="sticky top-0 z-30 bg-[#040a14]/90 backdrop-blur-md border-b border-white/6">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-[60px] flex items-center justify-between gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
          >
            <BrandLogo size={36} ring="gold" />
            <span className="font-sans font-extrabold text-[13.5px] sm:text-[17px] tracking-[0.05em] sm:tracking-[0.06em] text-white uppercase whitespace-nowrap truncate">
              KHATU SHYAM LEARNING
            </span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Notifications"
              title="Notifications"
              className="relative w-9 h-9 rounded-full border border-amber-400/50 bg-[#181205]/90 text-amber-200 flex items-center justify-center hover:border-amber-300 transition-colors cursor-pointer shrink-0 active:scale-95"
            >
              <Bell className="w-[17px] h-[17px]" />
              {(portalConfig.announcements || []).length > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-rose-500 ring-2 ring-[#040a14] text-white text-[9.5px] font-extrabold flex items-center justify-center tabular-nums leading-none">
                  {(portalConfig.announcements || []).length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleSync}
              aria-label="Sync portal"
              className="px-2.5 sm:px-3.5 py-1.5 rounded-full border border-emerald-400/50 bg-emerald-950/55 text-emerald-300 text-[10.5px] sm:text-[11px] font-extrabold tracking-[0.1em] uppercase inline-flex items-center gap-1.5 sm:gap-2 shrink-0 hover:bg-emerald-900/55 transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              <span className="tabular-nums">LIVE · {liveStats.onlineCount}</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 pt-3.5 pb-28">
        {activeTab === 'home' && (
          <HomePortal
            batches={allBatches}
            onOpenBatch={handleOpenBatch}
            onOpenTelegram={() => setTelegramOpen(true)}
          />
        )}

        {activeTab === 'owner' && (
          <OwnerTab
            user={currentUser}
            unlockedBatches={unlockedBatches}
            paymentsCount={1}
            onOpenPayment={() => setScreen('payment')}
            onOpenBatch={handleOpenBatch}
            onOpenTelegram={() => setTelegramOpen(true)}
            onOpenSocialInfo={(platform) => setSocialPlatform(platform)}
            onOpenHelp={() => setHelpOpen(true)}
            onRefreshAccount={() => void refreshStudentStatus(false)}
            onLogout={handleLogout}
          />
        )}

        {activeTab === 'soon' && (
          <SoonTab
            totalItems={allBatches.length}
            onSync={handleSync}
            onOpenTelegram={() => setTelegramOpen(true)}
            onGoHome={() => setActiveTab('home')}
          />
        )}
      </main>

      {/* Bottom Floating Pill Nav matching Screenshots 1 & 2 (HOME / OWNER / SOON) */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-3.5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-[440px] ks-bottom-pill rounded-[28px] p-1.5"
      >
        <div className="grid grid-cols-3 gap-1">
          {[
            { id: 'home' as const, label: 'HOME', icon: Home },
            { id: 'owner' as const, label: 'OWNER', icon: User },
            { id: 'soon' as const, label: 'SOON', icon: Clock },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[50px] rounded-[22px] flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-500/18 text-amber-300 border border-amber-400/35'
                    : 'text-slate-300/80 hover:text-white border border-transparent'
                }`}
              >
                <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.3 : 1.9} />
                <span className="text-[10px] font-extrabold tracking-[0.1em] whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Join Our Community Popup on Home Open matching recording 00:04-00:05 */}
      <CommunityPopup
        open={communityOpen}
        title={portalConfig.communityTitle || 'Khatu Shyam learning'}
        onClose={() => setCommunityOpen(false)}
        onTelegram={() => {
          setCommunityOpen(false);
          launchExternalUrl(portalConfig.telegramLink, 'Telegram', showToast);
        }}
        onWhatsApp={() => {
          setCommunityOpen(false);
          launchExternalUrl(portalConfig.whatsappLink, 'WhatsApp', showToast);
        }}
        onYouTube={() => {
          setCommunityOpen(false);
          launchExternalUrl(portalConfig.youtubeLink, 'YouTube', showToast);
        }}
      />

      {pickerBatch && (
        <ServerPickerSheet
          batch={pickerBatch}
          onClose={() => setPickerBatch(null)}
          onSelectServer={() => handleSelectServer(pickerBatch)}
        />
      )}

      {selectedBatch && (
        <ServerViewer
          batch={selectedBatch}
          portalConfig={portalConfig}
          onBack={() => setSelectedBatch(null)}
          onNotify={showToast}
        />
      )}

      <TelegramSheet
        open={telegramOpen}
        onClose={() => setTelegramOpen(false)}
        onJoin={() => {
          setTelegramOpen(false);
          launchExternalUrl(portalConfig.telegramLink, 'Telegram', showToast);
        }}
      />

      <HelpSheet
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        onOpenTelegram={() => setTelegramOpen(true)}
      />

      <SocialInfoSheet
        platform={socialPlatform}
        onClose={() => setSocialPlatform(null)}
        onConfirm={() => {
          const isYT = socialPlatform === 'youtube';
          setSocialPlatform(null);
          launchExternalUrl(
            isYT ? portalConfig.youtubeLink : portalConfig.whatsappLink,
            isYT ? 'YouTube' : 'WhatsApp',
            showToast
          );
        }}
      />

      {notificationsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/78 backdrop-blur-sm flex items-center justify-center px-5 animate-fade-in"
          onClick={() => setNotificationsOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[24px] p-5 bg-[#0c1424] border border-amber-400/35 shadow-2xl space-y-3 animate-slide-up"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[16px] font-extrabold text-amber-50 uppercase tracking-[0.06em] inline-flex items-center gap-2">
                <Bell className="w-4 h-4 text-amber-400" />
                <span>Notifications</span>
              </h2>
              <button
                type="button"
                onClick={() => setNotificationsOpen(false)}
                aria-label="Close notifications"
                className="w-8 h-8 rounded-full bg-white/8 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 max-h-[60vh] overflow-y-auto">
              {(portalConfig.announcements || []).length > 0 ? (
                (portalConfig.announcements || []).map((msg, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl p-3 bg-white/6 border border-white/10 text-[13px] text-amber-50/95 leading-relaxed"
                  >
                    {msg}
                  </div>
                ))
              ) : (
                <p className="text-[13px] text-slate-400 py-4 text-center">
                  No notifications right now.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div
          className="fixed bottom-24 left-1/2 z-[60] px-5 py-2.5 rounded-full text-[13px] font-semibold shadow-xl animate-toast whitespace-nowrap border border-white/15 bg-[#0f172a] text-white"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
