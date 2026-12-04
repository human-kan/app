import { useState, useEffect, lazy, Suspense } from 'react';
import './index.css';
import LandingPage from './components/LandingPage';
import WhyChooseUsPage from './components/WhyChooseUsPage';
import FAQPage from './components/FAQPage';
import BookMeetingPage from './components/BookMeetingPage';
import ContactPage from './components/ContactPage';
import LoginPage from './components/LoginPage';
import BackgroundVideo from './components/BackgroundVideo';
import AsciiButterfliesOverlay from './components/AsciiButterfliesOverlay';
import { useVapiData } from './hooks/useVapiData';
import { Activity } from 'lucide-react';
import { AppUser } from './users';
import { db } from './db';

const loadSuperAdminDashboard = () => import('./components/SuperAdminDashboard');
const loadClientDashboard = () => import('./components/ClientDashboard');

const SuperAdminDashboard = lazy(loadSuperAdminDashboard);
const ClientDashboard = lazy(loadClientDashboard);
const ChatWidget = lazy(() => import('./components/ChatWidget'));

function App() {
  const [allUsers, setAllUsers] = useState<AppUser[]>([]);
  const [globalAnnouncement, setGlobalAnnouncement] = useState<string>('');
  const [dbError, setDbError] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [ReadySuperAdminDashboard, setReadySuperAdminDashboard] = useState<React.ComponentType<any> | null>(null);
  const [ReadyClientDashboard, setReadyClientDashboard] = useState<React.ComponentType<any> | null>(null);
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

  const [viewMode, setViewMode] = useState<'landing' | 'login' | 'why-choose-us' | 'faq' | 'book' | 'contact'>(() =>
    getViewFromPath(window.location.pathname)
  );

  const navigateView = (mode: 'landing' | 'login' | 'why-choose-us' | 'faq' | 'book' | 'contact') => {
    setViewMode(mode);
    const targetPath = mode === 'landing' ? '/' : `/${mode}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  };

  useEffect(() => {
    if (viewMode === 'login') {
      loadSuperAdminDashboard().then((m) => setReadySuperAdminDashboard(() => m.default));
      loadClientDashboard().then((m) => setReadyClientDashboard(() => m.default));
    }
  }, [viewMode]);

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

  const handleLogin = async (user: AppUser) => {
    // We re-check the user against the latest allUsers state in case of updates
    const latestUser = allUsers.find(u => u.id === user.id) || user;
    if (latestUser.role === 'superadmin') {
      if (!ReadySuperAdminDashboard) {
        const mod = await loadSuperAdminDashboard();
        setReadySuperAdminDashboard(() => mod.default);
      }
    } else if (!ReadyClientDashboard) {
      const mod = await loadClientDashboard();
      setReadyClientDashboard(() => mod.default);
    }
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
      setCurrentUser(prev => prev ? { ...prev, ...updatedUser } : null);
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

  const handleLogout = () => {
    setCurrentUser(null);
    setAvgClientValue('350');
    navigateView('landing');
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
          <Suspense fallback={null}>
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
                users={allUsers}
              />
            )}
          </Suspense>
        </div>
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
        <div className="site-frame-overlay" aria-hidden="true" />
      </>
    );
  }

  // SUPER ADMIN VIEW
  if (currentUser.role === 'superadmin') {
    const ActiveSuperAdmin = ReadySuperAdminDashboard || SuperAdminDashboard;
    return (
      <>
        <BackgroundVideo />
        <div className="app-scroll-container">
          <Suspense fallback={null}>
            <ActiveSuperAdmin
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
          </Suspense>
        </div>
        <Suspense fallback={null}>
          <ChatWidget />
        </Suspense>
        <div className="site-frame-overlay" aria-hidden="true" />
      </>
    );
  }

  // STANDARD PRACTICE VIEW
  const ActiveClientDashboard = ReadyClientDashboard || ClientDashboard;
  return (
    <>
      <BackgroundVideo />
      <div className="app-scroll-container">
        <Suspense fallback={null}>
          <ActiveClientDashboard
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
        </Suspense>
      </div>
      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
      <div className="site-frame-overlay" aria-hidden="true" />
    </>
  );
}

export default App;
