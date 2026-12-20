import {DEMO_OTP_CODE, STORAGE_KEYS} from '@/src/config/constants';
import {mockUsers} from '@/src/data/users';
import {readStorage, writeStorage} from '@/src/services/storage';
import type {SellerProfile, UserAccount} from '@/src/types/marketplace';

interface PendingResetRecord {
  email: string;
  token: string;
  createdAt: string;
}

function getAllStoredUsers(): UserAccount[] {
  const stored = readStorage<UserAccount[] | null>(STORAGE_KEYS.USERS, null);
  if (stored && Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  writeStorage(STORAGE_KEYS.USERS, mockUsers);
  return mockUsers;
}

function saveUsers(users: UserAccount[]): void {
  writeStorage(STORAGE_KEYS.USERS, users);
}

export function maskUsn(usn: string): string {
  const clean = usn.trim().toUpperCase();
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, -3)}***`;
}

export function toPublicSellerProfile(user: UserAccount): SellerProfile {
  return {
    id: user.id,
    name: user.name,
    usnMasked: user.usnMasked || maskUsn(user.usn),
    department: user.department,
    year: user.year,
    hostelOrArea: user.hostelOrArea,
    whatsappNumber: user.phone,
    upiHandleMock: user.upiHandleMock,
    verificationStatus: user.verificationStatus,
    memberSince: user.memberSince,
    listingsSold: user.listingsSold,
    responseNote: user.responseNote,
  };
}

export function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export const authService = {
  getSessionUserId(): string | null {
    return readStorage<string | null>(STORAGE_KEYS.SESSION, null);
  },

  getCurrentUser(): UserAccount | null {
    const id = this.getSessionUserId();
    if (!id) return null;
    return this.getUserById(id) ?? null;
  },

  setSessionUserId(userId: string | null): void {
    if (!userId) {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.SESSION);
      } catch {
        // Ignore storage errors
      }
      return;
    }
    writeStorage(STORAGE_KEYS.SESSION, userId);
  },

  getAllUsers(): UserAccount[] {
    return getAllStoredUsers();
  },

  getStudents(): UserAccount[] {
    return getAllStoredUsers().filter((u) => u.role === 'student');
  },

  getUserById(id: string): UserAccount | undefined {
    return getAllStoredUsers().find((u) => u.id === id);
  },

  getPublicSellerById(id: string): SellerProfile | undefined {
    const user = this.getUserById(id);
    if (!user) return undefined;
    return toPublicSellerProfile(user);
  },

  login(
    emailInput: string,
    password: string
  ): {ok: true; user: UserAccount} | {ok: false; error: string} {
    const email = sanitizeEmail(emailInput);
    const user = getAllStoredUsers().find(
      (u) => sanitizeEmail(u.email) === email
    );

    if (!user) {
      return {ok: false, error: 'No account found with this email address.'};
    }
    if (user.password !== password) {
      return {ok: false, error: 'Incorrect password. Please try again.'};
    }
    if (user.accountStatus === 'suspended') {
      return {
        ok: false,
        error:
          'This student account is currently suspended by campus moderation. Contact the GCEM Santheza desk for assistance.',
      };
    }

    this.setSessionUserId(user.id);
    return {ok: true, user};
  },

  logout(): void {
    this.setSessionUserId(null);
  },

  register(input: {
    name: string;
    usn: string;
    phone: string;
    email: string;
    password: string;
    department?: string;
    year?: string;
    collegeIdPreview?: string;
  }): {ok: true; user: UserAccount} | {ok: false; error: string} {
    const users = getAllStoredUsers();
    const email = sanitizeEmail(input.email);
    const usn = input.usn.trim().toUpperCase();

    if (users.some((u) => sanitizeEmail(u.email) === email)) {
      return {ok: false, error: 'An account with this email already exists.'};
    }
    if (users.some((u) => u.usn.trim().toUpperCase() === usn)) {
      return {
        ok: false,
        error: `USN ${usn} is already registered on Santheza.`,
      };
    }

    const monthYear = new Date().toLocaleDateString('en-IN', {
      month: 'short',
      year: 'numeric',
    });

    const newUser: UserAccount = {
      id: `student-${Date.now()}`,
      role: 'student',
      name: input.name.trim(),
      email,
      password: input.password,
      usn,
      usnMasked: maskUsn(usn),
      phone: input.phone.trim(),
      department: input.department?.trim() || 'Computer Science & Engineering',
      year: input.year?.trim() || '3rd Semester',
      hostelOrArea: 'GCEM Campus',
      upiHandleMock: `${email.split('@')[0]}@mockupi`,
      collegeIdPreview: input.collegeIdPreview,
      emailVerified: false,
      verificationStatus: 'pending',
      accountStatus: 'active',
      memberSince: monthYear,
      listingsSold: 0,
      responseNote: 'Available on campus between classes',
      createdAt: new Date().toISOString(),
    };

    saveUsers([newUser, ...users]);
    this.setSessionUserId(newUser.id);
    return {ok: true, user: newUser};
  },

  verifyEmailOtp(
    userId: string,
    otp: string
  ): {ok: true; user: UserAccount} | {ok: false; error: string} {
    const cleaned = otp.trim();
    if (cleaned !== DEMO_OTP_CODE) {
      return {
        ok: false,
        error: `Invalid verification code. In demo mode, enter ${DEMO_OTP_CODE}.`,
      };
    }
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) {
      return {ok: false, error: 'Account not found.'};
    }
    const updated: UserAccount = {
      ...users[index],
      emailVerified: true,
    };
    const next = [...users];
    next[index] = updated;
    saveUsers(next);
    return {ok: true, user: updated};
  },

  requestPasswordReset(
    emailInput: string
  ): {ok: true; token: string; email: string} | {ok: false; error: string} {
    const email = sanitizeEmail(emailInput);
    const user = getAllStoredUsers().find(
      (u) => sanitizeEmail(u.email) === email
    );
    if (!user) {
      return {
        ok: false,
        error: 'No Santheza account matches that email address.',
      };
    }
    const token = `rst-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const record: PendingResetRecord = {
      email,
      token,
      createdAt: new Date().toISOString(),
    };
    writeStorage(STORAGE_KEYS.PENDING_RESET, record);
    return {ok: true, token, email};
  },

  getPendingReset(): PendingResetRecord | null {
    return readStorage<PendingResetRecord | null>(
      STORAGE_KEYS.PENDING_RESET,
      null
    );
  },

  resetPassword(
    emailInput: string,
    token: string,
    newPassword: string
  ): {ok: true} | {ok: false; error: string} {
    const email = sanitizeEmail(emailInput);
    const record = this.getPendingReset();
    if (!record || record.email !== email || record.token !== token.trim()) {
      return {
        ok: false,
        error: 'Invalid or expired reset code. Please request a new reset link.',
      };
    }
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => sanitizeEmail(u.email) === email);
    if (index === -1) {
      return {ok: false, error: 'Account not found.'};
    }
    const next = [...users];
    next[index] = {...next[index], password: newPassword};
    saveUsers(next);
    try {
      window.localStorage.removeItem(STORAGE_KEYS.PENDING_RESET);
    } catch {
      // Ignore storage errors
    }
    return {ok: true};
  },

  updateProfile(
    userId: string,
    updates: Partial<
      Pick<
        UserAccount,
        | 'name'
        | 'phone'
        | 'department'
        | 'year'
        | 'hostelOrArea'
        | 'upiHandleMock'
        | 'responseNote'
        | 'avatarUrl'
        | 'collegeIdPreview'
      >
    >
  ): UserAccount | null {
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) return null;

    const current = users[index];
    const shouldRequeueVerification =
      Boolean(updates.collegeIdPreview) &&
      updates.collegeIdPreview !== current.collegeIdPreview &&
      current.verificationStatus === 'rejected';

    const updated: UserAccount = {
      ...current,
      ...updates,
      ...(shouldRequeueVerification
        ? {verificationStatus: 'pending', rejectionReason: undefined}
        : {}),
    };
    const next = [...users];
    next[index] = updated;
    saveUsers(next);
    return updated;
  },

  changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): {ok: true} | {ok: false; error: string} {
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === userId);
    if (index === -1) {
      return {ok: false, error: 'Account not found.'};
    }
    if (users[index].password !== currentPassword) {
      return {ok: false, error: 'Current password is incorrect.'};
    }
    if (newPassword.length < 8) {
      return {
        ok: false,
        error: 'New password must be at least 8 characters long.',
      };
    }
    const next = [...users];
    next[index] = {...next[index], password: newPassword};
    saveUsers(next);
    return {ok: true};
  },

  incrementListingsSold(sellerId: string): void {
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === sellerId);
    if (index === -1) return;
    const next = [...users];
    next[index] = {
      ...next[index],
      listingsSold: (next[index].listingsSold ?? 0) + 1,
    };
    saveUsers(next);
  },

  // Admin moderation methods
  approveStudent(studentId: string): UserAccount | null {
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === studentId);
    if (index === -1) return null;
    const updated: UserAccount = {
      ...users[index],
      verificationStatus: 'verified',
      emailVerified: true,
      rejectionReason: undefined,
    };
    const next = [...users];
    next[index] = updated;
    saveUsers(next);
    return updated;
  },

  rejectStudent(studentId: string, reason: string): UserAccount | null {
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === studentId);
    if (index === -1) return null;
    const updated: UserAccount = {
      ...users[index],
      verificationStatus: 'rejected',
      rejectionReason: reason.trim(),
    };
    const next = [...users];
    next[index] = updated;
    saveUsers(next);
    return updated;
  },

  suspendStudent(studentId: string): UserAccount | null {
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === studentId);
    if (index === -1) return null;
    const updated: UserAccount = {
      ...users[index],
      accountStatus: 'suspended',
    };
    const next = [...users];
    next[index] = updated;
    saveUsers(next);
    return updated;
  },

  reactivateStudent(studentId: string): UserAccount | null {
    const users = getAllStoredUsers();
    const index = users.findIndex((u) => u.id === studentId);
    if (index === -1) return null;
    const updated: UserAccount = {
      ...users[index],
      accountStatus: 'active',
    };
    const next = [...users];
    next[index] = updated;
    saveUsers(next);
    return updated;
  },
};
