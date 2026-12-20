import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {authService} from '@/src/services/authService';
import type {UserAccount} from '@/src/types/marketplace';

interface RegisterInput {
  name: string;
  usn: string;
  phone: string;
  email: string;
  password: string;
  department?: string;
  year?: string;
  collegeIdPreview?: string;
}

interface AuthContextValue {
  user: UserAccount | null;
  authVersion: number;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  isVerifiedStudent: boolean;
  isSuspended: boolean;
  login: (
    email: string,
    password: string
  ) => {ok: true; user: UserAccount} | {ok: false; error: string};
  register: (
    input: RegisterInput
  ) => {ok: true; user: UserAccount} | {ok: false; error: string};
  verifyOtp: (
    otp: string
  ) => {ok: true; user: UserAccount} | {ok: false; error: string};
  logout: () => void;
  refreshUser: () => void;
  updateProfile: (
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
  ) => UserAccount | null;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => {ok: true} | {ok: false; error: string};
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<UserAccount | null>(() =>
    authService.getCurrentUser()
  );
  const [authVersion, setAuthVersion] = useState(0);

  const refreshUser = useCallback(() => {
    setUser(authService.getCurrentUser());
    setAuthVersion((v) => v + 1);
  }, []);

  const login = useCallback((email: string, password: string) => {
    const res = authService.login(email, password);
    if (res.ok) {
      setUser(res.user);
      setAuthVersion((v) => v + 1);
    }
    return res;
  }, []);

  const register = useCallback((input: RegisterInput) => {
    const res = authService.register(input);
    if (res.ok) {
      setUser(res.user);
      setAuthVersion((v) => v + 1);
    }
    return res;
  }, []);

  const verifyOtp = useCallback(
    (otp: string) => {
      if (!user) {
        return {ok: false as const, error: 'Please sign in first.'};
      }
      const res = authService.verifyEmailOtp(user.id, otp);
      if (res.ok) {
        setUser(res.user);
        setAuthVersion((v) => v + 1);
      }
      return res;
    },
    [user]
  );

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    setAuthVersion((v) => v + 1);
  }, []);

  const updateProfile = useCallback(
    (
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
    ) => {
      if (!user) return null;
      const updated = authService.updateProfile(user.id, updates);
      if (updated) {
        setUser(updated);
        setAuthVersion((v) => v + 1);
      }
      return updated;
    },
    [user]
  );

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string) => {
      if (!user) {
        return {ok: false as const, error: 'Please sign in first.'};
      }
      const res = authService.changePassword(
        user.id,
        currentPassword,
        newPassword
      );
      if (res.ok) {
        refreshUser();
      }
      return res;
    },
    [user, refreshUser]
  );

  const value = useMemo<AuthContextValue>(() => {
    const isAuthenticated = Boolean(user);
    const isAdmin = user?.role === 'admin';
    const isStudent = user?.role === 'student';
    const isSuspended = user?.accountStatus === 'suspended';
    const isVerifiedStudent =
      isStudent && user?.verificationStatus === 'verified' && !isSuspended;

    return {
      user,
      authVersion,
      isAuthenticated,
      isAdmin,
      isStudent,
      isVerifiedStudent,
      isSuspended,
      login,
      register,
      verifyOtp,
      logout,
      refreshUser,
      updateProfile,
      changePassword,
    };
  }, [
    user,
    authVersion,
    login,
    register,
    verifyOtp,
    logout,
    refreshUser,
    updateProfile,
    changePassword,
  ]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
