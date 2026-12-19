import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { DEMO_ACCOUNT, DEMO_EMAIL } from '@/services/demoData';
import { readStorage, removeStorage, STORAGE_KEYS, writeStorage } from '@/services/storage';
import type { AuthAccount } from '@/types/fitness';
import { uid } from '@/utils/fitness';

interface FitnessAuthValue {
  user: AuthAccount | null;
  loading: boolean;
  isDemo: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateAccount: (patch: Partial<Pick<AuthAccount, 'name' | 'email'>>) => void;
}

const FitnessAuthContext = createContext<FitnessAuthValue | undefined>(undefined);

function loadAccounts(): AuthAccount[] {
  const accounts = readStorage<AuthAccount[]>(STORAGE_KEYS.accounts, []);
  if (!accounts.some((account) => account.email.toLowerCase() === DEMO_EMAIL.toLowerCase())) {
    const next = [DEMO_ACCOUNT, ...accounts];
    writeStorage(STORAGE_KEYS.accounts, next);
    return next;
  }
  return accounts;
}

export function FitnessAuthProvider({ children }: { children: ReactNode }) {
  const [accounts, setAccounts] = useState<AuthAccount[]>(() => loadAccounts());
  const [user, setUser] = useState<AuthAccount | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = readStorage<{ userId: string } | null>(STORAGE_KEYS.session, null);
    const found = session ? accounts.find((account) => account.id === session.userId) : null;
    const timer = window.setTimeout(() => {
      setUser(found ?? null);
      setLoading(false);
    }, 320);
    return () => window.clearTimeout(timer);
    // Accounts are stable for the initial session restore.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistAccounts = useCallback((next: AuthAccount[]) => {
    setAccounts(next);
    writeStorage(STORAGE_KEYS.accounts, next);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      const normalized = email.trim().toLowerCase();
      const account = accounts.find((item) => item.email.toLowerCase() === normalized);
      if (!account) throw new Error('No account found with that email. Try the demo account.');
      if (account.password !== password) throw new Error('Incorrect password. Please try again.');
      writeStorage(STORAGE_KEYS.session, { userId: account.id });
      setUser(account);
    },
    [accounts],
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      await new Promise((resolve) => window.setTimeout(resolve, 520));
      const normalized = email.trim().toLowerCase();
      if (accounts.some((item) => item.email.toLowerCase() === normalized)) {
        throw new Error('An account with this email already exists. Try logging in.');
      }
      const account: AuthAccount = {
        id: uid('acct'),
        name: name.trim(),
        email: normalized,
        password,
        createdAt: new Date().toISOString(),
      };
      const next = [...accounts, account];
      persistAccounts(next);
      writeStorage(STORAGE_KEYS.session, { userId: account.id });
      setUser(account);
    },
    [accounts, persistAccounts],
  );

  const logout = useCallback(() => {
    removeStorage(STORAGE_KEYS.session);
    setUser(null);
  }, []);

  const updateAccount = useCallback(
    (patch: Partial<Pick<AuthAccount, 'name' | 'email'>>) => {
      if (!user) return;
      const next = accounts.map((account) => (account.id === user.id ? { ...account, ...patch } : account));
      persistAccounts(next);
      setUser((current) => (current ? { ...current, ...patch } : current));
    },
    [accounts, persistAccounts, user],
  );

  const value = useMemo<FitnessAuthValue>(
    () => ({
      user,
      loading,
      isDemo: user?.email.toLowerCase() === DEMO_EMAIL.toLowerCase(),
      login,
      signup,
      logout,
      updateAccount,
    }),
    [user, loading, login, signup, logout, updateAccount],
  );

  return <FitnessAuthContext.Provider value={value}>{children}</FitnessAuthContext.Provider>;
}

export function useFitnessAuth() {
  const context = useContext(FitnessAuthContext);
  if (!context) throw new Error('useFitnessAuth must be used within FitnessAuthProvider');
  return context;
}
