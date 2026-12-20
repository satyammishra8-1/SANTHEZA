import {useState, type ChangeEvent, type FormEvent} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  FileImage,
  ShieldCheck,
  X,
} from 'lucide-react';
import {MAX_IMAGE_SIZE_BYTES} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

const DEPARTMENTS = [
  'Computer Science & Engineering',
  'Information Science & Engineering',
  'Electronics & Communication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Artificial Intelligence & ML',
];

const YEARS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester',
];

export function RegisterPage() {
  useDocumentTitle('Create Student Account — Santheza');
  const {register} = useAuth();
  const {showToast, refreshAll} = useMarketplace();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [usn, setUsn] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [year, setYear] = useState(YEARS[2]);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [collegeIdPreview, setCollegeIdPreview] = useState<string>('');
  const [idFileName, setIdFileName] = useState<string>('');
  const [error, setError] = useState('');

  const handleIdUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (JPG, PNG, or WebP) for your GCEM ID.');
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setError('College ID image must be under 2 MB.');
      return;
    }
    setError('');
    setIdFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCollegeIdPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanUsn = usn.trim().toUpperCase();
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[1-4][A-Z]{2}\d{2}[A-Z]{2}\d{3}$/.test(cleanUsn)) {
      setError(
        'Enter a valid VTU/GCEM USN format (for example: 1GD23CS042).'
      );
      return;
    }
    if (!/^\d{10}$/.test(phone.trim())) {
      setError('Please enter a valid 10-digit mobile number.');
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
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const res = register({
      name,
      usn: cleanUsn,
      phone,
      email,
      department,
      year,
      password,
      collegeIdPreview: collegeIdPreview || undefined,
    });

    if (!res.ok) {
      setError(res.error);
      return;
    }

    refreshAll();
    showToast('Account created! Verify your email OTP next.');
    navigate('/verify-email', {replace: true});
  };

  return (
    <div className="hero-atmosphere min-h-[calc(100vh-4.5rem)] py-12 text-white">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#a3e635]/30 bg-[#0d2219] px-3.5 py-1.5 text-xs font-medium text-[#d4f59a]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#a3e635]" />
            One Account · Buy & Sell on Campus
          </div>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Join <span className="text-[#a3e635]">Santheza</span>
          </h1>
          <p className="mt-2 text-sm text-[#a6bbb0]">
            Every GCEM student gets one unified account for browsing, messaging,
            and selling. Admin accounts are provisioned separately.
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Aditya Verma"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  GCEM / VTU USN *
                </label>
                <input
                  type="text"
                  value={usn}
                  onChange={(e) => setUsn(e.target.value.toUpperCase())}
                  placeholder="1GD23CS042"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 font-mono text-sm uppercase text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Department
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#a3e635]"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Current Semester
                </label>
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#a3e635]"
                >
                  {YEARS.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@gcem.demo"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Password *
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min. 8 characters"
                    className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 pr-10 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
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
                <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                  Confirm Password *
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full rounded-xl border border-white/12 bg-[#07120d] px-3.5 py-2.5 text-sm text-white placeholder-[#5b7467] outline-none focus:border-[#a3e635]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#c5d7cd]">
                GCEM College ID Photo (recommended for faster approval)
              </label>
              {collegeIdPreview ? (
                <div className="flex items-center gap-4 rounded-2xl border border-[#a3e635]/30 bg-[#0d2219] p-3">
                  <img
                    src={collegeIdPreview}
                    alt="Uploaded college ID preview"
                    className="h-16 w-24 rounded-lg object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-white">
                      {idFileName || 'College ID preview'}
                    </p>
                    <p className="text-xs text-[#a3e635]">
                      Stored locally in demo browser storage
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCollegeIdPreview('');
                      setIdFileName('');
                    }}
                    className="rounded-lg p-1.5 text-[#9db6a7] hover:bg-white/10 hover:text-white"
                    aria-label="Remove ID preview"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-[#07120d] px-4 py-6 text-center transition hover:border-[#a3e635]/60">
                  <FileImage className="h-6 w-6 text-[#a3e635]" />
                  <span className="text-sm font-medium text-white">
                    Upload College ID preview
                  </span>
                  <span className="text-xs text-[#7c998a]">
                    JPG, PNG or WebP · Max 2 MB · Demo preview only
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleIdUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#a3e635] px-5 py-3 text-sm font-bold text-[#07110d] transition hover:bg-[#b5ee55]"
            >
              Create Account & Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#7c998a]">
            New accounts start as <strong className="text-[#c5d7cd]">Pending Verification</strong>.
            You can test approving them by signing into the Demo Admin Console.
          </p>

          <div className="mt-5 border-t border-white/10 pt-5 text-center text-sm text-[#9db6a7]">
            Already registered?{' '}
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
