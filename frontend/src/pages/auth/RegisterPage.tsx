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
  User,
} from 'lucide-react';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function RegisterPage() {
  useDocumentTitle('Create Account — Santheza');
  const {register} = useAuth();
  const {showToast, refreshAll} = useMarketplace();
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usn, setUsn] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const from = (location.state as {from?: string} | null)?.from ?? '/explore';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');

    if (name.trim().length < 2) {
      setError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    const res = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      usn: usn.trim() ? usn.trim().toUpperCase() : undefined,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    refreshAll();
    showToast(`Welcome to Santheza, ${res.user.name.split(' ')[0]}!`);
    if (
      from &&
      !from.startsWith('/admin') &&
      from !== '/' &&
      from !== '/login' &&
      from !== '/register'
    ) {
      navigate(from, {replace: true});
      return;
    }
    navigate('/explore', {replace: true});
  };

  return (
    <div className="hero-atmosphere min-h-[calc(100vh-4.5rem)] py-12 text-white lg:py-16">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="mb-7 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#a3e635]/30 bg-[#0d2219] px-3.5 py-1.5 text-xs font-medium text-[#d4f59a]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#a3e635]" />
            Quick Campus Sign Up
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Join <span className="text-[#a3e635]">Santheza</span>
          </h1>
          <p className="mt-2 text-sm text-[#a6bbb0]">
            Start buying, selling, and posting requests at GCEM in seconds.
          </p>
        </div>

        <div className="rounded-3xl border border-white/12 bg-[#0b1b15] p-6 shadow-2xl sm:p-8">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-2xl border border-rose-400/30 bg-rose-500/10 p-3.5 text-sm text-rose-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="reg-name"
                className="mb-1.5 block text-xs font-medium text-[#c5d7cd]"
              >
                Full Name *
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c998a]" />
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aditya Verma"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] py-3 pl-10 pr-4 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="mb-1.5 block text-xs font-medium text-[#c5d7cd]"
              >
                Email Address *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c998a]" />
                <input
                  id="reg-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] py-3 pl-10 pr-4 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-password"
                className="mb-1.5 block text-xs font-medium text-[#c5d7cd]"
              >
                Password *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c998a]" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] py-3 pl-10 pr-11 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7c998a] hover:text-white"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-usn"
                className="mb-1.5 block text-xs font-medium text-[#c5d7cd]"
              >
                USN <span className="text-[#7c998a]">(optional · kept private)</span>
              </label>
              <input
                id="reg-usn"
                type="text"
                value={usn}
                onChange={(e) => setUsn(e.target.value.toUpperCase())}
                placeholder="e.g. 1GD23CS042"
                className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 font-mono text-sm uppercase text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#a3e635] px-5 py-3 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Creating account...' : 'Create Account'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-[#9db6a7]">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-[#a3e635] hover:underline"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
