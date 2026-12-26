export type AccentTheme = 'crimson' | 'blue' | 'emerald' | 'amber' | 'plum';

export type AppScreen =
  | 'splash'
  | 'welcome'
  | 'login'
  | 'register'
  | 'payment'
  | 'pending'
  | 'admin'
  | 'main';

export type ApprovalStatus = 'unpaid' | 'pending' | 'approved' | 'rejected';

export type MainTab = 'home' | 'owner' | 'soon';

export type BatchBadge = 'VIP' | 'HOT' | 'NEW' | 'PRO';

export type BatchSection =
  | 'apps'
  | 'batch'
  | 'books'
  | 'test'
  | 'quiz'
  | 'newspaper'
  | 'current-affairs'
  | 'movie'
  | 'cricket'
  | 'khatu-premium-number';

export interface SectionDefinition {
  id: BatchSection;
  label: string;
  shortLabel: string;
  accentFrom: string;
  accentTo: string;
  description: string;
}

export interface StudentAccount {
  username: string;
  createdAt: string;
  verified?: boolean;
  approvalStatus?: ApprovalStatus;
  mobileNumber?: string;
  deviceId?: string;
}

export interface PaymentSubmission {
  id: string;
  username: string;
  fullName: string;
  mobileNumber: string;
  deviceId?: string;
  screenshotName: string;
  screenshotDataUrl: string;
  submittedAt: string;
  status?: 'pending' | 'approved' | 'rejected';
}

export interface LiveStats {
  onlineCount: number;
  totalMembers: number;
  approvedMembers: number;
  pendingMembers: number;
  onlineUsernames?: string[];
  onlineDeviceIds?: string[];
  updatedAt: string;
}

export interface PortalConfig {
  qrImageDataUrl: string;
  upiLabel: string;
  amountLabel: string;
  telegramLink: string;
  whatsappLink: string;
  youtubeLink: string;
  communityTitle: string;
  blockCommunityPopups: boolean;
  // First Page (screenshot-matched) admin-editable fields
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

export interface BatchLesson {
  id: string;
  title: string;
  duration: string;
  type: 'Live' | 'Video' | 'PDF';
  date: string;
}

export interface BatchSubject {
  name: string;
  lecturesCount: number;
  notesCount: number;
  lessons: BatchLesson[];
}

export interface BatchItem {
  id: string;
  name: string;
  shortTag: string;
  section?: BatchSection;
  category: 'General' | 'SSC & Railways' | 'UPSC & State' | 'Boards' | 'JEE & NEET';
  badge: BatchBadge;
  status: string;
  rating: string;
  students: string;
  servers: number;
  description: string;
  hiddenUrl?: string;
  thumbnailUrl?: string;
  iconStyle:
    | 'physics-w'
    | 'science-fun'
    | 'rwa-circle'
    | 'vidyakul-v'
    | 'md-classes'
    | 'next-topper'
    | 'sarthi-ias'
    | 'pw-study'
    | 'kgs-portal'
    | 'rojgar-hub'
    | 'utkarsh-ed'
    | 'allen-desk'
    | 'adda-prep'
    | 'study-iq'
    | 'drishti-lib'
    | 'exampur-box'
    | 'career-will'
    | 'apni-kaksha'
    | 'selection-way'
    | 'khatu-core';
  featured?: boolean;
  subjects: BatchSubject[];
}

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
}
