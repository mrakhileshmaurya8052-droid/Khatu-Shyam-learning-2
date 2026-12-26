import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Salted scrypt verifier (raw default admin code never shipped to client bundle)
const DEFAULT_ADMIN_SALT = 'ks_learning_admin_v1_salt';
const DEFAULT_ADMIN_HASH = '9f45f117e939dcd5bb45ec75123489227e8828d4f01fecbce95bcdbe54be410d';

const DATA_DIR = path.resolve(import.meta.dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

type ApprovalStatus = 'unpaid' | 'pending' | 'approved' | 'rejected';

interface StoredAccount {
  username: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
  approvalStatus: ApprovalStatus;
  mobileNumber: string;
  deviceId: string;
}

interface StoredSubmission {
  id: string;
  username: string;
  fullName: string;
  mobileNumber: string;
  deviceId: string;
  screenshotName: string;
  screenshotDataUrl: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

interface StoredPortalConfig {
  qrImageDataUrl: string;
  upiLabel: string;
  amountLabel: string;
  telegramLink: string;
  whatsappLink: string;
  youtubeLink: string;
  communityTitle: string;
  blockCommunityPopups: boolean;
  firstPageLogoUrl?: string;
  topLeftBadgeText?: string;
  topLeftBadgeUrl?: string;
  topRightOfferText?: string;
  announcements?: string[];
  welcomeLabel?: string;
  brandTitle?: string;
  tagline?: string;
  activeMembersText?: string;
  telegramBannerText?: string;
  unlockCode?: string;
  requireUnlockCode?: boolean;
  checkStatusTitle?: string;
  checkStatusSubtitle?: string;
  demoLabel?: string;
  demoUrl?: string;
  referLabel?: string;
  referMessage?: string;
  installLabel?: string;
  installUrl?: string;
}

interface StoreShape {
  accounts: StoredAccount[];
  submissions: StoredSubmission[];
  portalConfig: StoredPortalConfig;
  customBatches: unknown[];
  urlOverrides: Record<string, string>;
}

const DEFAULT_CONFIG: StoredPortalConfig = {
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

function createEmptyStore(): StoreShape {
  return {
    accounts: [],
    submissions: [],
    portalConfig: { ...DEFAULT_CONFIG },
    customBatches: [],
    urlOverrides: {},
  };
}

function loadStore(): StoreShape {
  try {
    if (!fs.existsSync(STORE_PATH)) return createEmptyStore();
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreShape>;
    return {
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : [],
      submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      portalConfig: { ...DEFAULT_CONFIG, ...(parsed.portalConfig || {}) },
      customBatches: Array.isArray(parsed.customBatches) ? parsed.customBatches : [],
      urlOverrides:
        parsed.urlOverrides && typeof parsed.urlOverrides === 'object' ? parsed.urlOverrides : {},
    };
  } catch {
    return createEmptyStore();
  }
}

function saveStore(store: StoreShape): void {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), 'utf8');
    fs.renameSync(tmpPath, STORE_PATH);
  } catch (err) {
    console.error('Failed to persist store:', err);
  }
}

let store = loadStore();

function hashPassword(password: string, salt?: string): { salt: string; hash: string } {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, usedSalt, 32).toString('hex');
  return { salt: usedSalt, hash };
}

function verifyPassword(password: string, salt: string, expectedHex: string): boolean {
  const candidate = crypto.scryptSync(password, salt, 32);
  const expected = Buffer.from(expectedHex, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function sanitizeAccount(acc: StoredAccount) {
  return {
    username: acc.username,
    createdAt: acc.createdAt,
    approvalStatus: acc.approvalStatus,
    verified: acc.approvalStatus === 'approved',
    mobileNumber: acc.mobileNumber || '',
    deviceId: acc.deviceId || '',
  };
}

function normalizePhone(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const digits = raw.replace(/\D/g, '');
  if (digits.length > 10 && digits.startsWith('91')) {
    return digits.slice(2, 12);
  }
  return digits.slice(0, 12);
}

// --- Admin Sessions & Brute-force Throttle ---
const adminSessions = new Map<string, number>();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function verifyAccessCode(inputCode: string): boolean {
  const configuredCode = process.env.ADMIN_ACCESS_CODE;
  if (configuredCode && configuredCode.trim().length > 0) {
    const a = Buffer.from(inputCode, 'utf8');
    const b = Buffer.from(configuredCode, 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const candidate = crypto.scryptSync(inputCode, DEFAULT_ADMIN_SALT, 32);
  const expected = Buffer.from(DEFAULT_ADMIN_HASH, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function getBearerToken(req: express.Request): string {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function isValidSession(token: string): boolean {
  if (!token) return false;
  const expiry = adminSessions.get(token);
  if (!expiry) return false;
  if (Date.now() > expiry) {
    adminSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  if (!isValidSession(getBearerToken(req))) {
    res.status(401).json({ ok: false, error: 'Admin authentication required.' });
    return;
  }
  next();
}

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '8mb' }));

// Global security headers (keeps framing allowed for preview embeds)
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
  }
  next();
});

// Block unauthorized external cross-origin API connections (allow same-origin app requests only)
app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  const hostHeader = String(req.headers['x-forwarded-host'] || req.headers.host || '')
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (origin && hostHeader) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (originHost !== hostHeader) {
        res.status(403).json({ ok: false, error: 'Cross-origin API access is blocked.' });
        return;
      }
    } catch {
      res.status(403).json({ ok: false, error: 'Invalid request origin.' });
      return;
    }
  }

  // Block browser CORS preflight from external domains
  if (req.method === 'OPTIONS') {
    res.status(403).end();
    return;
  }

  // Extra check for cross-site fetch metadata on mutating routes
  const secFetchSite = String(req.headers['sec-fetch-site'] || '').toLowerCase();
  if (
    secFetchSite === 'cross-site' &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)
  ) {
    res.status(403).json({ ok: false, error: 'External API requests are not permitted.' });
    return;
  }

  next();
});

// Validation & rate-limiting helpers
const DEVICE_ID_RE = /^[A-Za-z0-9_-]{8,128}$/;
const SAFE_IMAGE_DATA_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
const ALLOWED_CONFIG_KEYS = new Set<keyof StoredPortalConfig>([
  'qrImageDataUrl',
  'upiLabel',
  'amountLabel',
  'telegramLink',
  'whatsappLink',
  'youtubeLink',
  'communityTitle',
  'blockCommunityPopups',
  'firstPageLogoUrl',
  'topLeftBadgeText',
  'topLeftBadgeUrl',
  'topRightOfferText',
  'announcements',
  'welcomeLabel',
  'brandTitle',
  'tagline',
  'activeMembersText',
  'telegramBannerText',
  'unlockCode',
  'requireUnlockCode',
  'checkStatusTitle',
  'checkStatusSubtitle',
  'demoLabel',
  'demoUrl',
  'referLabel',
  'referMessage',
  'installLabel',
  'installUrl',
]);

function isValidDeviceId(raw: unknown): raw is string {
  return typeof raw === 'string' && DEVICE_ID_RE.test(raw.trim());
}

function isSafeHttpUrl(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isSafeImageSource(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('data:')) {
    return trimmed.length <= 6_000_000 && SAFE_IMAGE_DATA_RE.test(trimmed);
  }
  return isSafeHttpUrl(trimmed);
}

const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(bucketKey: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateBuckets.get(bucketKey);
  if (!entry || now > entry.resetAt) {
    rateBuckets.set(bucketKey, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of rateBuckets.entries()) {
    if (now > v.resetAt) rateBuckets.delete(k);
  }
}, 60_000).unref();

function safeStringCompare(aRaw: string, bRaw: string): boolean {
  const a = Buffer.from(aRaw, 'utf8');
  const b = Buffer.from(bRaw, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// --- Real-Time Server-Sent Events (SSE) ---
interface PublicSseClient {
  res: express.Response;
  username: string;
  deviceId: string;
}

interface AdminSseClient {
  res: express.Response;
  token: string;
}

const publicClients = new Set<PublicSseClient>();
const adminClients = new Set<AdminSseClient>();
const recentActiveDevices = new Map<string, { lastSeen: number; username: string }>();
const PRESENCE_TTL_MS = 12_000;

function prunePresence(): void {
  const cutoff = Date.now() - PRESENCE_TTL_MS;
  for (const [devId, entry] of recentActiveDevices.entries()) {
    if (entry.lastSeen < cutoff) {
      recentActiveDevices.delete(devId);
    }
  }
}

function recordPresence(deviceId: string, username = ''): boolean {
  const cleanDev = deviceId.trim();
  if (!cleanDev) return false;
  const prev = recentActiveDevices.get(cleanDev);
  const changed = !prev || (Boolean(username) && prev.username !== username);
  recentActiveDevices.set(cleanDev, {
    lastSeen: Date.now(),
    username: username || prev?.username || '',
  });
  return changed;
}

function collectOnlinePresence(): { deviceIds: Set<string>; usernames: Set<string> } {
  prunePresence();
  const deviceIds = new Set<string>();
  const usernames = new Set<string>();
  for (const client of publicClients) {
    if (client.res.writableEnded || client.res.destroyed) continue;
    if (client.deviceId) deviceIds.add(client.deviceId);
    if (client.username) usernames.add(client.username.toLowerCase());
  }
  for (const [devId, entry] of recentActiveDevices.entries()) {
    deviceIds.add(devId);
    if (entry.username) usernames.add(entry.username.toLowerCase());
  }
  return { deviceIds, usernames };
}

function getPublicLiveStats() {
  const { deviceIds } = collectOnlinePresence();
  const totalMembers = store.accounts.length;
  const approvedMembers = store.accounts.filter((a) => a.approvalStatus === 'approved').length;
  const pendingMembers = store.submissions.filter((s) => (s.status || 'pending') === 'pending').length;
  return {
    onlineCount: deviceIds.size,
    totalMembers,
    approvedMembers,
    pendingMembers,
    updatedAt: new Date().toISOString(),
  };
}

function getAdminLiveStats() {
  const { deviceIds, usernames } = collectOnlinePresence();
  return {
    ...getPublicLiveStats(),
    onlineDeviceIds: Array.from(deviceIds),
    onlineUsernames: Array.from(usernames),
  };
}

function sendSseEvent(res: express.Response, eventName: string, data: unknown): boolean {
  if (res.writableEnded || res.destroyed) return false;
  try {
    res.write(`event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`);
    return true;
  } catch {
    return false;
  }
}

function getPublicPortalPayload(isApprovedViewer = false) {
  const safeConfig: StoredPortalConfig = { ...store.portalConfig };
  // Never expose secret unlock code to unapproved callers when enforcement is enabled
  if (safeConfig.requireUnlockCode && !isApprovedViewer) {
    safeConfig.unlockCode = '';
  }

  // Strip paid/private hidden URLs from custom batches unless caller is verified approved & device-matched
  const safeBatches = Array.isArray(store.customBatches)
    ? store.customBatches.map((b) => {
        if (!b || typeof b !== 'object') return b;
        const item = b as Record<string, unknown>;
        return isApprovedViewer ? item : { ...item, hiddenUrl: '' };
      })
    : [];

  return {
    portalConfig: safeConfig,
    customBatches: safeBatches,
    urlOverrides: isApprovedViewer ? store.urlOverrides : {},
    liveStats: getPublicLiveStats(),
  };
}

function getAdminOverviewPayload() {
  return {
    accounts: store.accounts.map(sanitizeAccount),
    submissions: store.submissions,
    portalConfig: store.portalConfig,
    customBatches: store.customBatches,
    urlOverrides: store.urlOverrides,
    liveStats: getAdminLiveStats(),
  };
}

function broadcastPortalUpdate(): void {}
function broadcastStudentUpdate(_username: string, _payload: Record<string, unknown>): void {}
function broadcastAdminUpdate(_meta?: { event?: string; message?: string }): void {}
function scheduleStatsBroadcast(): void {}

// --- Public Portal Config (safe read for students + live presence ping + paid-link protection) ---
app.get('/api/portal/public', (req, res) => {
  const deviceId = typeof req.query.deviceId === 'string' ? req.query.deviceId.trim() : '';
  const username = typeof req.query.username === 'string' ? req.query.username.trim() : '';
  let isApprovedViewer = false;

  if (isValidDeviceId(deviceId)) {
    recordPresence(deviceId, username);
    if (username) {
      const acc = store.accounts.find((a) => a.username.toLowerCase() === username.toLowerCase());
      if (acc && acc.approvalStatus === 'approved' && (!acc.deviceId || acc.deviceId === deviceId)) {
        isApprovedViewer = true;
      }
    }
  }

  res.json({
    ok: true,
    ...getPublicPortalPayload(isApprovedViewer),
  });
});

// Server-side Unlock Code verification (prevents leaking required code in client JSON)
app.post('/api/auth/verify-unlock', (req, res) => {
  const ip = req.ip || 'local';
  if (!checkRateLimit(`unlock:${ip}`, 20, 60_000)) {
    res.status(429).json({ ok: false, error: 'Too many attempts. Please wait a minute.' });
    return;
  }
  const entered = typeof req.body?.code === 'string' ? req.body.code.trim().toUpperCase() : '';
  const expected = (store.portalConfig.unlockCode || '').trim().toUpperCase();
  if (!store.portalConfig.requireUnlockCode || !expected) {
    res.json({ ok: true });
    return;
  }
  if (!entered || !safeStringCompare(entered, expected)) {
    res.status(403).json({
      ok: false,
      error: 'Invalid unlock code. Please check with Khatu Shyam Learning.',
    });
    return;
  }
  res.json({ ok: true });
});

// Legacy username/password endpoints disabled (students register strictly via Payment Verification + Admin Approval)
app.post('/api/auth/register', (_req, res) => {
  res.status(410).json({
    ok: false,
    error: 'Direct registration is disabled. Please complete Payment Verification.',
  });
});

app.post('/api/auth/login', (_req, res) => {
  res.status(410).json({
    ok: false,
    error: 'Password login is disabled. Use Check My Status with your registered mobile number.',
  });
});

app.post('/api/auth/check-number', (req, res) => {
  const ip = req.ip || 'local';
  if (!checkRateLimit(`check:${ip}`, 25, 60_000)) {
    res.status(429).json({ ok: false, error: 'Too many status checks. Please wait a minute.' });
    return;
  }
  const mobileNumber = normalizePhone(req.body?.mobileNumber);
  const deviceId = typeof req.body?.deviceId === 'string' ? req.body.deviceId.trim() : '';

  if (mobileNumber.length < 10) {
    res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit mobile number.' });
    return;
  }
  if (!isValidDeviceId(deviceId)) {
    res.status(400).json({ ok: false, error: 'Valid Device ID missing. Please reload the app.' });
    return;
  }

  const acc = store.accounts.find((a) => a.mobileNumber === mobileNumber);
  if (!acc) {
    res.status(404).json({
      ok: false,
      notFound: true,
      error: 'This mobile number is not registered yet. Please complete New Register & Pay first.',
    });
    return;
  }

  // Strict 1 device = 1 mobile number check
  if (acc.deviceId && acc.deviceId !== deviceId) {
    res.status(403).json({
      ok: false,
      deviceMismatch: true,
      error:
        'This mobile number is locked to another device. Only 1 device per number is allowed.',
    });
    return;
  }

  if (!acc.deviceId) {
    const deviceBoundToOther = store.accounts.find(
      (a) =>
        a.username.toLowerCase() !== acc.username.toLowerCase() &&
        a.deviceId === deviceId &&
        a.mobileNumber
    );
    if (deviceBoundToOther) {
      res.status(409).json({
        ok: false,
        error:
          'This device is already linked to another mobile number. Only 1 number per device is allowed.',
      });
      return;
    }
    acc.deviceId = deviceId;
    saveStore(store);
    broadcastAdminUpdate();
  }

  res.json({ ok: true, account: sanitizeAccount(acc) });
});

app.get('/api/auth/status', (req, res) => {
  const ip = req.ip || 'local';
  if (!checkRateLimit(`status:${ip}`, 120, 60_000)) {
    res.status(429).json({ ok: false, error: 'Too many status requests. Please slow down.' });
    return;
  }
  const username = typeof req.query.username === 'string' ? req.query.username.trim() : '';
  const mobileNumber = normalizePhone(req.query.mobileNumber);
  const deviceId = typeof req.query.deviceId === 'string' ? req.query.deviceId.trim() : '';

  if ((!username && mobileNumber.length < 10) || !isValidDeviceId(deviceId)) {
    res.status(400).json({ ok: false, error: 'Account identifier and valid Device ID are required.' });
    return;
  }

  const acc = mobileNumber.length >= 10
    ? store.accounts.find((a) => a.mobileNumber === mobileNumber)
    : store.accounts.find((a) => a.username.toLowerCase() === username.toLowerCase());
  if (!acc) {
    res.status(404).json({ ok: false, error: 'Account not found.' });
    return;
  }
  if (acc.deviceId && acc.deviceId !== deviceId) {
    res.status(403).json({
      ok: false,
      deviceMismatch: true,
      error: 'This account is locked to another device. Only 1 device per number is allowed.',
    });
    return;
  }

  recordPresence(deviceId, acc.username);
  res.json({ ok: true, account: sanitizeAccount(acc) });
});

// --- Payment Screenshot Submission (direct registration by mobile number, 1 device <-> 1 number) ---
app.post('/api/payments/submit', (req, res) => {
  const ip = req.ip || 'local';
  if (!checkRateLimit(`pay:${ip}`, 10, 60_000)) {
    res.status(429).json({
      ok: false,
      error: 'Too many payment submissions. Please wait a minute and try again.',
    });
    return;
  }

  const rawUsername = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim().slice(0, 80) : '';
  const mobileNumber = normalizePhone(req.body?.mobileNumber);
  const deviceId = typeof req.body?.deviceId === 'string' ? req.body.deviceId.trim() : '';
  const screenshotName =
    typeof req.body?.screenshotName === 'string'
      ? req.body.screenshotName.trim().replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80)
      : 'payment.jpg';
  const screenshotDataUrl =
    typeof req.body?.screenshotDataUrl === 'string' ? req.body.screenshotDataUrl : '';

  if (!isValidDeviceId(deviceId)) {
    res.status(400).json({ ok: false, error: 'Valid Device ID missing. Please reload the app.' });
    return;
  }
  if (fullName.length < 2) {
    res.status(400).json({ ok: false, error: 'Please enter your full name.' });
    return;
  }
  if (mobileNumber.length < 10) {
    res.status(400).json({ ok: false, error: 'Please enter a valid 10-digit mobile number.' });
    return;
  }
  if (screenshotDataUrl.length > 6_000_000 || !SAFE_IMAGE_DATA_RE.test(screenshotDataUrl)) {
    res.status(400).json({
      ok: false,
      error: 'Please upload a valid PNG, JPG, WEBP, or GIF payment screenshot (under 4 MB).',
    });
    return;
  }

  // Find existing account by mobile number first, then by optional username
  let acc = store.accounts.find((a) => a.mobileNumber === mobileNumber);
  if (!acc && rawUsername) {
    acc = store.accounts.find((a) => a.username.toLowerCase() === rawUsername.toLowerCase());
  }

  // Rule 1: Same mobile number CANNOT be used on another device
  if (acc && acc.mobileNumber === mobileNumber && acc.deviceId && acc.deviceId !== deviceId) {
    res.status(403).json({
      ok: false,
      error:
        'This mobile number is already registered on another device. Only 1 device per number is allowed.',
    });
    return;
  }

  // Rule 2: Same device CANNOT bind to a different mobile number
  const deviceWithOtherPhone = store.accounts.find(
    (a) => a.deviceId === deviceId && a.mobileNumber && a.mobileNumber !== mobileNumber
  );
  if (deviceWithOtherPhone) {
    res.status(409).json({
      ok: false,
      error:
        'This device is already linked to another mobile number. Only 1 number per device is allowed.',
    });
    return;
  }

  // Rule 3: Same mobile number CANNOT be reused by a different account
  if (acc && acc.mobileNumber && acc.mobileNumber !== mobileNumber) {
    res.status(409).json({
      ok: false,
      error: 'This account is already linked to a different mobile number.',
    });
    return;
  }

  // Auto-create account when registering directly via Payment Verification (no login/password!)
  if (!acc) {
    const cleanBase =
      fullName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '')
        .slice(0, 14) || 'student';
    let candidate = `${cleanBase}_${mobileNumber.slice(-4)}`;
    let counter = 1;
    while (store.accounts.some((a) => a.username.toLowerCase() === candidate.toLowerCase())) {
      candidate = `${cleanBase}_${mobileNumber.slice(-4)}_${counter++}`;
    }
    acc = {
      username: candidate,
      passwordSalt: '',
      passwordHash: '',
      createdAt: new Date().toISOString(),
      approvalStatus: 'pending',
      mobileNumber,
      deviceId,
    };
    store.accounts.push(acc);
  } else {
    acc.mobileNumber = mobileNumber;
    acc.deviceId = deviceId;
    acc.approvalStatus = 'pending';
  }

  const submission: StoredSubmission = {
    id: `sub-${Date.now()}`,
    username: acc.username,
    fullName,
    mobileNumber,
    deviceId,
    screenshotName,
    screenshotDataUrl,
    submittedAt: new Date().toISOString(),
    status: 'pending',
  };
  store.submissions.unshift(submission);
  saveStore(store);
  broadcastStudentUpdate(acc.username, { account: sanitizeAccount(acc) });
  broadcastAdminUpdate({
    event: 'payment:submitted',
    message: `New payment screenshot from ${fullName} (${mobileNumber})`,
  });

  res.status(201).json({
    ok: true,
    account: sanitizeAccount(acc),
    submission,
  });
});

// --- Admin Auth ---
app.post('/api/admin/login', (req, res) => {
  const ip = req.ip || 'local';
  const now = Date.now();
  const attempt = loginAttempts.get(ip);
  if (attempt && now < attempt.resetAt && attempt.count >= 8) {
    res.status(429).json({
      ok: false,
      error: 'Too many attempts. Please wait a minute and try again.',
    });
    return;
  }

  const code = typeof req.body?.accessCode === 'string' ? req.body.accessCode.trim() : '';
  if (!code) {
    res.status(400).json({ ok: false, error: 'Please enter the admin access code.' });
    return;
  }

  if (!verifyAccessCode(code)) {
    const nextCount = attempt && now < attempt.resetAt ? attempt.count + 1 : 1;
    loginAttempts.set(ip, { count: nextCount, resetAt: now + 60_000 });
    res.status(401).json({ ok: false, error: 'Invalid admin access code.' });
    return;
  }

  loginAttempts.delete(ip);
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, now + SESSION_TTL_MS);
  res.json({ ok: true, token });
});

app.get('/api/admin/verify', (req, res) => {
  if (!isValidSession(getBearerToken(req))) {
    res.status(401).json({ ok: false });
    return;
  }
  res.json({ ok: true });
});

app.post('/api/admin/logout', (req, res) => {
  const token = getBearerToken(req);
  if (token) {
    adminSessions.delete(token);
    for (const client of Array.from(adminClients)) {
      if (client.token === token) {
        try {
          client.res.end();
        } catch {
          // ignore
        }
        adminClients.delete(client);
      }
    }
  }
  res.json({ ok: true });
});

// --- Admin Protected Management Routes ---
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  res.json({
    ok: true,
    ...getAdminOverviewPayload(),
  });
});

app.post('/api/admin/submissions/:id/status', requireAdmin, (req, res) => {
  const id = req.params.id;
  const status = req.body?.status;
  if (status !== 'approved' && status !== 'pending' && status !== 'rejected') {
    res.status(400).json({ ok: false, error: 'Invalid status.' });
    return;
  }
  const sub = store.submissions.find((s) => s.id === id);
  if (!sub) {
    res.status(404).json({ ok: false, error: 'Submission not found.' });
    return;
  }
  sub.status = status;

  const acc = store.accounts.find((a) => a.username.toLowerCase() === sub.username.toLowerCase());
  if (acc) {
    acc.approvalStatus = status;
  }
  saveStore(store);
  if (acc) {
    broadcastStudentUpdate(acc.username, { account: sanitizeAccount(acc) });
  }
  broadcastAdminUpdate();

  res.json({
    ok: true,
    submission: sub,
    account: acc ? sanitizeAccount(acc) : null,
  });
});

app.delete('/api/admin/submissions/:id', requireAdmin, (req, res) => {
  store.submissions = store.submissions.filter((s) => s.id !== req.params.id);
  saveStore(store);
  broadcastAdminUpdate();
  res.json({ ok: true });
});

app.post('/api/admin/students/:username/status', requireAdmin, (req, res) => {
  const username = req.params.username;
  const status = req.body?.approvalStatus as ApprovalStatus;
  if (!['unpaid', 'pending', 'approved', 'rejected'].includes(status)) {
    res.status(400).json({ ok: false, error: 'Invalid approval status.' });
    return;
  }
  const acc = store.accounts.find((a) => a.username.toLowerCase() === username.toLowerCase());
  if (!acc) {
    res.status(404).json({ ok: false, error: 'Student not found.' });
    return;
  }
  acc.approvalStatus = status;
  // Sync latest submission for this student if present
  const latestSub = store.submissions.find(
    (s) => s.username.toLowerCase() === acc.username.toLowerCase()
  );
  if (latestSub && (status === 'approved' || status === 'pending' || status === 'rejected')) {
    latestSub.status = status;
  }
  saveStore(store);
  broadcastStudentUpdate(acc.username, { account: sanitizeAccount(acc) });
  broadcastAdminUpdate();
  res.json({ ok: true, account: sanitizeAccount(acc) });
});

app.post('/api/admin/students/:username/reset-device', requireAdmin, (req, res) => {
  const acc = store.accounts.find(
    (a) => a.username.toLowerCase() === req.params.username.toLowerCase()
  );
  if (!acc) {
    res.status(404).json({ ok: false, error: 'Student not found.' });
    return;
  }
  acc.deviceId = '';
  saveStore(store);
  broadcastStudentUpdate(acc.username, {
    deviceMismatch: true,
    error: 'Your device lock was reset by admin. Please verify your mobile number again.',
  });
  broadcastAdminUpdate();
  res.json({ ok: true, account: sanitizeAccount(acc) });
});

app.delete('/api/admin/students/:username', requireAdmin, (req, res) => {
  const target = req.params.username.toLowerCase();
  store.accounts = store.accounts.filter((a) => a.username.toLowerCase() !== target);
  store.submissions = store.submissions.filter((s) => s.username.toLowerCase() !== target);
  saveStore(store);
  broadcastStudentUpdate(target, {
    removed: true,
    error: 'Account removed by admin.',
  });
  broadcastAdminUpdate();
  res.json({ ok: true });
});

app.put('/api/admin/config', requireAdmin, (req, res) => {
  const next = req.body?.portalConfig as Record<string, unknown> | undefined;
  if (!next || typeof next !== 'object' || Array.isArray(next)) {
    res.status(400).json({ ok: false, error: 'Invalid config payload.' });
    return;
  }

  const sanitized: Partial<StoredPortalConfig> = {};
  for (const key of Object.keys(next)) {
    if (!ALLOWED_CONFIG_KEYS.has(key as keyof StoredPortalConfig)) continue;
    const val = next[key];
    if (
      key === 'telegramLink' ||
      key === 'whatsappLink' ||
      key === 'youtubeLink' ||
      key === 'topLeftBadgeUrl' ||
      key === 'demoUrl' ||
      key === 'installUrl'
    ) {
      if (!isSafeHttpUrl(val)) {
        res.status(400).json({ ok: false, error: `Invalid URL provided for ${key}.` });
        return;
      }
      (sanitized as Record<string, unknown>)[key] = String(val || '').trim();
    } else if (key === 'qrImageDataUrl' || key === 'firstPageLogoUrl') {
      if (!isSafeImageSource(val)) {
        res.status(400).json({ ok: false, error: `Invalid image provided for ${key}.` });
        return;
      }
      (sanitized as Record<string, unknown>)[key] = String(val || '').trim();
    } else if (key === 'announcements') {
      if (Array.isArray(val)) {
        sanitized.announcements = val
          .filter((x): x is string => typeof x === 'string')
          .map((x) => x.trim().slice(0, 300))
          .filter(Boolean)
          .slice(0, 30);
      }
    } else if (key === 'blockCommunityPopups' || key === 'requireUnlockCode') {
      (sanitized as Record<string, unknown>)[key] = Boolean(val);
    } else {
      (sanitized as Record<string, unknown>)[key] =
        typeof val === 'string' ? val.trim().slice(0, 500) : '';
    }
  }

  store.portalConfig = { ...store.portalConfig, ...sanitized };
  saveStore(store);
  res.json({ ok: true, portalConfig: store.portalConfig });
});

app.put('/api/admin/batches', requireAdmin, (req, res) => {
  if (Array.isArray(req.body?.customBatches)) {
    const cleanBatches = req.body.customBatches
      .filter((b: unknown): b is Record<string, unknown> => Boolean(b && typeof b === 'object'))
      .slice(0, 500)
      .map((b: Record<string, unknown>) => ({
        ...b,
        hiddenUrl: isSafeHttpUrl(b.hiddenUrl) ? String(b.hiddenUrl || '').trim() : '',
        thumbnailUrl: isSafeHttpUrl(b.thumbnailUrl) ? String(b.thumbnailUrl || '').trim() : undefined,
      }));
    store.customBatches = cleanBatches;
  }
  if (req.body?.urlOverrides && typeof req.body.urlOverrides === 'object' && !Array.isArray(req.body.urlOverrides)) {
    const cleanOverrides: Record<string, string> = {};
    for (const [k, v] of Object.entries(req.body.urlOverrides as Record<string, unknown>)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      if (typeof v === 'string' && isSafeHttpUrl(v)) {
        cleanOverrides[k] = v.trim();
      }
    }
    store.urlOverrides = cleanOverrides;
  }
  saveStore(store);
  res.json({
    ok: true,
    customBatches: store.customBatches,
    urlOverrides: store.urlOverrides,
  });
});

async function start() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Khatu Shyam learning server listening on http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
