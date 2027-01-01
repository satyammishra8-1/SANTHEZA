import {useState, type FormEvent} from 'react';
import {Link} from 'react-router-dom';
import {AlertCircle, ArrowLeft, CheckCircle2, Mail} from 'lucide-react';
import {authService} from '@/src/services/authService';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function ForgotPasswordPage() {
  useDocumentTitle('Forgot Password — Santheza');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [resetInfo, setResetInfo] = useState<{
    email: string;
    token: string;
  } | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const res = authService.requestPasswordReset(email);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setResetInfo({email: res.email, token: res.token});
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
            Reset your password
          </h1>
          <p className="mt-1 text-sm text-[#9db6a7]">
            Simulated reset flow — generates a local one-time reset code without
            sending a real email.
          </p>

          {resetInfo ? (
            <div className="mt-6 rounded-2xl border border-[#a3e635]/30 bg-[#0d2219] p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#a3e635]">
                <CheckCircle2 className="h-4 w-4" />
                Reset code generated
              </div>
              <p className="mt-2 text-xs text-[#c5d7cd]">
                Use this demo reset code for <strong>{resetInfo.email}</strong>:
              </p>
              <p className="mt-2 rounded-xl bg-[#07120d] px-3 py-2 text-center font-mono text-base font-bold tracking-widest text-[#a3e635]">
                {resetInfo.token}
              </p>
              <Link
                to={`/reset-password?email=${encodeURIComponent(resetInfo.email)}&token=${encodeURIComponent(resetInfo.token)}`}
                className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#a3e635] px-4 py-2.5 text-sm font-bold text-[#07110d]"
              >
                Continue to Reset Password
              </Link>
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
                  Registered Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7c998a]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="ananya.rao@santheza.demo"
                    className="w-full rounded-xl border border-white/12 bg-[#07120d] py-3 pl-10 pr-4 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#a3e635] px-5 py-3 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
              >
                Generate Reset Code
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
