import type {ReactNode} from 'react';
import {Link, Navigate, useLocation} from 'react-router-dom';
import {Clock, ShieldAlert, ShieldCheck} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {Container} from '@/src/components/ui/Container';

export function RequireAuth({children}: {children: ReactNode}) {
  const {isAuthenticated, isSuspended} = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{from: location.pathname + location.search}}
        replace
      />
    );
  }

  if (isSuspended) {
    return (
      <Container className="py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-rose-200 bg-rose-50/70 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#0b1812]">
            Account Suspended
          </h1>
          <p className="mt-2 text-sm text-[#4a5d53]">
            This demo student account has been suspended by campus moderation.
            You can continue browsing public listings or sign out to switch
            accounts.
          </p>
          <Link
            to="/explore"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#173024]"
          >
            Browse Marketplace
          </Link>
        </div>
      </Container>
    );
  }

  return <>{children}</>;
}

export function RequireVerifiedStudent({children}: {children: ReactNode}) {
  const {user, isAdmin, isVerifiedStudent} = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{from: location.pathname + location.search}}
        replace
      />
    );
  }

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  if (!isVerifiedStudent) {
    const isRejected = user.verificationStatus === 'rejected';
    return (
      <div className="rounded-3xl border border-amber-200 bg-white p-8 shadow-sm">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <Clock className="h-6 w-6" />
          </div>
          <div className="flex-1">
            <h2 className="font-display text-xl font-bold text-[#0b1812]">
              {isRejected
                ? 'Verification needs a re-upload'
                : 'Student verification pending'}
            </h2>
            <p className="mt-1 text-sm text-[#4a5d53]">
              {isRejected
                ? user.rejectionReason ||
                  'Please re-upload a clear photo of your GCEM College ID from your profile page.'
                : 'Only verified GCEM students can publish listings, send messages, or coordinate payments. Browse the marketplace while your ID is being reviewed.'}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/dashboard/profile"
            className="inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#163024]"
          >
            <ShieldCheck className="h-4 w-4 text-[#a3e635]" />
            {isRejected ? 'Re-upload College ID' : 'View Verification Status'}
          </Link>
          {!user.emailVerified && (
            <Link
              to="/verify-email"
              className="inline-flex items-center rounded-full border border-[#0b1812]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#0b1812] transition hover:bg-[#f2f6ef]"
            >
              Verify Demo Email OTP
            </Link>
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function RequireAdmin({children}: {children: ReactNode}) {
  const {user, isAdmin} = useAuth();
  const location = useLocation();

  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{from: location.pathname + location.search}}
        replace
      />
    );
  }

  if (!isAdmin) {
    return (
      <Container className="py-24">
        <div className="mx-auto max-w-md rounded-3xl border border-[#0b1812]/10 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-800">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-[#0b1812]">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-[#4a5d53]">
            This area is reserved for the manually provisioned Santheza
            moderation account. Sign in with the demo admin credentials to
            continue.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/dashboard"
              className="rounded-full border border-[#0b1812]/15 px-5 py-2.5 text-sm font-semibold text-[#0b1812]"
            >
              Student Dashboard
            </Link>
            <Link
              to="/login"
              className="rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Switch Account
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  return <>{children}</>;
}
