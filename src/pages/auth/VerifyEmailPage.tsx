import {useState, type FormEvent} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  MailCheck,
  ShieldAlert,
} from 'lucide-react';
import {DEMO_OTP_CODE} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function VerifyEmailPage() {
  useDocumentTitle('Verify Account — Santheza');
  const {user, verifyOtp} = useAuth();
  const {showToast, refreshAll} = useMarketplace();
  const navigate = useNavigate();

  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  if (!user) {
    return (
      <div className="hero-atmosphere min-h-[calc(100vh-4.5rem)] py-20 text-white">
        <div className="mx-auto max-w-md rounded-3xl border border-white/12 bg-[#0b1b15] p-8 text-center">
          <MailCheck className="mx-auto h-10 w-10 text-[#a3e635]" />
          <h1 className="mt-4 font-display text-2xl font-bold">
            Sign in to verify
          </h1>
          <p className="mt-2 text-sm text-[#9db6a7]">
            Please sign in or register first to check your verification status.
          </p>
          <Link
            to="/login"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#a3e635] px-5 py-2.5 text-sm font-bold text-[#07110d]"
          >
            Go to Sign in
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const res = verifyOtp(otp);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    refreshAll();
    showToast('Email verified in demo mode!');
  };

  return (
    <div className="hero-atmosphere min-h-[calc(100vh-4.5rem)] py-14 text-white">
      <div className="mx-auto max-w-xl px-4 sm:px-6">
        <div className="rounded-3xl border border-white/12 bg-[#0b1b15] p-6 shadow-2xl sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#a3e635]/15 text-[#a3e635]">
              <MailCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">
                Account Verification
              </h1>
              <p className="text-xs text-[#9db6a7]">
                {user.name} · {user.usn}
              </p>
            </div>
          </div>

          {!user.emailVerified ? (
            <div className="mt-6 rounded-2xl border border-[#a3e635]/25 bg-[#0e231a] p-5">
              <p className="text-sm font-semibold text-white">
                Step 1: Verify your email (simulated OTP)
              </p>
              <p className="mt-1 text-xs text-[#a9c0b3]">
                No real email is sent in frontend demo mode. Enter demo OTP{' '}
                <button
                  type="button"
                  onClick={() => setOtp(DEMO_OTP_CODE)}
                  className="rounded bg-[#a3e635]/20 px-1.5 py-0.5 font-mono font-semibold text-[#a3e635] hover:bg-[#a3e635]/30"
                >
                  {DEMO_OTP_CODE}
                </button>{' '}
                to verify {user.email}.
              </p>

              {error && (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-4 flex gap-2.5">
                <input
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="6-digit OTP"
                  className="flex-1 rounded-xl border border-white/15 bg-[#07120d] px-4 py-2.5 font-mono text-sm tracking-[0.25em] text-white outline-none focus:border-[#a3e635]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#a3e635] px-5 py-2.5 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
                >
                  Verify
                </button>
              </form>
            </div>
          ) : (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-4 text-sm text-emerald-100">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#a3e635]" />
              <span>Email verified ({user.email})</span>
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-white/10 bg-[#07120d] p-5">
            <div className="flex items-start gap-3">
              {user.verificationStatus === 'verified' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#a3e635]" />
              ) : user.verificationStatus === 'rejected' ? (
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
              ) : (
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              )}
              <div>
                <p className="text-sm font-semibold text-white">
                  Step 2: Campus ID Verification —{' '}
                  <span className="capitalize">{user.verificationStatus}</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#9db6a7]">
                  {user.verificationStatus === 'verified'
                    ? 'You are fully verified and can publish listings, message sellers, and coordinate payments.'
                    : user.verificationStatus === 'rejected'
                      ? user.rejectionReason ||
                        'Your ID upload was rejected. Please re-upload a clearer image in your profile.'
                      : 'Your account is waiting for admin review. You can explore listings and save items to your wishlist in the meantime, or test approval using the Demo Admin Console.'}
                </p>
              </div>
            </div>

            {user.collegeIdPreview && (
              <div className="mt-4">
                <p className="mb-2 text-[11px] font-medium uppercase tracking-wider text-[#7c998a]">
                  Submitted College ID Preview
                </p>
                <img
                  src={user.collegeIdPreview}
                  alt="College ID submission preview"
                  className="max-h-40 rounded-xl border border-white/10 object-cover"
                />
              </div>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#a3e635] px-5 py-3 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </button>
            <Link
              to="/explore"
              className="inline-flex items-center justify-center rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white hover:bg-white/5"
            >
              Explore Campus
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
