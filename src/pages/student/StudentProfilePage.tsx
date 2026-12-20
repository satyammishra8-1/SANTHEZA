import {useState, type ChangeEvent, type FormEvent} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileImage,
  LogOut,
  Save,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {MAX_IMAGE_SIZE_BYTES} from '@/src/config/constants';
import {useAuth} from '@/src/context/AuthContext';
import {useMarketplace} from '@/src/context/MarketplaceContext';
import {useDocumentTitle} from '@/src/hooks/useDocumentTitle';

export function StudentProfilePage() {
  useDocumentTitle('Profile & Settings — Santheza');
  const {user, updateProfile, changePassword, logout} = useAuth();
  const {showToast, refreshAll} = useMarketplace();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [department, setDepartment] = useState(user?.department ?? '');
  const [year, setYear] = useState(user?.year ?? '');
  const [hostelOrArea, setHostelOrArea] = useState(user?.hostelOrArea ?? '');
  const [upiHandleMock, setUpiHandleMock] = useState(user?.upiHandleMock ?? '');
  const [responseNote, setResponseNote] = useState(user?.responseNote ?? '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwError, setPwError] = useState('');

  if (!user) return null;

  const handleProfileSave = (e: FormEvent) => {
    e.preventDefault();
    updateProfile({
      name: name.trim() || user.name,
      phone: phone.trim(),
      department: department.trim(),
      year: year.trim(),
      hostelOrArea: hostelOrArea.trim(),
      upiHandleMock: upiHandleMock.trim(),
      responseNote: responseNote.trim(),
    });
    refreshAll();
    showToast('Profile updated.');
  };

  const handleIdUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_SIZE_BYTES) {
      showToast('Upload a valid image under 2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({collegeIdPreview: reader.result});
        refreshAll();
        showToast(
          user.verificationStatus === 'rejected'
            ? 'College ID re-uploaded and queued for review.'
            : 'College ID preview saved locally.'
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePasswordChange = (e: FormEvent) => {
    e.preventDefault();
    setPwError('');
    const res = changePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPwError(res.error);
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    showToast('Password updated locally.');
  };

  const handleLogout = () => {
    logout();
    showToast('Signed out.');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0b1812] sm:text-3xl">
            Profile & Verification
          </h1>
          <p className="mt-1 text-sm text-[#5b6e64]">
            {user.email} · <span className="font-mono">{user.usn}</span>
          </p>
        </div>
        <Link
          to={`/seller/${user.id}`}
          className="inline-flex items-center justify-center rounded-full border border-[#0b1812]/15 bg-white px-4 py-2 text-xs font-semibold text-[#0b1812] hover:bg-[#f2f6ef]"
        >
          View Public Profile
        </Link>
      </div>

      {/* Verification Card */}
      <section className="rounded-3xl border border-[#0b1812]/10 bg-white p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            {user.verificationStatus === 'verified' ? (
              <ShieldCheck className="mt-0.5 h-6 w-6 shrink-0 text-emerald-700" />
            ) : user.verificationStatus === 'rejected' ? (
              <ShieldAlert className="mt-0.5 h-6 w-6 shrink-0 text-rose-600" />
            ) : (
              <Clock className="mt-0.5 h-6 w-6 shrink-0 text-amber-600" />
            )}
            <div>
              <h2 className="font-display text-lg font-bold text-[#0b1812]">
                Campus Verification:{' '}
                <span className="capitalize">{user.verificationStatus}</span>
              </h2>
              <p className="mt-1 text-xs text-[#54685d]">
                {user.verificationStatus === 'verified'
                  ? 'Your GCEM student identity is verified. You can buy, sell, message, and coordinate payments.'
                  : user.verificationStatus === 'rejected'
                    ? user.rejectionReason ||
                      'Please upload a clearer College ID photo showing your USN and validity.'
                    : 'Your verification request is waiting for admin review.'}
              </p>
            </div>
          </div>

          {user.verificationStatus !== 'verified' && (
            <label className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full bg-[#0b1812] px-4 py-2 text-xs font-semibold text-white hover:bg-[#19382a]">
              <FileImage className="h-4 w-4 text-[#a3e635]" />
              {user.collegeIdPreview ? 'Replace ID Photo' : 'Upload ID Photo'}
              <input
                type="file"
                accept="image/*"
                onChange={handleIdUpload}
                className="sr-only"
              />
            </label>
          )}
        </div>

        {user.collegeIdPreview && (
          <img
            src={user.collegeIdPreview}
            alt="Student College ID"
            className="mt-4 max-h-40 rounded-xl border border-[#0b1812]/10 object-cover"
          />
        )}
      </section>

      {/* Edit Profile Form */}
      <form
        onSubmit={handleProfileSave}
        className="space-y-4 rounded-3xl border border-[#0b1812]/10 bg-white p-6"
      >
        <h2 className="font-display text-lg font-bold text-[#0b1812]">
          Personal & Campus Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Department
            </label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Semester / Year
            </label>
            <input
              type="text"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Hostel / Area
            </label>
            <input
              type="text"
              value={hostelOrArea}
              onChange={(e) => setHostelOrArea(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
              Mock UPI ID (for coordination display)
            </label>
            <input
              type="text"
              value={upiHandleMock}
              onChange={(e) => setUpiHandleMock(e.target.value)}
              className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 font-mono text-sm outline-none focus:border-[#0b1812]"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-[#2e4037]">
            Pickup / Response Note
          </label>
          <input
            type="text"
            value={responseNote}
            onChange={(e) => setResponseNote(e.target.value)}
            className="w-full rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
          />
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#19382a]"
          >
            <Save className="h-4 w-4 text-[#a3e635]" />
            Save Profile
          </button>
        </div>
      </form>

      {/* Password & Sign out */}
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
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="rounded-xl border border-[#0b1812]/15 bg-[#fafcfa] px-3.5 py-2.5 text-sm outline-none focus:border-[#0b1812]"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-rose-200 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#0b1812] px-5 py-2.5 text-xs font-bold text-white"
          >
            <CheckCircle2 className="h-4 w-4 text-[#a3e635]" />
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
