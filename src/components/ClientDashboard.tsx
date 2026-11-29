import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  FileText,
  PhoneCall,
  Sun,
  Moon,
  Bell,
  Settings,
  LogOut,
  Activity,
} from 'lucide-react';
import { AppUser } from '../users';
import { VapiMetrics } from '../hooks/useVapiData';
import Logo from './Logo';
import SummaryCards from './SummaryCards';
import Charts from './Charts';
import ReportsWidget from './ReportsWidget';
import CallLogs from './CallLogs';
import SettingsModal from './SettingsModal';
import './ui/glassy-dashboard.css';

interface ClientDashboardProps {
  currentUser: AppUser;
  vapiMetrics: VapiMetrics;
  globalAnnouncement: string;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  latency: string;
  avgClientValue: string;
  setAvgClientValue: (val: string) => void;
  onLogout: () => void;
}

type DashboardTab = 'overview' | 'analytics' | 'reports' | 'calls';

const ClientDashboard: React.FC<ClientDashboardProps> = ({
  currentUser,
  vapiMetrics,
  globalAnnouncement,
  isDarkMode,
  onToggleTheme,
  latency,
  avgClientValue,
  setAvgClientValue,
  onLogout,
}) => {
  const [activeSection, setActiveSection] = useState<DashboardTab>('overview');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showNoticeBanner, setShowNoticeBanner] = useState(true);
  const [openWeeklyTrigger, setOpenWeeklyTrigger] = useState(0);

  const perms = currentUser.permissions || { sms: true, analytics: true, afterHours: true };
  const { loading, error } = vapiMetrics;

  const navItems: { id: DashboardTab; label: string; icon: React.ComponentType<any>; show: boolean }[] = [
    { id: 'overview', label: 'Command Center', icon: LayoutDashboard, show: true },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp, show: !!perms.analytics },
    { id: 'reports', label: 'Reports', icon: FileText, show: true },
    { id: 'calls', label: 'Call Logs', icon: PhoneCall, show: true },
  ];

  const visibleTabs = navItems.filter((item) => item.show);

  useEffect(() => {
    const container = document.querySelector('.app-scroll-container');
    if (!container) return;

    let rafId = 0;
    const sectionOrder = (['overview', 'analytics', 'reports', 'calls'] as DashboardTab[]).filter((id) =>
      visibleTabs.some((t) => t.id === id)
    );

    const updateActiveOnScroll = () => {
      rafId = 0;
      const containerRect = container.getBoundingClientRect();
      const triggerY = containerRect.top + containerRect.height * 0.35;

      let current: DashboardTab = sectionOrder[0] || 'overview';
      for (const id of sectionOrder) {
        const el = document.getElementById(`gd-section-${id}`);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const handleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateActiveOnScroll);
      }
    };

    updateActiveOnScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [perms.analytics]);

  const handleDockSelect = (id: DashboardTab) => {
    setActiveSection(id);
    if (id === 'overview') {
      document.querySelector('.app-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(`gd-section-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeDockIndex = Math.max(
    0,
    visibleTabs.findIndex((t) => t.id === activeSection)
  );
  const currentTabMeta = visibleTabs.find((t) => t.id === activeSection) || visibleTabs[0];

  const tabDescriptions: Record<DashboardTab, string> = {
    overview: 'Real-time call performance, bookings, and captured revenue.',
    analytics: 'Revenue generation trend, appointment capacity, and log links.',
    reports: 'Automated weekly and monthly executive performance snapshots.',
    calls: 'Verify AI performance, recordings, and client sentiment.',
  };

  return (
    <div className="gd-app" data-theme={isDarkMode ? 'dark' : 'light'}>

      <div className="gd-surround">
        {/* Top Floating Pill Bar */}
        <header className="gd-top">
          <div className="gd-brand">
            <Logo size={40} />
            <strong>SAI</strong>
          </div>

          <div className="gd-pulse-pill">
            <span className="gd-orb" aria-hidden="true" />
            <span>STABILITY: 99.9%</span>
            <span style={{ opacity: 0.35 }}>•</span>
            <span>AI LATENCY: {latency}</span>
          </div>

          <div className="gd-top-actions">
            <span className="gd-user-tag">{currentUser.displayName}</span>

            <button
              type="button"
              className="gd-icon-button"
              onClick={onToggleTheme}
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun /> : <Moon />}
            </button>

            {globalAnnouncement && (
              <button
                type="button"
                className="gd-icon-button gd-notices"
                onClick={() => setShowNoticeBanner((s) => !s)}
                title="Toggle Network Announcement"
                aria-label="Toggle Network Announcement"
              >
                <Bell />
                {!showNoticeBanner && <i aria-hidden="true" />}
              </button>
            )}

            <button
              type="button"
              className="gd-icon-button"
              onClick={() => setIsSettingsOpen(true)}
              title="Account Settings"
              aria-label="Account Settings"
            >
              <Settings />
            </button>

            <button
              type="button"
              className="gd-icon-button"
              onClick={onLogout}
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut />
            </button>
          </div>
        </header>

        {/* Main Glass Stage + Floating Docks */}
        <div className="gd-stage-wrap">
          <nav className="gd-dock gd-dock-side" aria-label="Dashboard views">
            <span
              className="gd-dock-indicator"
              aria-hidden="true"
              style={{ transform: `translateY(${activeDockIndex * 55}px)` }}
            />
            {visibleTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={activeSection === id ? 'page' : undefined}
                onClick={() => handleDockSelect(id)}
              >
                <Icon aria-hidden="true" />
                <span className="gd-dock-tip" aria-hidden="true">
                  {label}
                </span>
              </button>
            ))}
          </nav>

          <main className="gd-stage">
            <div className="gd-view-head">
              <div>
                <h1>{currentTabMeta.label}</h1>
                <p>{tabDescriptions[activeSection]}</p>
              </div>
              {loading && (
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gd-teal)' }}>
                  Syncing with Vapi...
                </span>
              )}
            </div>

            {error && (
              <p style={{ color: 'var(--gd-coral)', fontSize: '13px', fontWeight: 600, marginBottom: '16px' }}>
                {error}
              </p>
            )}

            {globalAnnouncement && showNoticeBanner && (
              <div className="gd-announcement-pill">
                <Activity size={16} color="var(--gd-teal)" />
                <span>{globalAnnouncement}</span>
              </div>
            )}

            <div id="gd-section-overview" style={{ scrollMarginTop: '24px' }}>
              <SummaryCards
                metrics={vapiMetrics}
                permissions={currentUser.permissions}
                onViewReports={() => setOpenWeeklyTrigger((c) => c + 1)}
                onGoToCallLogs={() => handleDockSelect('calls')}
              />
            </div>
            {perms.analytics && (
              <div id="gd-section-analytics" style={{ scrollMarginTop: '24px' }}>
                <Charts metrics={vapiMetrics} googleSheetUrl={currentUser.googleSheetUrl} />
              </div>
            )}
            <div id="gd-section-reports" style={{ scrollMarginTop: '24px' }}>
              <ReportsWidget user={currentUser} metrics={vapiMetrics} openWeeklyTrigger={openWeeklyTrigger} />
            </div>
            <div id="gd-section-calls" style={{ scrollMarginTop: '24px' }}>
              <CallLogs metrics={vapiMetrics} />
            </div>
          </main>

          <nav className="gd-dock gd-dock-bottom" aria-label="Mobile dashboard views">
            {visibleTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={activeSection === id ? 'page' : undefined}
                onClick={() => handleDockSelect(id)}
              >
                <Icon aria-hidden="true" />
              </button>
            ))}
          </nav>
        </div>

        <footer className="gd-footer">
          <span>&copy; 2026 SAI: Smthin&apos; Assistive Intelligence</span>
          <div>
            <a href="https://smthin.com" target="_blank" rel="noopener noreferrer">
              smthin.com
            </a>
            <span style={{ opacity: 0.35 }}>•</span>
            <a href="mailto:hi@smthin.com">hi@smthin.com</a>
          </div>
        </footer>
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        assistantId={currentUser.vapiAssistantId}
        setAssistantId={() => {}}
        avgClientValue={avgClientValue}
        setAvgClientValue={setAvgClientValue}
        isAssistantLocked={true}
      />
    </div>
  );
};

export default ClientDashboard;
