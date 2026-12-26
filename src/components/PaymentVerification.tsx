import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Phone,
  Star,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import type { PaymentSubmission, PortalConfig } from '../types';
import { BrandLogo } from './BrandLogo';

interface PaymentVerificationProps {
  username?: string;
  initialMobileNumber?: string;
  portalConfig: PortalConfig;
  onBack: () => void;
  onSubmit: (
    submission: Omit<PaymentSubmission, 'id' | 'submittedAt'>
  ) => Promise<{ ok: boolean; error?: string }>;
}

function DefaultQrSvg() {
  // Crisp geometric UPI QR visual placeholder (replaceable via Manage Links & QR)
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" role="img" aria-label="Payment QR Code">
      <rect width="120" height="120" rx="8" fill="#ffffff" />
      {/* Top-left finder */}
      <rect x="10" y="10" width="30" height="30" rx="4" fill="#111827" />
      <rect x="15" y="15" width="20" height="20" rx="2" fill="#ffffff" />
      <rect x="19" y="19" width="12" height="12" rx="1.5" fill="#111827" />
      {/* Top-right finder */}
      <rect x="80" y="10" width="30" height="30" rx="4" fill="#111827" />
      <rect x="85" y="15" width="20" height="20" rx="2" fill="#ffffff" />
      <rect x="89" y="19" width="12" height="12" rx="1.5" fill="#111827" />
      {/* Bottom-left finder */}
      <rect x="10" y="80" width="30" height="30" rx="4" fill="#111827" />
      <rect x="15" y="85" width="20" height="20" rx="2" fill="#ffffff" />
      <rect x="19" y="89" width="12" height="12" rx="1.5" fill="#111827" />
      {/* Data matrix pattern */}
      <g fill="#111827">
        <rect x="48" y="12" width="6" height="6" />
        <rect x="60" y="12" width="6" height="6" />
        <rect x="48" y="24" width="6" height="6" />
        <rect x="54" y="30" width="6" height="6" />
        <rect x="66" y="24" width="6" height="6" />
        <rect x="12" y="48" width="6" height="6" />
        <rect x="24" y="48" width="6" height="6" />
        <rect x="30" y="54" width="6" height="6" />
        <rect x="18" y="60" width="6" height="6" />
        <rect x="30" y="66" width="6" height="6" />
        <rect x="48" y="48" width="24" height="24" rx="4" fill="#d92638" opacity="0.14" />
        <rect x="48" y="78" width="6" height="6" />
        <rect x="60" y="78" width="6" height="6" />
        <rect x="54" y="88" width="6" height="6" />
        <rect x="66" y="92" width="6" height="6" />
        <rect x="48" y="100" width="6" height="6" />
        <rect x="60" y="102" width="6" height="6" />
        <rect x="82" y="48" width="6" height="6" />
        <rect x="94" y="48" width="6" height="6" />
        <rect x="102" y="54" width="6" height="6" />
        <rect x="88" y="60" width="6" height="6" />
        <rect x="100" y="66" width="6" height="6" />
        <rect x="80" y="80" width="6" height="6" />
        <rect x="92" y="80" width="6" height="6" />
        <rect x="104" y="86" width="6" height="6" />
        <rect x="86" y="94" width="6" height="6" />
        <rect x="98" y="100" width="10" height="6" />
        <rect x="80" y="102" width="6" height="6" />
      </g>
      {/* Center KS mark */}
      <text
        x="60"
        y="64"
        textAnchor="middle"
        fill="#a51626"
        fontFamily="Playfair Display, Georgia, serif"
        fontWeight="700"
        fontSize="13"
      >
        KS
      </text>
    </svg>
  );
}

export function PaymentVerification({
  username = '',
  initialMobileNumber = '',
  portalConfig,
  onBack,
  onSubmit,
}: PaymentVerificationProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState(initialMobileNumber);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid screenshot image file.');
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setError('Image size should be under 4 MB.');
      return;
    }
    setError('');
    setScreenshotName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScreenshotDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanName = fullName.trim();
    const cleanNumber = mobileNumber.replace(/\D/g, '');

    if (!screenshotDataUrl) {
      setError('Please upload your payment screenshot before submitting.');
      return;
    }
    if (cleanName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (cleanNumber.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await onSubmit({
        username,
        fullName: cleanName,
        mobileNumber: cleanNumber,
        screenshotName,
        screenshotDataUrl,
      });
      if (!res.ok && res.error) {
        setError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5 py-8 sm:py-10">
      <div className="w-full max-w-[430px] flex flex-col items-center">
        {/* Matching Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <BrandLogo size={76} ring="dark" className="mb-4" />
          <h1 className="font-display font-bold text-[26px] sm:text-[30px] leading-[1.12] tracking-[0.06em] text-[var(--text-primary)] uppercase text-balance">
            KHATU SHYAM
            <br />
            LEARNING
          </h1>
          <p className="mt-2.5 text-[11px] font-semibold tracking-[0.22em] text-[var(--text-primary)]/85 uppercase">
            PREMIUM STUDY PORTAL
          </p>
        </div>

        {/* Main Card */}
        <div className="w-full card-elevated rounded-[30px] p-6 sm:p-7 animate-slide-up">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] min-h-[36px] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>

          <h2 className="mt-2 text-[22px] font-bold tracking-[0.02em] text-[var(--text-primary)] uppercase">
            PAYMENT VERIFICATION
          </h2>
          <p className="mt-1.5 text-[13.5px] text-[var(--text-secondary)]">
            {username
              ? 'Scan the QR code, upload payment screenshot, and confirm your name & mobile number.'
              : 'Scan the QR code, upload payment screenshot, and enter your full name & 10-digit mobile number to register.'}
          </p>

          {/* 1. QR Code Box */}
          <div className="mt-5 rounded-[24px] bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4 flex flex-col items-center text-center">
            <div className="w-[190px] h-[190px] rounded-2xl bg-white p-2.5 border border-[var(--border-hairline)] shadow-sm flex items-center justify-center overflow-hidden">
              {portalConfig.qrImageDataUrl ? (
                <img
                  src={portalConfig.qrImageDataUrl}
                  alt="Payment QR Code"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <DefaultQrSvg />
              )}
            </div>

            {portalConfig.amountLabel && (
              <p className="mt-3 text-[15px] font-bold text-[var(--text-primary)] tabular-nums">
                {portalConfig.amountLabel}
              </p>
            )}
            <p className="mt-0.5 text-[12.5px] font-medium text-[var(--text-secondary)]">
              {portalConfig.upiLabel || 'Scan with any UPI app to pay'}
            </p>
          </div>

          {/* 2. Payment Screenshot Upload Button */}
          <div className="mt-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />

            {!screenshotDataUrl ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[54px] rounded-2xl px-4 py-3 border-2 border-dashed border-[var(--border-hairline)] hover:border-[var(--accent-primary)] bg-[var(--surface-soft)] text-[var(--text-primary)] font-semibold text-[14.5px] flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[var(--accent-primary)]" />
                <span>Upload Payment Screenshot</span>
              </button>
            ) : (
              <div className="rounded-2xl bg-[var(--surface-soft)] border border-[var(--badge-live-border)] p-3 flex items-center gap-3">
                <img
                  src={screenshotDataUrl}
                  alt="Payment screenshot preview"
                  className="w-12 h-12 rounded-xl object-cover border border-[var(--border-hairline)] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span className="truncate">Screenshot Attached</span>
                  </p>
                  <p className="text-[11.5px] text-[var(--text-secondary)] truncate">
                    {screenshotName}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Change screenshot"
                    className="w-9 h-9 rounded-xl bg-[var(--surface-card)] border border-[var(--border-hairline)] flex items-center justify-center text-[var(--text-secondary)] cursor-pointer"
                  >
                    <ImagePlus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setScreenshotDataUrl('');
                      setScreenshotName('');
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    aria-label="Remove screenshot"
                    className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* 3. Name & Number Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="pay-name"
                className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-2"
              >
                FULL NAME
              </label>
              <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] px-3.5 py-2.5 transition-colors">
                <span className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </span>
                <input
                  id="pay-name"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full bg-transparent text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="pay-number"
                className="block text-[11px] font-bold tracking-[0.12em] text-[var(--text-secondary)] uppercase mb-2"
              >
                MOBILE NUMBER
              </label>
              <div className="flex items-center gap-3 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] focus-within:border-[var(--accent-primary)] px-3.5 py-2.5 transition-colors">
                <span className="w-9 h-9 rounded-full bg-[var(--accent-soft)] text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  id="pay-number"
                  type="tel"
                  inputMode="numeric"
                  maxLength={12}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="Enter 10-digit mobile number"
                  className="w-full bg-transparent text-[15px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {error && (
              <p className="text-[13px] font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl px-3.5 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[54px] rounded-2xl font-bold text-[15px] tracking-[0.04em] uppercase flex items-center justify-center gap-2 shadow-lg active:scale-[0.985] transition-all cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--cta-bg)',
                color: 'var(--cta-fg)',
              }}
            >
              <span>{submitting ? 'SUBMITTING...' : 'SUBMIT & CONTINUE'}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </form>
        </div>

        <footer className="mt-6 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[var(--text-muted)] uppercase">
          <Star className="w-3.5 h-3.5 fill-current opacity-60" />
          <span>POWERED BY KHATU SHYAM LEARNING</span>
        </footer>
      </div>
    </div>
  );
}
