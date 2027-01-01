import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {ApiError, apiRequest} from '@/src/services/apiClient';
import {disconnectSocket} from '@/src/services/socketClient';
import type {ApiUser} from '@/src/types/api';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
  usn?: string;
}

interface AuthContextValue {
  user: ApiUser | null;
  loading: boolean;
  authVersion: number;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStudent: boolean;
  isVerifiedStudent: boolean;
  isSuspended: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ok: true; user: ApiUser} | {ok: false; error: string}>;
  register: (
    input: RegisterInput
  ) => Promise<{ok: true; user: ApiUser} | {ok: false; error: string}>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateProfile: (
    updates: Partial<
      Pick<
        ApiUser,
        | 'name'
        | 'usn'
        | 'department'
        | 'semester'
        | 'hostelOrArea'
        | 'bio'
        | 'phone'
        | 'showPhoneInChat'
      >
    >
  ) => Promise<{ok: true; user: ApiUser} | {ok: false; error: string}>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<{ok: true} | {ok: false; error: string}>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: ReactNode}) {
  const [user, setUser] = useState<ApiUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [authVersion, setAuthVersion] = useState(0);

  const refreshUser = useCallback(async () => {
    try {
      const data = await apiRequest<{user: ApiUser | null}>('/api/auth/me');
      setUser(data.user);
      setAuthVersion((v) => v + 1);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const data = await apiRequest<{user: ApiUser}>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({email, password}),
      });
      setUser(data.user);
      setAuthVersion((v) => v + 1);
      return {ok: true as const, user: data.user};
    } catch (err) {
      const msg =
        err instanceof ApiError ? err.message : 'Unable to sign in right now.';
      return {ok: false as const, error: msg};
    }
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    try {
      const data = await apiRequest<{user: ApiUser}>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(input),
      });
      setUser(data.user);
      setAuthVersion((v) => v + 1);
      return {ok: true as const, user: data.user};
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to create account right now.';
      return {ok: false as const, error: msg};
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', {method: 'POST'});
    } catch {
      // Ignore network failure on logout
    }
    disconnectSocket();
    setUser(null);
    setAuthVersion((v) => v + 1);
  }, []);

  const updateProfile = useCallback(
    async (
      updates: Partial<
        Pick<
          ApiUser,
          | 'name'
          | 'usn'
          | 'department'
          | 'semester'
          | 'hostelOrArea'
          | 'bio'
          | 'phone'
          | 'showPhoneInChat'
        >
      >
    ) => {
      try {
        const data = await apiRequest<{user: ApiUser}>('/api/auth/profile', {
          method: 'PATCH',
          body: JSON.stringify(updates),
        });
        setUser(data.user);
        setAuthVersion((v) => v + 1);
        return {ok: true as const, user: data.user};
      } catch (err) {
        const msg =
          err instanceof ApiError ? err.message : 'Failed to update profile.';
        return {ok: false as const, error: msg};
      }
    },
    []
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      try {
        await apiRequest('/api/auth/change-password', {
          method: 'POST',
          body: JSON.stringify({currentPassword, newPassword}),
        });
        return {ok: true as const};
      } catch (err) {
        const msg =
          err instanceof ApiError ? err.message : 'Failed to update password.';
        return {ok: false as const, error: msg};
      }
    },
    []
  );

  const value = useMemo<AuthContextValue>(() => {
    const isAuthenticated = Boolean(user);
    const isAdmin = user?.role === 'admin';
    const isStudent = user?.role === 'student';
    const isSuspended = user?.accountStatus === 'suspended';
    const isVerifiedStudent = isStudent && !isSuspended;

    return {
      user,
      loading,
      authVersion,
      isAuthenticated,
      isAdmin,
      isStudent,
      isVerifiedStudent,
      isSuspended,
      login,
      register,
      logout,
      refreshUser,
      updateProfile,
      changePassword,
    };
  }, [
    user,
    loading,
    authVersion,
    login,
    register,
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
