import type {ReactNode} from 'react';
import {Link, Navigate, useLocation} from 'react-router-dom';
import {ShieldAlert} from 'lucide-react';
import {Container} from '@/src/components/ui/Container';
import {useAuth} from '@/src/context/AuthContext';

export function RedirectIfAuthenticated({children}: {children: ReactNode}) {
  const {isAuthenticated, isAdmin, loading} = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/explore'} replace />;
  }

  return <>{children}</>;
}

export function RequireAuth({children}: {children: ReactNode}) {
  const {isAuthenticated, isSuspended, loading} = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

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
            This account has been suspended by campus moderation. You can
            continue browsing public listings or sign out.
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
  const {user, isAdmin, isSuspended, loading} = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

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

  if (isSuspended) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export function RequireAdmin({children}: {children: ReactNode}) {
  const {user, isAdmin, loading} = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#0b1812] border-t-transparent" />
      </div>
    );
  }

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
            This area is reserved for authorized Santheza campus moderators.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/explore"
              className="rounded-full border border-[#0b1812]/15 px-5 py-2.5 text-sm font-semibold text-[#0b1812]"
            >
              Browse Marketplace
            </Link>
            <Link
              to="/dashboard"
              className="rounded-full bg-[#0b1812] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Student Dashboard
            </Link>
          </div>
        </div>
      </Container>
    );
  }

  return <>{children}</>;
}
