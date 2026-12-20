import {useState, type FormEvent} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {DEMO_ACCOUNTS} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function LoginPage() {
  useDocumentTitle('Sign in — Santheza');
  const {login} = useAuth();
  const {showToast, refreshAll} = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const from =
    (location.state as {from?: string} | null)?.from ?? null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    const res = login(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }

    refreshAll();
    showToast(`Welcome back, ${res.user.name.split(' ')[0]}.`);

    if (res.user.role === 'admin') {
      navigate('/admin', {replace: true});
      return;
    }
    if (from && !from.startsWith('/admin')) {
      navigate(from, {replace: true});
      return;
    }
    navigate('/dashboard', {replace: true});
  };

  const quickFill = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="hero-atmosphere min-h-[calc(100vh-4.5rem)] py-12 text-white lg:py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#a3e635]/30 bg-[#0d2219] px-3.5 py-1.5 text-xs font-medium text-[#d4f59a]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#a3e635]" />
            GCEM Demo Authentication
          </div>
          <h1 className="mt-5 font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
            Sign in to <span className="text-[#a3e635]">Santheza</span>
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-[#b4c8bc]">
            One student account handles buying, selling, messaging, saved items,
            and direct payment coordination inside GCEM.
          </p>

          <div className="mt-8 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#9db6a7]">
              Demo Accounts (click to pre-fill)
            </p>
            {Object.values(DEMO_ACCOUNTS).map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => quickFill(account.email, account.password)}
                className="group flex w-full items-start justify-between gap-4 rounded-2xl border border-white/10 bg-[#0c1e17] p-4 text-left transition hover:border-[#a3e635]/50 hover:bg-[#11281f]"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-[#a3e635]" />
                    <span className="text-sm font-semibold text-white">
                      {account.label}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-xs text-[#c7dcce]">
                    {account.email} / {account.password}
                  </p>
                  <p className="mt-1 text-xs text-[#8ea799]">{account.note}</p>
                </div>
                <span className="shrink-0 rounded-full border border-white/10 px-2.5 py-1 text-[11px] font-medium text-[#d4f59a] transition group-hover:border-[#a3e635]/40">
                  Use
                </span>
              </button>
            ))}
          </div>

          <p className="mt-5 text-xs text-[#849c8f]">
            Simulated frontend-only sign-in using localStorage. Admin accounts
            cannot be registered publicly.
          </p>
        </div>

        <div className="lg:col-span-6">
          <div className="mx-auto max-w-md rounded-3xl border border-white/12 bg-[#0b1b15] p-6 shadow-2xl sm:p-8">
            <h2 className="font-display text-2xl font-bold text-white">
              Welcome back
            </h2>
            <p className="mt-1 text-sm text-[#9db6a7]">
              Enter your registered email and password.
            </p>

            {error && (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-sm text-rose-200">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-medium text-[#c5d7cd]"
                >
                  College / Demo Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c998a]" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@santheza.demo"
                    className="w-full rounded-xl border border-white/12 bg-[#07120d] py-3 pl-10 pr-4 text-sm text-white placeholder-[#5b7467] outline-none transition focus:border-[#a3e635]"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-medium text-[#c5d7cd]"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-[#a3e635] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c998a]" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-white/12 bg-[#07120d] py-3 pl-10 pr-11 text-sm text-white placeholder-[#5b7467] outline-none transition focus:border-[#a3e635]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c998a] hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#a3e635] px-5 py-3 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
              >
                Sign in
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-[#9db6a7]">
              New to Santheza?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#a3e635] hover:underline"
              >
                Create student account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
