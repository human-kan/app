import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import type { Session } from '@supabase/supabase-js';
import './index.css';
import LandingPage from './components/LandingPage';
import WhyChooseUsPage from './components/WhyChooseUsPage';
import FAQPage from './components/FAQPage';
import BookMeetingPage from './components/BookMeetingPage';
import ContactPage from './components/ContactPage';
import LoginPage from './components/LoginPage';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import ClientDashboard from './components/ClientDashboard';
import BackgroundVideo from './components/BackgroundVideo';
import AsciiButterfliesOverlay from './components/AsciiButterfliesOverlay';
import SiteFrameBezel from './components/SiteFrameBezel';
import { useVapiData } from './hooks/useVapiData';
import { Activity } from 'lucide-react';
import { AppUser } from './users';
import { db } from './db';
import { supabase } from './supabaseClient';
import { AuthMethod, clearSessionCookie, readSessionCookie, setSessionCookie } from './sessionCookie';

function formatOAuthErrorMessage(
  rawError?: string | null,
  rawCode?: string | null,
  rawDescription?: string | null
): string {
  const combined = `${rawCode || ''} ${rawError || ''} ${rawDescription || ''}`.toLowerCase();
  if (combined.includes('signup') && combined.includes('not allowed')) {
    return 'Access denied. Only email addresses provisioned via SAI can sign in.';
  }
  if (
    combined.includes('not provisioned') ||
    combined.includes('not authorized') ||
    combined.includes('access denied')
  ) {
    return rawDescription?.trim() || 'Access denied. Only email addresses provisioned via SAI can sign in.';
  }
  if (
    rawError === 'access_denied' &&
    (combined.includes('user') || combined.includes('cancel') || combined.includes('denied'))
  ) {
    return 'Google sign-in was cancelled.';
  }
  return rawDescription?.trim() || rawError?.trim() || 'Google sign-in failed. Please try again.';
}

function readOAuthUrlState() {
  if (typeof window === 'undefined') {
    return { hasError: false, errorMessage: null as string | null, hasTokens: false };
  }
  const cleanPath = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (cleanPath !== '/' && cleanPath !== '/login') {
    return { hasError: false, errorMessage: null as string | null, hasTokens: false };
  }
  const searchParams = new URLSearchParams(window.location.search);
  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
  const getParam = (key: string) => searchParams.get(key) ?? hashParams.get(key);

  const rawError = getParam('error');
  const rawCode = getParam('error_code');
  const rawDescription = getParam('error_description');
  const hasError = Boolean(rawError || rawCode || rawDescription);
  const hasTokens = Boolean(
    getParam('access_token') || getParam('refresh_token') || getParam('code')
  );

  return {
    hasError,
    errorMessage: hasError ? formatOAuthErrorMessage(rawError, rawCode, rawDescription) : null,
    hasTokens,
  };
}

function hasStoredSupabaseSession(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('sb-') && key.endsWith('-auth-token')) {
        const raw = window.localStorage.getItem(key);
        if (raw && raw !== 'null' && raw !== '{}') return true;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return false;
}

const INITIAL_OAUTH_URL_STATE = readOAuthUrlState();
const INITIAL_HAS_STORED_SESSION = hasStoredSupabaseSession();
const INITIAL_SESSION_COOKIE = readSessionCookie();

const ChatWidget = lazy(() => import('./components/ChatWidget'));

function App() {
  const [allUsers, setAllUsers] = useState<AppUser[]>([]);
  const [usersLoaded, setUsersLoaded] = useState(false);
  const [globalAnnouncement, setGlobalAnnouncement] = useState<string>('');
  const [dbError, setDbError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<AppUser | null>(() => {
    if (INITIAL_OAUTH_URL_STATE.hasError) return null;
    return INITIAL_SESSION_COOKIE?.user ?? null;
  });
  const [authSession, setAuthSession] = useState<Session | null>(null);
  const [oauthError, setOauthError] = useState<string | null>(() => INITIAL_OAUTH_URL_STATE.errorMessage);
  const [isStartingOAuth, setIsStartingOAuth] = useState(false);
  const [isCompletingOAuth, setIsCompletingOAuth] = useState<boolean>(
    () => Boolean(supabase) && (INITIAL_OAUTH_URL_STATE.hasTokens || (!INITIAL_SESSION_COOKIE?.user && INITIAL_HAS_STORED_SESSION))
  );
  const [authChecked, setAuthChecked] = useState<boolean>(() => !supabase);
  const isSigningOutRef = useRef(false);
  const verifiedOAuthTokenRef = useRef<string | null>(null);
  const hasSyncedFromDbRef = useRef(false);
  const [avgClientValue, setAvgClientValue] = useState('350');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [latency, setLatency] = useState('0.6s');
  const getViewFromPath = (path: string): 'landing' | 'login' | 'why-choose-us' | 'faq' | 'book' | 'contact' => {
    const clean = path.toLowerCase().replace(/\/+$/, '') || '/';
    if (clean === '/why-choose-us') return 'why-choose-us';
    if (clean === '/faq') return 'faq';
    if (clean === '/book' || clean === '/meeting') return 'book';
    if (clean === '/contact') return 'contact';
    if (clean === '/login') return 'login';
    return 'landing';
  };

  const [viewMode, setViewMode] = useState<'landing' | 'login' | 'why-choose-us' | 'faq' | 'book' | 'contact'>(() => {
    if (INITIAL_OAUTH_URL_STATE.hasError || INITIAL_OAUTH_URL_STATE.hasTokens) return 'login';
    return getViewFromPath(window.location.pathname);
  });

  const navigateView = (mode: 'landing' | 'login' | 'why-choose-us' | 'faq' | 'book' | 'contact') => {
    setViewMode(mode);
    const targetPath = mode === 'landing' ? '/' : `/${mode}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      setViewMode(getViewFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // --- 🔄 DATABASE INITIALIZATION & SYNC ---
  useEffect(() => {
    const initDb = async () => {
      try {
        let users = await db.getUsers();

        // Seed logic removed for production readiness.
        // If users were empty, it now stays empty until provisioned via console.

        setAllUsers(users);
        setUsersLoaded(true);
        const announce = await db.getAnnouncement();
        setGlobalAnnouncement(announce);
      } catch (err: any) {
        console.error("Supabase init failed:", err);
        setDbError(err.message || "Unknown cloud connection error");
      } finally {
        // DB loading handled
      }
    };
    initDb();
  }, []);

  // --- 🔐 SUPABASE GOOGLE OAUTH SESSION SYNC ---
  useEffect(() => {
    const client = supabase;
    if (!client) {
      setIsCompletingOAuth(false);
      return;
    }

    let active = true;
    const initialUrlState = INITIAL_OAUTH_URL_STATE;

    const setupAuth = async () => {
      try {
        const { error: initError } = await client.auth.initialize();
        if (!active) return;

        if (initError) {
          setOauthError(
            initialUrlState.errorMessage ||
              formatOAuthErrorMessage(initError.name, initError.code, initError.message)
          );
          setIsCompletingOAuth(false);
          navigateView('login');
        }

        const { data: { session } } = await client.auth.getSession();
        if (!active) return;

        if (!isSigningOutRef.current) {
          setAuthSession((prev) =>
            prev?.access_token === session?.access_token ? prev : (session ?? null)
          );
        }

        if (!session && !initError && initialUrlState.hasTokens) {
          setOauthError('Unable to complete Google sign-in. Please try again.');
          setIsCompletingOAuth(false);
          navigateView('login');
        } else if (!session) {
          setIsCompletingOAuth(false);
        }
      } catch (err) {
        if (!active) return;
        console.error('[Auth] Initialization failed:', err);
        setOauthError(initialUrlState.errorMessage || 'Google sign-in failed. Please try again.');
        setIsCompletingOAuth(false);
        navigateView('login');
      } finally {
        if (active && (initialUrlState.hasTokens || initialUrlState.hasError)) {
          const targetPath = '/login';
          if (window.location.pathname !== targetPath || window.location.search || window.location.hash) {
            window.history.replaceState({}, '', targetPath);
          }
        }
        if (active) {
          setAuthChecked(true);
        }
      }
    };

    setupAuth();

    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        verifiedOAuthTokenRef.current = null;
        setAuthSession(null);
        setIsCompletingOAuth(false);
        if (!isSigningOutRef.current) {
          const currentCookie = readSessionCookie();
          if (currentCookie?.authMethod === 'google') {
            clearSessionCookie();
            setCurrentUser(null);
          }
        }
        return;
      }
      if (!isSigningOutRef.current && session) {
        setAuthSession((prev) =>
          prev?.access_token === session.access_token ? prev : session
        );
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client || !authSession || !usersLoaded || isSigningOutRef.current || dbError) {
      return;
    }
    if (verifiedOAuthTokenRef.current === authSession.access_token && currentUser) {
      return;
    }

    let cancelled = false;

    const verifyProvisionedGoogleUser = async () => {
      if (!currentUser) {
        setIsCompletingOAuth(true);
      }
      try {
        const { data: userData, error: userError } = await client.auth.getUser();
        if (cancelled) return;

        const authUser = userData?.user;
        const rawEmail = authUser?.email?.trim() || '';
        const normalizedEmail = rawEmail.toLowerCase();
        const isEmailVerified = Boolean(
          authUser?.email_confirmed_at ||
          authUser?.confirmed_at ||
          authUser?.user_metadata?.email_verified
        );

        if (userError || !authUser || !normalizedEmail || !isEmailVerified) {
          await client.auth.signOut({ scope: 'local' });
          if (cancelled) return;
          verifiedOAuthTokenRef.current = null;
          clearSessionCookie();
          setAuthSession(null);
          setCurrentUser(null);
          setOauthError(
            !isEmailVerified && rawEmail
              ? 'Your Google email address is not verified.'
              : 'Unable to verify your Google session. Please try again.'
          );
          navigateView('login');
          return;
        }

        let candidateUsers = allUsers;
        let matchedUser = candidateUsers.find(
          (u) => (u.email || '').trim().toLowerCase() === normalizedEmail
        );

        if (!matchedUser) {
          const latestUsers = await db.getUsers();
          if (cancelled) return;
          candidateUsers = latestUsers;
          setAllUsers(latestUsers);
          matchedUser = candidateUsers.find(
            (u) => (u.email || '').trim().toLowerCase() === normalizedEmail
          );
        }

        if (!matchedUser) {
          await client.auth.signOut({ scope: 'local' });
          if (cancelled) return;
          verifiedOAuthTokenRef.current = null;
          clearSessionCookie();
          setAuthSession(null);
          setCurrentUser(null);
          setOauthError(
            `Access denied. "${rawEmail}" is not provisioned for SAI. Contact hi@smthin.com for access.`
          );
          navigateView('login');
          return;
        }

        verifiedOAuthTokenRef.current = authSession.access_token;
        setOauthError(null);
        handleLogin(matchedUser, 'google');
      } catch (err) {
        if (cancelled) return;
        console.error('[Auth] Google verification failed:', err);
        if (!currentUser) {
          setOauthError('Unable to verify your provisioned account. Please try again.');
          navigateView('login');
        }
      } finally {
        if (!cancelled) {
          setIsCompletingOAuth(false);
        }
      }
    };

    verifyProvisionedGoogleUser();

    return () => {
      cancelled = true;
    };
  }, [authSession, usersLoaded, dbError]);

  useEffect(() => {
    if (!usersLoaded || isSigningOutRef.current || dbError || hasSyncedFromDbRef.current) {
      return;
    }

    const cookieSession = readSessionCookie();
    if (!cookieSession || INITIAL_OAUTH_URL_STATE.hasError || INITIAL_OAUTH_URL_STATE.hasTokens) {
      if (INITIAL_OAUTH_URL_STATE.hasError) {
        clearSessionCookie();
        setCurrentUser(null);
      }
      hasSyncedFromDbRef.current = true;
      return;
    }

    if (cookieSession.authMethod === 'google' && (!authChecked || authSession)) {
      return;
    }

    hasSyncedFromDbRef.current = true;
    const matchedUser = allUsers.find((u) => u.id === cookieSession.userId);
    if (matchedUser) {
      setSessionCookie(matchedUser, cookieSession.authMethod);
      setCurrentUser(matchedUser);
    } else {
      clearSessionCookie();
      setCurrentUser(null);
    }
  }, [usersLoaded, dbError, authChecked, authSession, allUsers]);

  useEffect(() => {
    const interval = setInterval(() => {
      const vals = ['0.4s', '0.6s', '0.7s', '0.5s', '0.8s'];
      setLatency(vals[Math.floor(Math.random() * vals.length)]);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Apply theme to entire document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  // Set document title, meta description, canonical, and robots dynamically per route
  useEffect(() => {
    if (currentUser) {
      document.title = currentUser.role === 'superadmin'
        ? "SAI: Smthin' Assistive Intelligence | Global Console"
        : `${currentUser.practiceName} | SAI: Smthin' Assistive Intelligence`;
      const robotsMeta = document.querySelector('meta[name="robots"]');
      if (robotsMeta) robotsMeta.setAttribute('content', 'noindex, nofollow');
      return;
    }

    const routeMeta: Record<'landing' | 'login' | 'why-choose-us' | 'faq' | 'book' | 'contact', { title: string; description: string; path: string; robots: string }> = {
      landing: {
        title: "SAI: Smthin' Assistive Intelligence | Every Missed Call, Booked Live.",
        description: "SAI answers every missed call live, qualifies the caller, and books your calendar — $499/month.",
        path: '/',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      'why-choose-us': {
        title: "Why SAI | 7-Day Free Trial & 3-Meeting Guarantee — SMTHIN'",
        description: "Start free for 7 days with $0 upfront. Your $499/month billing cycle only starts after SAI books at least 3 qualified meetings.",
        path: '/why-choose-us',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      faq: {
        title: "Common Questions | Live Missed Call Recovery FAQ — SAI",
        description: "Everything you need to know about live missed call recovery with SAI, our 7-day free trial, 3-meeting guarantee, and calendar integration.",
        path: '/faq',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      book: {
        title: "Book a Free Meeting | Launch Your 7-Day Free Trial — SAI",
        description: "Schedule a free meeting to launch your 7-day free trial of SAI live missed call recovery.",
        path: '/book',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      contact: {
        title: "Contact SAI | Let's Talk — SMTHIN' Technologies",
        description: "Have a project in mind? Reach out to hi@smthin.com, call +1 (754) 346 2706, or book a conversation.",
        path: '/contact',
        robots: 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1',
      },
      login: {
        title: "Client Portal | SAI: Smthin' Assistive Intelligence",
        description: "Sign in to your SAI Client Portal.",
        path: '/login',
        robots: 'noindex, nofollow',
      },
    };

    const meta = routeMeta[viewMode];
    const url = `https://smthin.app${meta.path}`;
    document.title = meta.title;

    const setMeta = (selector: string, attr: string, value: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute(attr, value);
    };

    setMeta('meta[name="description"]', 'content', meta.description);
    setMeta('meta[name="robots"]', 'content', meta.robots);
    setMeta('link[rel="canonical"]', 'href', url);
    setMeta('meta[property="og:url"]', 'content', url);
    setMeta('meta[property="og:title"]', 'content', meta.title);
    setMeta('meta[property="og:description"]', 'content', meta.description);
    setMeta('meta[property="twitter:url"]', 'content', url);
    setMeta('meta[property="twitter:title"]', 'content', meta.title);
    setMeta('meta[property="twitter:description"]', 'content', meta.description);
  }, [currentUser, viewMode]);

  // assistantId is always the one tied to the logged-in user
  const assistantId = currentUser?.vapiAssistantId ?? '';
  const vapiMetrics = useVapiData(assistantId, avgClientValue);

  const handleLogin = (user: AppUser, authMethod: AuthMethod = 'credentials') => {
    // We re-check the user against the latest allUsers state in case of updates
    const latestUser = allUsers.find(u => u.id === user.id) || user;
    hasSyncedFromDbRef.current = true;
    setSessionCookie(latestUser, authMethod);
    setCurrentUser(latestUser);
    document.querySelector('.app-scroll-container')?.scrollTo({ top: 0 });
  };

  const handleSetAnnouncement = async (msg: string) => {
    setGlobalAnnouncement(msg);
    await db.setAnnouncement(msg);
  };

  const addUser = async (newUser: AppUser) => {
    const userWithDate = {
      ...newUser,
      onboardedAt: new Date().toISOString(),
      lastPaymentAt: null,
      internalNotes: '',
      crmStatus: 'New' as const,
      lastContactedAt: null,
      permissions: { sms: true, analytics: true, afterHours: true }
    };
    setAllUsers(prev => [...prev, userWithDate]);
    await db.upsertUser(userWithDate);
  };

  const updateUser = async (updatedUser: AppUser) => {
    setAllUsers(prev => prev.map(u =>
      u.id === updatedUser.id ? { ...u, ...updatedUser, displayName: updatedUser.practiceName || u.displayName } : u
    ));
    await db.upsertUser(updatedUser);

    if (currentUser && currentUser.id === updatedUser.id) {
      const merged = { ...currentUser, ...updatedUser };
      setCurrentUser(merged);
      const existingCookie = readSessionCookie();
      if (existingCookie) {
        setSessionCookie(merged, existingCookie.authMethod);
      }
    }
  };

  const markPaymentCollected = async (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    const updated = { ...user, lastPaymentAt: new Date().toISOString() };
    setAllUsers(prev => prev.map(u => u.id === userId ? updated : u));
    await db.upsertUser(updated);
  };

  const updateUserNotes = async (userId: string, notes: string) => {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    const updated = { ...user, internalNotes: notes };
    setAllUsers(prev => prev.map(u => u.id === userId ? updated : u));
    await db.upsertUser(updated);
  };

  const updateUserStatus = async (userId: string, status: AppUser['crmStatus']) => {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    const updated = { ...user, crmStatus: status };
    setAllUsers(prev => prev.map(u => u.id === userId ? updated : u));
    await db.upsertUser(updated);
  };

  const toggleUserPermission = async (userId: string, permission: keyof AppUser['permissions']) => {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    const updated = {
      ...user,
      permissions: { ...user.permissions, [permission]: !user.permissions[permission] }
    };
    setAllUsers(prev => prev.map(u => u.id === userId ? updated : u));
    await db.upsertUser(updated);
  };

  const deleteUser = async (userId: string) => {
    if (window.confirm("Are you sure you want to PERMANENTLY delete this account? This cannot be undone.")) {
      setAllUsers(prev => prev.filter(u => u.id !== userId));
      await db.deleteUser(userId);
    }
  };

  const logContactEvent = async (userId: string) => {
    const user = allUsers.find(u => u.id === userId);
    if (!user) return;
    const updated = { ...user, lastContactedAt: new Date().toISOString() };
    setAllUsers(prev => prev.map(u => u.id === userId ? updated : u));
    await db.upsertUser(updated);
  };

  const handleGoogleLogin = async () => {
    const client = supabase;
    if (!client) {
      setOauthError('Google sign-in is unavailable because Supabase is not configured.');
      return;
    }

    setOauthError(null);
    setIsStartingOAuth(true);
    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/login`,
          queryParams: {
            prompt: 'select_account',
          },
        },
      });
      if (error) {
        setOauthError(error.message || 'Unable to start Google sign-in.');
        setIsStartingOAuth(false);
      }
    } catch (err: any) {
      setOauthError(err?.message || 'Unable to start Google sign-in.');
      setIsStartingOAuth(false);
    }
  };

  const handleLogout = () => {
    isSigningOutRef.current = true;
    verifiedOAuthTokenRef.current = null;
    hasSyncedFromDbRef.current = false;
    clearSessionCookie();
    setAuthSession(null);
    setOauthError(null);
    setIsStartingOAuth(false);
    setIsCompletingOAuth(false);
    setCurrentUser(null);
    setAvgClientValue('350');
    navigateView('landing');
    const client = supabase;
    if (client) {
      void (async () => {
        try {
          await client.auth.signOut({ scope: 'local' });
        } catch (err) {
          console.warn('[Auth] Sign out failed:', err);
        } finally {
          isSigningOutRef.current = false;
        }
      })();
    } else {
      isSigningOutRef.current = false;
    }
  };

  // Show error only if DB fails critical connection
  if (dbError) {
    return (
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1.5rem', color: 'var(--accent-teal)', textAlign: 'center', padding: '2rem' }}>
        <Activity size={48} color="var(--accent-amber)" />
        <div>
          <h2 style={{ color: 'var(--accent-amber)', marginBottom: '0.5rem' }}>Cloud Sync Failed</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px' }}>{dbError}</p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
            style={{ marginTop: '1.5rem', background: 'var(--accent-amber)', color: 'white' }}
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // Show landing/login/faq if not authenticated
  if (!currentUser) {
    return (
      <>
        <BackgroundVideo />
        {viewMode !== 'book' && <AsciiButterfliesOverlay />}
        <div className="app-scroll-container">
          {viewMode === 'landing' && (
            <LandingPage
              onLoginClick={() => navigateView('login')}
              onWhyChooseUsClick={() => navigateView('why-choose-us')}
              onFAQClick={() => navigateView('faq')}
              onBookClick={() => navigateView('book')}
              onContactClick={() => navigateView('contact')}
              onGetAccessClick={() => alert("SAI: Smthin' Assistive Intelligence is currently in private beta for selected agencies. Please contact hi@smthin.com to request access.")}
            />
          )}

          {viewMode === 'why-choose-us' && (
            <WhyChooseUsPage
              onBack={() => navigateView('landing')}
              onGetAccessClick={() => alert('Access request system coming soon!')}
            />
          )}

          {viewMode === 'faq' && (
            <FAQPage
              onBack={() => navigateView('landing')}
              onGetAccessClick={() => alert('Access request system coming soon!')}
            />
          )}

          {viewMode === 'book' && (
            <BookMeetingPage onBack={() => navigateView('landing')} />
          )}

          {viewMode === 'contact' && (
            <ContactPage onBack={() => navigateView('landing')} onBookClick={() => navigateView('book')} />
          )}

          {viewMode === 'login' && (
            <LoginPage
              onLogin={handleLogin}
              onBack={() => navigateView('landing')}
              onSupportClick={() => navigateView('contact')}
              onRequestAccessClick={() => navigateView('book')}
              users={allUsers}
              onGoogleLogin={handleGoogleLogin}
              oauthLoading={isStartingOAuth || isCompletingOAuth}
              externalError={oauthError}
              onClearExternalError={() => setOauthError(null)}
            />
          )}
        </div>
        <Suspense fallback={null}>
          <ChatWidget onBookClick={() => navigateView('book')} />
        </Suspense>
        <SiteFrameBezel />
      </>
    );
  }

  // SUPER ADMIN VIEW
  if (currentUser.role === 'superadmin') {
    return (
      <>
        <BackgroundVideo />
        <div className="app-scroll-container">
          <SuperAdminDashboard
            users={allUsers}
            announcement={globalAnnouncement}
            onSetAnnouncement={handleSetAnnouncement}
            onAddUser={addUser}
            onUpdateUser={updateUser}
            onMarkPaid={markPaymentCollected}
            onUpdateNotes={updateUserNotes}
            onStatusChange={updateUserStatus}
            onLogContact={logContactEvent}
            onDeleteUser={deleteUser}
            onTogglePermission={toggleUserPermission}
            onLogout={handleLogout}
            isDarkMode={isDarkMode}
            onToggleTheme={() => setIsDarkMode((d) => !d)}
          />
        </div>
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
        <SiteFrameBezel />
      </>
    );
  }

  // STANDARD PRACTICE VIEW
  return (
    <>
      <BackgroundVideo />
      <div className="app-scroll-container">
        <ClientDashboard
          currentUser={currentUser}
          vapiMetrics={vapiMetrics}
          globalAnnouncement={globalAnnouncement}
          isDarkMode={isDarkMode}
          onToggleTheme={() => setIsDarkMode((d) => !d)}
          latency={latency}
          avgClientValue={avgClientValue}
          setAvgClientValue={setAvgClientValue}
          onLogout={handleLogout}
        />
      </div>
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
      <SiteFrameBezel />
    </>
  );
}

export default App;
