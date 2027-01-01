import {useState, type FormEvent} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  LogOut,
  Save,
  ShieldCheck,
} from 'lucide-react';
import {
  DEPARTMENT_LABELS,
  GCEM_DEPARTMENTS,
  SEMESTERS,
} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';
import {formatSemester} from '@/src/utils/format';

export function StudentProfilePage() {
  useDocumentTitle('Profile & Privacy — Santheza');
  const {user, updateProfile, changePassword, logout} = useAuth();
  const {showToast, refreshAll} = useMarketplace();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? '');
  const [usn, setUsn] = useState(user?.usn ?? '');
  const [department, setDepartment] = useState(user?.department ?? '');
  const [semester, setSemester] = useState<string>(
    user?.semester ? String(user.semester) : ''
  );
  const [hostelOrArea, setHostelOrArea] = useState(user?.hostelOrArea ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [showPhoneInChat, setShowPhoneInChat] = useState(
    Boolean(user?.showPhoneInChat)
  );
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwError, setPwError] = useState('');

  if (!user) return null;

  const handleProfileSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await updateProfile({
      name: name.trim() || user.name,
      usn: usn.trim() ? usn.trim().toUpperCase() : undefined,
      department: department.trim() || undefined,
      semester: semester ? Number(semester) : undefined,
      hostelOrArea: hostelOrArea.trim() || undefined,
      bio: bio.trim() || undefined,
      phone: phone.trim() || undefined,
      showPhoneInChat,
    });
    setSaving(false);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    refreshAll();
    showToast('Profile & privacy settings saved.');
  };

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setPwError('');
    const res = await changePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPwError(res.error);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    showToast('Password updated.');
  };

  const handleLogout = async () => {
    await logout();
    showToast('Signed out.');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
            Profile & Privacy
          </h1>
          <p className="mt-1 text-sm text-[#5b6e64]">
            {user.email} <span className="text-xs">(kept private)</span>
          </p>
        </div>
        <Link
          to={`/seller/${user.id}`}
          className="inline-flex items-center justify-center rounded-full border border-[#0b1812]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef]"
        >
          View Public Profile
        </Link>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs text-emerald-950">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        <div>
          <p className="font-bold">Privacy-first campus identity</p>
          <p className="mt-0.5">
            Your email, USN, and phone number are never displayed on public
            listings or profiles. Phone sharing inside chat is strictly opt-in.
          </p>
        </div>
      </div>

      <form
        onSubmit={handleProfileSave}
        className="space-y-4 rounded-3xl border border-[#0b1812]/10 bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold text-[#0b1812]">
          Campus Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              USN (optional · always private)
            </label>
            <input
              type="text"
              value={usn}
              onChange={(e) => setUsn(e.target.value.toUpperCase())}
              placeholder="e.g. 1GD23CS042"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 font-mono text-sm uppercase outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Department
            </label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            >
              <option value="">Select department</option>
              {GCEM_DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {DEPARTMENT_LABELS[d]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            >
              <option value="">Select semester</option>
              {SEMESTERS.map((s) => (
                <option key={s} value={s}>
                  {formatSemester(s)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Hostel / Area
            </label>
            <input
              type="text"
              value={hostelOrArea}
              onChange={(e) => setHostelOrArea(e.target.value)}
              placeholder="e.g. GCEM Campus / Hoodi"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Phone Number (optional · private by default)
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
            Bio / Pickup Availability Note
          </label>
          <input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="e.g. Available near Central Library during lunch break"
            className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-2xl border border-[#0b1812]/10 bg-[#f6f9f4] p-3.5 text-xs font-medium text-[#2e4037]">
          <input
            type="checkbox"
            checked={showPhoneInChat}
            onChange={(e) => setShowPhoneInChat(e.target.checked)}
            className="h-4 w-4 rounded accent-[#14533c]"
          />
          <Lock className="h-3.5 w-3.5 text-[#14533c]" />
          <span>
            Allow peers I am chatting with to see my phone number (off by
            default)
          </span>
        </label>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#19382a] cursor-pointer"
          >
            <Save className="h-4 w-4 text-[#a3e635]" />
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-3xl border border-[#0b1812]/10 bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold text-[#0b1812]">
          Change Password
        </h2>
        {pwError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{pwError}</span>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
          />
          <input
            type="password"
            required
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-xs font-bold text-white cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4 text-[#a3e635]" />
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
