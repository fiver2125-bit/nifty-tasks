import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, User } from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import { translations, TranslationStrings } from '../lib/i18n';
import { formatUserError } from '../lib/utils';
import {
  checkIsAdmin,
  DEFAULT_PLATFORM_SETTINGS,
  ensureWalletInitialized,
  fetchPlatformSettings,
  fetchUserNotifications,
  fetchUserProfile,
  markAllNotificationsRead,
  markNotificationRead,
} from '../services/firestoreService';
import {
  AppRoute,
  Language,
  NotificationItem,
  PlatformSettings,
  UserProfile,
  Wallet,
} from '../types';

export interface ToastNotice {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationStrings;
  authReady: boolean;
  firebaseUser: User | null;
  profile: UserProfile | null;
  wallet: Wallet | null;
  isAdmin: boolean;
  platformSettings: PlatformSettings;
  refreshPlatformSettings: () => Promise<void>;
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  refreshNotifications: () => Promise<void>;
  markOneNotificationRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  toast: ToastNotice | null;
  showToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  dismissToast: () => void;
  firestoreOffline: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<User | null>;
  signOut: () => Promise<void>;
  refreshAccount: () => Promise<void>;
  setProfileDirect: (profile: UserProfile, wallet: Wallet) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function parseHashToRoute(): AppRoute {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { page: 'landing' };
  const parts = hash.split('/').filter(Boolean);
  const head = parts[0];
  if (head === 'marketplace') return { page: 'marketplace' };
  if (head === 'tasks' && parts[1]) return { page: 'task-detail', taskId: parts[1] };
  if (head === 'register') return { page: 'register' };
  if (head === 'login') return { page: 'login' };
  if (head === 'worker') return { page: 'worker-dashboard' };
  if (head === 'employer') return { page: 'employer-dashboard' };
  if (head === 'create-task') return { page: 'create-task' };
  if (head === 'submissions') return { page: 'submissions' };
  if (head === 'wallet') return { page: 'wallet' };
  if (head === 'withdrawals') return { page: 'withdrawals' };
  if (head === 'payment-methods') return { page: 'payment-methods' };
  if (head === 'profile') return { page: 'profile' };
  if (head === 'admin') return { page: 'admin' };
  if (head === 'help') return { page: 'help' };
  if (head === 'contact') return { page: 'contact' };
  if (head === 'terms') return { page: 'terms' };
  if (head === 'privacy') return { page: 'privacy' };
  if (head === 'report') return { page: 'report', taskId: parts[1] };
  return { page: 'landing' };
}

function routeToHash(route: AppRoute): string {
  switch (route.page) {
    case 'landing':
      return '#/';
    case 'marketplace':
      return '#/marketplace';
    case 'task-detail':
      return `#/tasks/${route.taskId}`;
    case 'register':
      return '#/register';
    case 'login':
      return '#/login';
    case 'worker-dashboard':
      return '#/worker';
    case 'employer-dashboard':
      return '#/employer';
    case 'create-task':
      return '#/create-task';
    case 'submissions':
      return '#/submissions';
    case 'wallet':
      return '#/wallet';
    case 'withdrawals':
      return '#/withdrawals';
    case 'payment-methods':
      return '#/payment-methods';
    case 'profile':
      return '#/profile';
    case 'admin':
      return '#/admin';
    case 'help':
      return '#/help';
    case 'contact':
      return '#/contact';
    case 'terms':
      return '#/terms';
    case 'privacy':
      return '#/privacy';
    case 'report':
      return route.taskId ? `#/report/${route.taskId}` : '#/report';
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseHashToRoute());
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem('nifty_tasks_lang');
      return saved === 'si' ? 'si' : 'en';
    } catch {
      return 'en';
    }
  });
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(
    DEFAULT_PLATFORM_SETTINGS
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [firestoreOffline, setFirestoreOffline] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const navigate = useCallback((next: AppRoute) => {
    setRoute(next);
    const targetHash = routeToHash(next);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHashToRoute());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const setLang = useCallback((nextLang: Language) => {
    setLangState(nextLang);
    try {
      window.localStorage.setItem('nifty_tasks_lang', nextLang);
    } catch {
      // Ignore storage access restrictions
    }
  }, []);

  const showToast = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'info') => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToast({ id, message, tone });
      setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const refreshPlatformSettings = useCallback(async () => {
    const settings = await fetchPlatformSettings();
    setPlatformSettings(settings);
  }, []);

  const loadAccountData = useCallback(async (user: User | null) => {
    if (!user) {
      setProfile(null);
      setWallet(null);
      setIsAdmin(false);
      setNotifications([]);
      return;
    }
    try {
      const [userProfile, adminFlag, notifs] = await Promise.all([
        fetchUserProfile(user.uid),
        checkIsAdmin(user.uid),
        fetchUserNotifications(user.uid),
      ]);
      setProfile(userProfile);
      setIsAdmin(adminFlag);
      setNotifications(notifs);
      if (userProfile) {
        const w = await ensureWalletInitialized(user.uid);
        setWallet(w);
        if (userProfile.preferredLang === 'si' || userProfile.preferredLang === 'en') {
          setLangState(userProfile.preferredLang);
        }
      } else {
        setWallet(null);
      }
    } catch (err) {
      console.error('Failed loading user profile:', err);
    }
  }, []);

  useEffect(() => {
    testConnection().then((res) => {
      setFirestoreOffline(res.offline);
    });
    refreshPlatformSettings();

    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await loadAccountData(user);
      setAuthReady(true);
    });
    return unsub;
  }, [loadAccountData, refreshPlatformSettings]);

  const refreshNotifications = useCallback(async () => {
    if (!auth.currentUser) return;
    const list = await fetchUserNotifications(auth.currentUser.uid);
    setNotifications(list);
  }, []);

  const markOneNotificationRead = useCallback(async (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await markNotificationRead(id);
  }, []);

  const markAllRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await markAllNotificationsRead(notifications);
  }, [notifications]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      await loadAccountData(result.user);
      return result.user;
    } catch (err) {
      setAuthError(formatUserError(err, 'Google sign-in failed.'));
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, [loadAccountData]);

  const signOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      await firebaseSignOut(auth);
      setProfile(null);
      setWallet(null);
      setIsAdmin(false);
      setNotifications([]);
      navigate({ page: 'landing' });
    } finally {
      setAuthBusy(false);
    }
  }, [navigate]);

  const refreshAccount = useCallback(async () => {
    await Promise.all([loadAccountData(auth.currentUser), refreshPlatformSettings()]);
  }, [loadAccountData, refreshPlatformSettings]);

  const setProfileDirect = useCallback((nextProfile: UserProfile, nextWallet: Wallet) => {
    setProfile(nextProfile);
    setWallet(nextWallet);
  }, []);

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        lang,
        setLang,
        t: translations[lang],
        authReady,
        firebaseUser,
        profile,
        wallet,
        isAdmin,
        platformSettings,
        refreshPlatformSettings,
        notifications,
        unreadNotificationCount,
        refreshNotifications,
        markOneNotificationRead,
        markAllRead,
        toast,
        showToast,
        dismissToast,
        firestoreOffline,
        authBusy,
        authError,
        signInWithGoogle,
        signOut,
        refreshAccount,
        setProfileDirect,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
