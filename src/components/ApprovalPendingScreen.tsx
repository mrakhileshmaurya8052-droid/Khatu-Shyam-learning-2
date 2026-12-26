import { Clock, LogOut, RefreshCw, ShieldAlert, Star, Upload } from 'lucide-react';
import type { StudentAccount } from '../types';
import { BrandLogo } from './BrandLogo';

interface ApprovalPendingScreenProps {
  account: StudentAccount;
  isChecking: boolean;
  onCheckStatus: () => void;
  onResubmit: () => void;
  onLogout: () => void;
}

export function ApprovalPendingScreen({
  account,
  isChecking,
  onCheckStatus,
  onResubmit,
  onLogout,
}: ApprovalPendingScreenProps) {
  const isRejected = account.approvalStatus === 'rejected';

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
            PREMIUM STUDY PORTAL
          </p>
        </div>

        <div className="w-full card-elevated rounded-[30px] p-6 sm:p-8 text-center animate-slide-up">
          <div className="flex justify-center mb-4">
            <span
              className={`w-16 h-16 rounded-2xl flex items-center justify-center ${
                isRejected
                  ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
                  : 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
              }`}
            >
              {isRejected ? (
                <ShieldAlert className="w-8 h-8" />
              ) : (
                <Clock className="w-8 h-8" />
              )}
            </span>
          </div>

          <h2 className="text-[22px] font-bold text-[var(--text-primary)]">
            {isRejected ? 'Approval Not Granted' : 'Waiting for Approval'}
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)]">
            {isRejected
              ? 'Your payment verification was declined by admin. Please submit a clear payment screenshot again.'
              : 'Your payment details have been submitted. Once approved by admin, the app will open automatically on this device.'}
          </p>

          <div className="mt-5 rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] p-4 text-left space-y-1.5 text-[13.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-muted)]">Username</span>
              <span className="font-bold text-[var(--text-primary)] truncate">
                {account.username}
              </span>
            </div>
            {account.mobileNumber && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--text-muted)]">Mobile Number</span>
                <span className="font-bold text-[var(--text-primary)] tabular-nums">
                  {account.mobileNumber}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-muted)]">Device Lock</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                1 Device · Active
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[var(--text-muted)]">Status</span>
              <span
                className={`font-bold uppercase text-[11.5px] ${
                  isRejected
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {isRejected ? 'Rejected' : 'Pending Review'}
              </span>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={onCheckStatus}
              disabled={isChecking}
              className="w-full min-h-[52px] rounded-2xl font-bold text-[14.5px] flex items-center justify-center gap-2 shadow-md active:scale-[0.985] transition-all cursor-pointer disabled:opacity-65"
              style={{
                backgroundColor: 'var(--cta-bg)',
                color: 'var(--cta-fg)',
              }}
            >
              <RefreshCw className={`w-4 h-4 ${isChecking ? 'animate-spin' : ''}`} />
              <span>{isChecking ? 'Checking Status...' : 'Check Approval Status'}</span>
            </button>

            {isRejected && (
              <button
                type="button"
                onClick={onResubmit}
                className="w-full min-h-[48px] rounded-2xl bg-[var(--surface-soft)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-semibold text-[14px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Resubmit Payment</span>
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="w-full min-h-[44px] rounded-2xl text-[13.5px] font-semibold text-[var(--text-secondary)] hover:text-rose-600 inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <footer className="mt-6 flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] text-[var(--text-muted)] uppercase">
          <Star className="w-3.5 h-3.5 fill-current opacity-60" />
          <span>POWERED BY KHATU SHYAM LEARNING</span>
        </footer>
      </div>
    </div>
  );
}
