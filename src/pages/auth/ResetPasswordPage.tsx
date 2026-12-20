import {useState, type FormEvent} from 'react';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {AlertCircle, ArrowLeft, CheckCircle2, Lock} from 'lucide-react';
import {authService} from '@/src/services/authService';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function ResetPasswordPage() {
  useDocumentTitle('Set New Password — Santheza');
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const {showToast} = useMarketplace();

  const [email, setEmail] = useState(params.get('email') ?? '');
  const [token, setToken] = useState(params.get('token') ?? '');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    const res = authService.resetPassword(email, token, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setDone(true);
    showToast('Password updated. You can sign in now.');
  };

  return (
    <div className="hero-atmosphere min-h-[calc(100vh-4.5rem)] py-16 text-white">
      <div className="mx-auto max-w-md px-4 sm:px-6">
        <div className="rounded-3xl border border-white/12 bg-[#0b1b15] p-6 shadow-2xl sm:p-8">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9db6a7] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign in
          </Link>

          <h1 className="mt-4 font-display text-2xl font-bold">
            Set a new password
          </h1>

          {done ? (
            <div className="mt-6 rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-[#a3e635]" />
              <p className="mt-3 text-sm font-semibold text-white">
                Password updated locally
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-4 w-full rounded-full bg-[#a3e635] px-4 py-2.5 text-sm font-bold text-[#07110d]"
              >
                Sign in with New Password
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#a3e635]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Reset Code
                </label>
                <input
                  type="text"
                  required
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 font-mono text-sm text-white outline-none focus:border-[#a3e635]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c998a]" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full rounded-xl border border-white/12 bg-[#07120d] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-[#a3e635]"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#a3e635]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#a3e635] px-5 py-3 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
              >
                Update Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
