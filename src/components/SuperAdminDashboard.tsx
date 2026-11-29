import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Users, Plus, Activity, LogOut, MessageSquare, Trash2, TrendingUp, Bell, Pencil, Sun, Moon, LayoutDashboard, ArrowUpRight, ArrowRight, DollarSign, Zap, MoreVertical, CreditCard, Check } from 'lucide-react';
import { AppUser } from '../users';
import { db } from '../db';
import Logo from './Logo';
import './ui/glassy-dashboard.css';

interface SuperAdminDashboardProps {
  users: AppUser[];
  announcement: string;
  onSetAnnouncement: (msg: string) => void;
  onAddUser: (user: AppUser) => void;
  onUpdateUser: (user: AppUser) => void;
  onMarkPaid: (userId: string) => void;
  onUpdateNotes: (userId: string, notes: string) => void;
  onStatusChange: (userId: string, status: AppUser['crmStatus']) => void;
  onLogContact: (userId: string) => void;
  onDeleteUser: (userId: string) => void;
  onTogglePermission: (userId: string, perm: keyof AppUser['permissions']) => void;
  onLogout: () => void;
  isDarkMode?: boolean;
  onToggleTheme?: () => void;
}

const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ 
  users, announcement, onSetAnnouncement, onAddUser, onUpdateUser, onMarkPaid, onUpdateNotes, onStatusChange, onLogContact, onDeleteUser, onTogglePermission, onLogout, isDarkMode = true, onToggleTheme
}) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [noteEditingUserId, setNoteEditingUserId] = useState<string | null>(null);
  const [currentNote, setCurrentNote] = useState('');
  const [metricsMap, setMetricsMap] = useState<Record<string, { totalCalls: number, totalBookings?: number, revenue: number, totalMinutes: number, totalCost?: number, active: boolean, needsAttention: boolean, dailyRevenue: Record<string, number>, calls?: { ts: number; isBooking: boolean; minutes: number }[] }>>({});
  const [adminTimeline, setAdminTimeline] = useState<'7 Days' | '30 Days' | 'Lifetime'>('Lifetime');
  const [orgBilling, setOrgBilling] = useState<{ creditsLeft?: number; totalCredits?: number } | null>(null);
  const [accountSpend, setAccountSpend] = useState<number>(0);
  const [accountCallCount, setAccountCallCount] = useState<number>(0);
  const [accountCallMinutes, setAccountCallMinutes] = useState<number>(0);
  const [avgDailyBurn, setAvgDailyBurn] = useState<number>(0);
  const [customCreditLimit, setCustomCreditLimit] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sai_vapi_credit_limit') || import.meta.env.VITE_VAPI_TOTAL_CREDITS || '';
    }
    return '';
  });
  const [isEditingCredits, setIsEditingCredits] = useState(false);
  const [creditInput, setCreditInput] = useState('');
  const [openMenuState, setOpenMenuState] = useState<{ userId: string; top: number; right: number } | null>(null);
  const [activeGrowthDay, setActiveGrowthDay] = useState<number | null>(null);
  const [dailyCallsMap, setDailyCallsMap] = useState<Record<string, { booked: number; pickedUp: number }>>({});
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);
  const [localAnnouncement, setLocalAnnouncement] = useState(announcement);
  const [latency, setLatency] = useState('0.6s');
  const [activeSection, setActiveSection] = useState<'overview' | 'analytics' | 'nodes'>('overview');

  const adminNavItems: { id: 'overview' | 'analytics' | 'nodes'; label: string; icon: React.ComponentType<any> }[] = [
    { id: 'overview', label: 'Command Center', icon: LayoutDashboard },
    { id: 'analytics', label: 'Growth & Alerts', icon: TrendingUp },
    { id: 'nodes', label: 'Active Nodes', icon: Users },
  ];

  useEffect(() => {
    const container = document.querySelector('.app-scroll-container');
    if (!container) return;

    let rafId = 0;
    const sectionOrder: ('overview' | 'analytics' | 'nodes')[] = ['overview', 'analytics', 'nodes'];

    const updateActiveOnScroll = () => {
      rafId = 0;
      const containerRect = container.getBoundingClientRect();
      const triggerY = containerRect.top + containerRect.height * 0.35;
      let current: 'overview' | 'analytics' | 'nodes' = 'overview';
      for (const id of sectionOrder) {
        const el = document.getElementById(`gd-admin-${id}`);
        if (el && el.getBoundingClientRect().top <= triggerY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const handleScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActiveOnScroll);
    };

    updateActiveOnScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleAdminDockSelect = (id: 'overview' | 'analytics' | 'nodes') => {
    setActiveSection(id);
    if (id === 'overview') {
      document.querySelector('.app-scroll-container')?.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(`gd-admin-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const activeDockIndex = Math.max(0, adminNavItems.findIndex((i) => i.id === activeSection));
  const currentAdminTab = adminNavItems.find((i) => i.id === activeSection) || adminNavItems[0];
  const adminTabDescriptions: Record<'overview' | 'analytics' | 'nodes', string> = {
    overview: 'Global infrastructure, network yield, and active node utilization.',
    analytics: '7-day network revenue trajectory and global announcement broadcast.',
    nodes: 'Manage practice accounts, CRM health, billing status, and permissions.',
  };

  useEffect(() => {
    const interval = setInterval(() => {
      const vals = ['0.4s', '0.6s', '0.7s', '0.5s', '0.8s'];
      setLatency(vals[Math.floor(Math.random() * vals.length)]);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  const handlePushAnnouncement = () => {
    onSetAnnouncement(localAnnouncement);
    alert("Global announcement pushed successfully!");
  };

  // --- 📉 ANALYTICS HELPERS ---
  const getGrowthData = () => {
    const dailyTotals: Record<string, number> = {};
    const last7Days = [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    Object.values(metricsMap).forEach(m => {
      Object.entries(m.dailyRevenue || {}).forEach(([date, rev]) => {
        dailyTotals[date] = (dailyTotals[date] || 0) + rev;
      });
    });

    return last7Days.map(date => dailyTotals[date] || 0);
  };

  // --- 📅 ENGAGEMENT HELPERS ---
  const getContactStatus = (user: AppUser) => {
    if (!user.lastContactedAt) return { label: 'Never Contacted', color: '#f87171', needsAttention: true };
    const lastDate = new Date(user.lastContactedAt);
    const daysSince = Math.floor((new Date().getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysSince > 30) return { label: `${daysSince} days ago`, color: '#f87171', needsAttention: true };
    if (daysSince === 0) return { label: 'Contacted Today', color: '#7db34b', needsAttention: false };
    return { label: `${daysSince} day${daysSince > 1 ? 's' : ''} ago`, color: 'var(--text-muted)', needsAttention: false };
  };

  // --- 🚦 CRM HELPERS ---
  const getStatusBadge = (user: AppUser) => {
    const metrics = metricsMap[user.id];
    let status = user.crmStatus || 'New';
    
    const onboardDate = new Date(user.onboardedAt || new Date());
    const daysOld = Math.floor((new Date().getTime() - onboardDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (status === 'Healthy' && metrics && metrics.totalCalls === 0 && daysOld > 3) {
      status = 'Stagnant';
    }

    const configs = {
      Healthy: { color: '#7db34b', bg: 'rgba(24, 45, 9, 0.35)' },
      Stagnant: { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
      New: { color: '#7db34b', bg: 'rgba(24, 45, 9, 0.28)' },
      Churned: { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)' }
    };
    
    const config = configs[status as keyof typeof configs] || configs.New;

    return (
      <select 
        value={status}
        onChange={(e) => onStatusChange(user.id, e.target.value as any)}
        style={{ 
          fontSize: '0.65rem', 
          fontWeight: 700, 
          color: config.color, 
          background: config.bg, 
          border: 'none', 
          borderRadius: '4px', 
          padding: '2px 6px',
          cursor: 'pointer',
          outline: 'none'
        }}
      >
        <option value="New">NEW</option>
        <option value="Healthy">HEALTHY</option>
        <option value="Stagnant">STAGNANT</option>
        <option value="Churned">CHURNED</option>
      </select>
    );
  };
  
  const [newUser, setNewUser] = useState<Partial<AppUser>>({
    role: 'admin',
    displayName: '',
    practiceName: '',
    email: '',
    ownerName: '',
    phone: '',
    id: '',
    password: '',
    vapiAssistantId: '',
    googleSheetUrl: '',
  });

  // --- ⏲️ BILLING HELPERS ---
  const getBillingStatus = (user: AppUser) => {
    const onboardDate = new Date(user.onboardedAt || new Date());
    const lastPayDate = user.lastPaymentAt ? new Date(user.lastPaymentAt) : null;
    const now = new Date();
    
    const diffTime = Math.abs(now.getTime() - onboardDate.getTime());
    const daysSinceOnboarding = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (daysSinceOnboarding <= 7) {
      const daysLeft = 7 - daysSinceOnboarding;
      return { 
        type: 'trial' as const, 
        label: `${daysLeft} Day${daysLeft !== 1 ? 's' : ''} Left`, 
        sub: '7-DAY FREE TRIAL',
        color: 'var(--accent-teal)'
      };
    }

    const lastActionDate = lastPayDate || onboardDate;
    const diffAction = Math.abs(now.getTime() - lastActionDate.getTime());
    const daysSinceAction = Math.floor(diffAction / (1000 * 60 * 60 * 24));

    if (daysSinceAction >= 30) {
      return { 
        type: 'alert' as const, 
        label: 'Payment Due', 
        sub: `${daysSinceAction} Days Unpaid`,
        color: '#f87171' 
      };
    }

    return { 
      type: 'paid' as const, 
      label: 'Paid / Active', 
      sub: `Next bill in ${30 - daysSinceAction} days`,
      color: 'var(--text-muted)' 
    };
  };

  // --- 🔄 GLOBAL DATA FETCHING ---
  useEffect(() => {
    const fetchGlobalMetrics = async () => {
      setIsGlobalLoading(true);
      const newMap: Record<string, any> = {};
      const VAPI_KEY = import.meta.env.VITE_VAPI_PRIVATE_KEY;

      const admins = users.filter(u => u.role === 'admin' && u.vapiAssistantId);
      
      await Promise.all(admins.map(async (user) => {
        try {
          // 1. Fetch Overrides (Deleted IDs)
          const overrides = await db.getOverrides(user.vapiAssistantId);
          const deletedIds = overrides.filter(o => o.type === 'delete').map(o => o.call_id);

          // 2. Fetch Vapi Data
          const res = await fetch(`https://api.vapi.ai/call?assistantId=${user.vapiAssistantId}&limit=100`, {
            headers: { 'Authorization': `Bearer ${VAPI_KEY}` }
          });

          if (res.ok) {
            const rawCalls = await res.json();
            // Filter out deleted calls immediately
            const calls = (rawCalls || []).filter((c: any) => !deletedIds.includes(c.id));
            
            const bookingKeywords = ['booked', 'appointment', 'schedule', 'confirmed', 'set up', 'reserved', 'coming in', 'see you'];
            
            let totalSeconds = 0;
            let totalCallCost = 0;
            let practiceDailyRev: Record<string, number> = {};
            const callRecords: { ts: number; isBooking: boolean; minutes: number }[] = [];

            const bookings = calls.filter((c: any) => {
              const start = c.startedAt ? new Date(c.startedAt).getTime() : 0;
              const end = c.endedAt ? new Date(c.endedAt).getTime() : 0;
              const callDurationSeconds = (start > 0 && end > start) ? (end - start) / 1000 : 0;
              totalSeconds += callDurationSeconds;
              totalCallCost += Number(c.cost ?? c.costBreakdown?.total ?? 0) || 0;
              
              const summary = (c.summary || '').toLowerCase();
              const transcript = (c.transcript || '').toLowerCase();
              const isBooking = c.analysis?.successEvaluation === true || bookingKeywords.some(kw => summary.includes(kw)) || bookingKeywords.some(kw => transcript.includes(kw));
              
              const rawDate = c.startedAt || c.createdAt;
              const ts = rawDate ? new Date(rawDate).getTime() : 0;
              callRecords.push({
                ts,
                isBooking,
                minutes: callDurationSeconds / 60
              });

              if (rawDate) {
                const dt = new Date(rawDate);
                const date = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
                if (isBooking) {
                  practiceDailyRev[date] = (practiceDailyRev[date] || 0) + 350;
                }
              }
              return isBooking;
            }).length;

            const onboardDate = new Date(user.onboardedAt || new Date());
            const daysOld = Math.floor((new Date().getTime() - onboardDate.getTime()) / (1000 * 60 * 60 * 24));

            newMap[user.id] = {
              totalCalls: calls.length,
              totalBookings: bookings,
              revenue: bookings * 350,
              totalMinutes: Math.round(totalSeconds / 60),
              totalCost: totalCallCost,
              active: calls.length > 0,
              needsAttention: calls.length === 0 && daysOld > 7,
              dailyRevenue: practiceDailyRev,
              calls: callRecords
            };
          }
        } catch (e) {
          console.error(`Failed to fetch for ${user.id}`, e);
        }
      }));

      // Aggregate real 7-day call & booking counts across all practices and real account-wide Vapi spend + burn rate
      const combinedDaily: Record<string, { booked: number; pickedUp: number }> = {};
      let globalSpend = 0;
      let globalCalls = 0;
      let globalSeconds = 0;
      let recent30Spend = 0;
      let earliestRecentTs = Date.now();
      const thirtyDaysAgoMs = Date.now() - 30 * 24 * 60 * 60 * 1000;

      if (VAPI_KEY) {
        try {
          const allCallsRes = await fetch('https://api.vapi.ai/call?limit=1000', {
            headers: { 'Authorization': `Bearer ${VAPI_KEY}` }
          });
          if (allCallsRes.ok) {
            const allCalls = await allCallsRes.json();
            if (Array.isArray(allCalls)) {
              globalCalls = allCalls.length;
              const bookingKeywords = ['booked', 'appointment', 'schedule', 'confirmed', 'set up', 'reserved', 'coming in', 'see you'];
              allCalls.forEach((c: any) => {
                const callCost = Number(c.cost ?? c.costBreakdown?.total ?? 0) || 0;
                globalSpend += callCost;

                const start = c.startedAt ? new Date(c.startedAt).getTime() : 0;
                const end = c.endedAt ? new Date(c.endedAt).getTime() : 0;
                if (start > 0 && end > start) {
                  globalSeconds += (end - start) / 1000;
                }

                const rawDate = c.createdAt || c.startedAt;
                if (!rawDate) return;
                const dt = new Date(rawDate);
                const ts = dt.getTime();
                if (ts >= thirtyDaysAgoMs) {
                  recent30Spend += callCost;
                  if (ts < earliestRecentTs) earliestRecentTs = ts;
                }

                const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
                if (!combinedDaily[key]) combinedDaily[key] = { booked: 0, pickedUp: 0 };
                const summary = (c.summary || '').toLowerCase();
                const transcript = (c.transcript || '').toLowerCase();
                const isBooking = c.analysis?.successEvaluation === true || bookingKeywords.some(kw => summary.includes(kw)) || bookingKeywords.some(kw => transcript.includes(kw));
                if (isBooking) combinedDaily[key].booked += 1;
                else combinedDaily[key].pickedUp += 1;
              });
            }
          }
        } catch (e) {
          console.error('Failed to fetch global Vapi calls:', e);
        }

        try {
          const orgRes = await fetch('https://api.vapi.ai/org', {
            headers: { 'Authorization': `Bearer ${VAPI_KEY}` }
          });
          if (orgRes.ok) {
            const orgData = await orgRes.json();
            const rawCredits = orgData?.credits ?? orgData?.balance ?? orgData?.subscription?.credits ?? orgData?.monthlyBillingLimit ?? orgData?.billingLimit;
            if (typeof rawCredits === 'number') {
              const limit = typeof orgData?.billingLimit === 'number' && orgData.billingLimit > 0
                ? orgData.billingLimit
                : typeof orgData?.monthlyBillingLimit === 'number' && orgData.monthlyBillingLimit > 0
                ? orgData.monthlyBillingLimit
                : rawCredits;
              setOrgBilling({ creditsLeft: rawCredits, totalCredits: Math.max(limit, rawCredits) });
            }
          }
        } catch {
          // /org may be restricted on frontend key; real spend from /call is still shown
        }
      }

      const spanDays = recent30Spend > 0
        ? Math.max(1, Math.min(30, Math.ceil((Date.now() - earliestRecentTs) / (24 * 60 * 60 * 1000))))
        : 1;

      setAccountSpend(globalSpend);
      setAccountCallCount(globalCalls);
      setAccountCallMinutes(globalSeconds / 60);
      setAvgDailyBurn(recent30Spend / spanDays);
      setDailyCallsMap(combinedDaily);
      setMetricsMap(newMap);
      setIsGlobalLoading(false);
    };

    fetchGlobalMetrics();
  }, [users]);

  useEffect(() => {
    if (!openMenuState) return;
    const closeMenu = () => setOpenMenuState(null);
    const container = document.querySelector('.app-scroll-container');
    window.addEventListener('click', closeMenu);
    container?.addEventListener('scroll', closeMenu, { passive: true });
    return () => {
      window.removeEventListener('click', closeMenu);
      container?.removeEventListener('scroll', closeMenu);
    };
  }, [openMenuState]);

  const adminPractices = users.filter(u => u.role === 'admin');
  const getScopedStats = (m?: { totalCalls: number, totalBookings?: number, revenue: number, totalMinutes: number, calls?: { ts: number; isBooking: boolean; minutes: number }[] }) => {
    if (!m) return { totalCalls: 0, totalBookings: 0, revenue: 0, totalMinutes: 0 };
    if (adminTimeline === 'Lifetime' || !m.calls) {
      return {
        totalCalls: m.totalCalls,
        totalBookings: m.totalBookings || 0,
        revenue: m.revenue,
        totalMinutes: m.totalMinutes,
      };
    }
    const days = adminTimeline === '7 Days' ? 7 : 30;
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    const filtered = m.calls.filter(c => c.ts >= cutoff);
    const totalBookings = filtered.filter(c => c.isBooking).length;
    const totalMinutes = Math.round(filtered.reduce((s, c) => s + c.minutes, 0));
    return {
      totalCalls: filtered.length,
      totalBookings,
      revenue: totalBookings * 350,
      totalMinutes,
    };
  };

  const totalMRR = adminPractices.length * 500;
  const scopedMetrics = Object.values(metricsMap).map(getScopedStats);
  const totalRev = scopedMetrics.reduce((sum, m) => sum + m.revenue, 0);
  const totalCalls = scopedMetrics.reduce((sum, m) => sum + m.totalCalls, 0);
  const totalMinutes = scopedMetrics.reduce((sum, m) => sum + m.totalMinutes, 0);
  const totalVapiSpend = accountSpend > 0 ? accountSpend : Object.values(metricsMap).reduce((sum, m) => sum + (m.totalCost || 0), 0);
  const effectiveMinutes = accountCallMinutes > 0 ? accountCallMinutes : totalMinutes;
  const avgCostPerMinute = effectiveMinutes > 0 ? totalVapiSpend / effectiveMinutes : 0;
  const effectiveDailyBurn = avgDailyBurn > 0 ? avgDailyBurn : totalVapiSpend / 30;
  const activeAgents = Object.values(metricsMap).filter(m => m.active).length;
  const sevenDayYield = getGrowthData().reduce((a, b) => a + b, 0);
  const clientRatios = scopedMetrics
    .filter((m) => m.totalCalls > 0)
    .map((m) => (m.totalBookings / m.totalCalls) * 100);
  const avgCallToBookingRatio =
    clientRatios.length > 0
      ? clientRatios.reduce((sum, r) => sum + r, 0) / clientRatios.length
      : 0;

  const paidClientsCount = adminPractices.filter(u => getBillingStatus(u).type === 'paid').length;
  const pendingClientsCount = adminPractices.filter(u => getBillingStatus(u).type === 'alert').length;

  const parsedCustomLimit = parseFloat(customCreditLimit);
  const hasCreditLimit = orgBilling?.totalCredits !== undefined || (!isNaN(parsedCustomLimit) && parsedCustomLimit > 0);
  const totalCredits = orgBilling?.totalCredits ?? (!isNaN(parsedCustomLimit) && parsedCustomLimit > 0 ? parsedCustomLimit : 0);
  const creditsLeft = orgBilling?.creditsLeft !== undefined ? orgBilling.creditsLeft : Math.max(0, totalCredits - totalVapiSpend);
  const creditsLeftPct = totalCredits > 0 ? Math.min(100, Math.max(0, (creditsLeft / totalCredits) * 100)) : 0;
  const estMinutesLeft = hasCreditLimit && avgCostPerMinute > 0 ? Math.floor(creditsLeft / avgCostPerMinute) : null;
  const estDaysLeft = hasCreditLimit && effectiveDailyBurn > 0 ? Math.max(0, Math.round(creditsLeft / effectiveDailyBurn)) : null;

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const growthDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const counts = dailyCallsMap[key] || { booked: 0, pickedUp: 0 };
    return { key, label: dayNames[d.getDay()], complete: counts.booked, review: counts.pickedUp };
  });
  const maxGrowthCalls = Math.max(1, ...growthDays.map((d) => d.complete + d.review));
  const selectedGrowthDay = activeGrowthDay === null ? undefined : growthDays[activeGrowthDay];

  const handleSaveCreditLimit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(creditInput);
    if (!isNaN(val) && val > 0) {
      const str = String(val);
      setCustomCreditLimit(str);
      localStorage.setItem('sai_vapi_credit_limit', str);
    }
    setIsEditingCredits(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUserId) {
      onUpdateUser({ ...newUser } as AppUser);
    } else {
      onAddUser({ ...newUser, displayName: newUser.practiceName || 'New Account' } as AppUser);
    }
    setIsAddModalOpen(false);
    setEditingUserId(null);
    setNewUser({ role: 'admin', displayName: '', practiceName: '', email: '', ownerName: '', phone: '', id: '', password: '', vapiAssistantId: '', googleSheetUrl: '' });
  };

  const openEditModal = (user: AppUser) => {
    setNewUser({ ...user });
    setEditingUserId(user.id);
    setIsAddModalOpen(true);
  };

  const openNoteEditor = (user: AppUser) => {
    setNoteEditingUserId(user.id);
    setCurrentNote(user.internalNotes || '');
  };

  const handleNoteSave = () => {
    if (noteEditingUserId) {
      onUpdateNotes(noteEditingUserId, currentNote);
      setNoteEditingUserId(null);
    }
  };

  return (
    <div className="gd-app" data-theme={isDarkMode ? 'dark' : 'light'}>

      <div className="gd-surround">
        {/* ── FLOATING PILL HEADER ── */}
        <header className="gd-top">
          <div className="gd-brand">
            <Logo size={40} />
            <strong>SAI</strong>
          </div>

          <div className="gd-pulse-pill">
            <span className="gd-orb" aria-hidden="true" />
            <span>{adminPractices.length} NODE(S) ONLINE</span>
            <span style={{ opacity: 0.35 }}>•</span>
            <span>{isGlobalLoading ? 'SYNCING CLOUD...' : `LATENCY: ${latency}`}</span>
          </div>

          <div className="gd-top-actions">
            {onToggleTheme && (
              <button
                type="button"
                className="gd-icon-button"
                onClick={onToggleTheme}
                title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {isDarkMode ? <Sun /> : <Moon />}
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="gd-icon-button"
              title="Exit Console"
              aria-label="Exit Console"
              style={{ color: 'var(--gd-coral)' }}
            >
              <LogOut />
            </button>
          </div>
        </header>

        <div className="gd-stage-wrap">
          <nav className="gd-dock gd-dock-side" aria-label="Admin sections">
            <span
              className="gd-dock-indicator"
              aria-hidden="true"
              style={{ transform: `translateY(${activeDockIndex * 55}px)` }}
            />
            {adminNavItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={activeSection === id ? 'page' : undefined}
                onClick={() => handleAdminDockSelect(id)}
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
                <h1>{currentAdminTab.label}</h1>
                <p>{adminTabDescriptions[activeSection]}</p>
              </div>
              <div className="gd-3way-toggle" role="group" aria-label="Analytics duration">
                <span
                  className="gd-3way-thumb"
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${(['7 Days', '30 Days', 'Lifetime'] as const).indexOf(adminTimeline) * 100}%)`,
                  }}
                />
                {(['7 Days', '30 Days', 'Lifetime'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={adminTimeline === option}
                    onClick={() => setAdminTimeline(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

      {/* ── COMMAND CENTER GRID ── */}
      <div id="gd-admin-overview" className="gd-command-grid" style={{ scrollMarginTop: '24px' }}>
        {/* Left Hero Card: MRR */}
        <div className="gd-metric-card" style={{ padding: '1.4rem 1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div className="gd-panel-head-row">
              <h3>MRR</h3>
              <span className="gd-unit">USD</span>
            </div>

            <div className="gd-balance-number">${totalMRR.toLocaleString()}</div>

            <div className="gd-balance-change">
              <span className="gd-delta">
                <ArrowUpRight size={13} />{adminPractices.length} active
              </span>
              <span>1 active license = $500</span>
            </div>
          </div>

          <div>
            <div className="gd-balance-actions">
              <button
                type="button"
                className="gd-primary-btn"
                onClick={() => { setEditingUserId(null); setIsAddModalOpen(true); }}
              >
                Provision Access <Plus size={15} />
              </button>
              <button
                type="button"
                className="gd-secondary-btn"
                onClick={() => handleAdminDockSelect('nodes')}
              >
                Active Nodes <ArrowRight size={15} />
              </button>
            </div>

            <div className="gd-streams" aria-label="Network summary">
              <div>
                <span>Total calls</span>
                <strong>{totalCalls.toLocaleString()}</strong>
              </div>
              <div>
                <span>Minutes Served</span>
                <strong>{totalMinutes.toLocaleString()}m</strong>
              </div>
              <div>
                <span>Active licenses</span>
                <strong>{adminPractices.length}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Right 2x2 Summary Grid */}
        <div className="gd-summary-grid">
          <article className="gd-metric-card" data-tone="teal">
            <div className="gd-metric-head">
              <span>System Yield</span>
              <span className="gd-metric-icon" aria-hidden="true"><DollarSign size={15} /></span>
            </div>
            <strong className="gd-metric-val">${totalRev.toLocaleString()}</strong>
            <div className="gd-metric-cap">
              <span>Saved across {totalCalls.toLocaleString()} client calls</span>
            </div>
          </article>

          <article className="gd-metric-card">
            <div className="gd-metric-head">
              <span>AI Agent Utilization</span>
              <span className="gd-metric-icon" aria-hidden="true"><Zap size={15} /></span>
            </div>
            <strong className="gd-metric-val">
              {activeAgents} <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--gd-muted)' }}>/ {adminPractices.length}</span>
            </strong>
            <div className="gd-metric-cap">
              <span>Processing live interactions</span>
            </div>
          </article>

          <article className="gd-metric-card">
            <div className="gd-metric-head">
              <span>Pending Payment</span>
              <span className="gd-metric-icon" aria-hidden="true"><CreditCard size={15} color={pendingClientsCount > 0 ? 'var(--gd-coral)' : '#7db34b'} /></span>
            </div>
            <strong className="gd-metric-val">
              {pendingClientsCount} <span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--gd-muted)' }}>/ {adminPractices.length}</span>
            </strong>
            <div className="gd-metric-cap">
              <span>{paidClientsCount} of {adminPractices.length} clients paid</span>
            </div>
          </article>

          <article className="gd-metric-card">
            <div className="gd-metric-head">
              <span>Call to booking ratio</span>
              <span className="gd-metric-icon" aria-hidden="true"><TrendingUp size={15} color="var(--gd-teal)" /></span>
            </div>
            <strong className="gd-metric-val">{avgCallToBookingRatio.toFixed(1)}%</strong>
            <div className="gd-metric-cap">
              <span>Avg across {clientRatios.length} active client{clientRatios.length === 1 ? '' : 's'}</span>
            </div>
          </article>
        </div>
      </div>

      {/* ── GROWTH & ANNOUNCEMENTS SPLIT ── */}
      <div id="gd-admin-analytics" className="gd-analytics-split" style={{ scrollMarginTop: '24px' }}>
        {/* Network Chart (Matches User Revenue Generation Trend UI) */}
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.85rem' }}>
            <div>
              <h3 style={{ fontSize: '1.125rem' }}>Network Growth (7D)</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                Calls picked up &amp; booked across network · last 7 days
              </p>
            </div>
            <div style={{ fontSize: '1.1rem', fontWeight: 850, color: 'var(--gd-teal)' }}>
              +${sevenDayYield.toLocaleString()}
            </div>
          </div>

          <div className="gd-stack-meta">
            <div className="gd-legend">
              <span><i data-tone="ink" aria-hidden="true" />Booked</span>
              <span><i data-tone="teal" aria-hidden="true" />Picked Up</span>
            </div>
            {selectedGrowthDay && (
              <span className="gd-chart-readout">
                {selectedGrowthDay.label} · {selectedGrowthDay.complete + selectedGrowthDay.review} call{selectedGrowthDay.complete + selectedGrowthDay.review === 1 ? '' : 's'}
              </span>
            )}
          </div>

          <div className="gd-stack-plot" onMouseLeave={() => setActiveGrowthDay(null)}>
            {growthDays.map((item, index) => {
              const total = item.complete + item.review;
              return (
                <button
                  type="button"
                  key={item.key}
                  className="gd-stack-column"
                  aria-label={`${item.label}: ${item.complete} Booked, ${item.review} Picked Up`}
                  aria-pressed={activeGrowthDay === index}
                  onFocus={() => setActiveGrowthDay(index)}
                  onBlur={() => setActiveGrowthDay(null)}
                  onMouseEnter={() => setActiveGrowthDay(index)}
                  onClick={() => setActiveGrowthDay(index)}
                >
                  <span className="gd-stack-track" aria-hidden="true">
                    {total > 0 && (
                      <span
                        className="gd-stack-bar"
                        style={{ height: `${(total / maxGrowthCalls) * 100}%` }}
                      >
                        {item.review > 0 && <i data-tone="teal" style={{ flexGrow: item.review }} />}
                        {item.complete > 0 && <i data-tone="ink" style={{ flexGrow: item.complete }} />}
                      </span>
                    )}
                  </span>
                  <span className="gd-stack-label" aria-hidden="true">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side: VAPI Credits Bar + Announcement Center */}
        <div className="gd-analytics-side">
          <div className="gd-metric-card" style={{ padding: '1.35rem 1.5rem' }}>
            <div className="gd-panel-head-row" style={{ marginBottom: '0.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={16} color="var(--gd-teal)" />
                <h3>VAPI Credits</h3>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gd-teal)' }}>
                  {hasCreditLimit ? `${creditsLeftPct.toFixed(1)}% left` : `$${totalVapiSpend.toFixed(2)} spent`}
                </span>
                {orgBilling?.creditsLeft === undefined && (
                  <button
                    type="button"
                    onClick={() => { setCreditInput(customCreditLimit || ''); setIsEditingCredits((v) => !v); }}
                    title="Set Vapi account credit limit"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid var(--gd-line)', color: 'var(--gd-muted)', borderRadius: '6px', padding: '3px 7px', fontSize: '10px', fontWeight: 700, cursor: 'pointer' }}
                  >
                    {isEditingCredits ? 'Cancel' : hasCreditLimit ? 'Edit' : 'Set Limit'}
                  </button>
                )}
              </div>
            </div>

            {isEditingCredits ? (
              <form onSubmit={handleSaveCreditLimit} style={{ display: 'flex', gap: '8px', marginTop: '0.6rem' }}>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  placeholder="Total Vapi credits ($)"
                  value={creditInput}
                  onChange={(e) => setCreditInput(e.target.value)}
                  style={{ flex: 1, padding: '6px 10px', fontSize: '12px', borderRadius: '8px' }}
                />
                <button type="submit" className="gd-primary-btn" style={{ minBlockSize: '32px', padding: '4px 12px', fontSize: '11px' }}>
                  Save
                </button>
              </form>
            ) : (
              <>
                <div
                  className="gd-capacity-track"
                  role="meter"
                  aria-label="Remaining VAPI account credits"
                  aria-valuenow={hasCreditLimit ? creditsLeft : totalVapiSpend}
                  aria-valuemin={0}
                  aria-valuemax={hasCreditLimit ? totalCredits : Math.max(1, totalVapiSpend)}
                >
                  <span className="gd-fill" style={{ width: `${hasCreditLimit ? creditsLeftPct : 100}%` }} />
                </div>
                <div className="gd-capacity-label">
                  <span>
                    {hasCreditLimit ? (
                      <>
                        <strong>${creditsLeft.toFixed(2)}</strong> left
                        {estMinutesLeft !== null && <> • <strong>{estMinutesLeft.toLocaleString()} mins</strong></>}
                        {estDaysLeft !== null && <> • <strong>~{estDaysLeft}d</strong> runway</>}
                      </>
                    ) : (
                      <><strong>${totalVapiSpend.toFixed(2)}</strong> spent ({accountCallCount} calls)</>
                    )}
                  </span>
                  <span>
                    Avg ${avgCostPerMinute.toFixed(3)}/min • ${effectiveDailyBurn.toFixed(2)}/day
                  </span>
                </div>
              </>
            )}
          </div>

          <div className="gd-metric-card" style={{ padding: '1.35rem 1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '0.85rem' }}>
              <Bell size={17} color="var(--accent-amber)" />
              <h3 style={{ fontSize: '15px', fontWeight: 800 }}>Network Announcement Center</h3>
            </div>
            <textarea 
              value={localAnnouncement}
              onChange={(e) => setLocalAnnouncement(e.target.value)}
              placeholder="Broadcast a message to all active dashboards..."
              style={{ width: '100%', background: 'rgba(0,0,0,0.15)', border: '1px solid var(--border-color)', borderRadius: '12px', padding: '0.8rem', color: 'var(--text-primary)', minHeight: '72px', outline: 'none', fontSize: '0.85rem', marginBottom: '0.85rem' }}
            />
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={handlePushAnnouncement} className="gd-primary-btn" style={{ flex: 1, minBlockSize: '38px' }}>Push Alert</button>
              <button onClick={() => { setLocalAnnouncement(''); onSetAnnouncement(''); }} className="gd-secondary-btn" style={{ minBlockSize: '38px' }}>Clear</button>
            </div>
          </div>
        </div>
      </div>

      {/* ── ACCOUNT DIRECTORY ── */}
      <div id="gd-admin-nodes" className="glass-panel" style={{ padding: '0', overflow: 'visible', scrollMarginTop: '24px' }}>
        <div style={{ padding: '1.35rem 1.75rem', borderBottom: '1px solid var(--gd-line)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Active Nodes</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--gd-muted)', marginTop: '2px' }}>Client practices, billing health, and account actions</p>
          </div>
          <span className="gd-unit" style={{ letterSpacing: '0.06em' }}>
            {adminPractices.length} ACCOUNT{adminPractices.length === 1 ? '' : 'S'} SYNCED
          </span>
        </div>
        <div style={{ overflowX: 'auto', overflowY: 'visible' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--gd-line)', color: 'var(--gd-muted)' }}>
                <th style={{ padding: '0.9rem 1.5rem', fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Practice & Principal</th>
                <th style={{ padding: '0.9rem 1.5rem', fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Health</th>
                <th style={{ padding: '0.9rem 1.5rem', fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Billing</th>
                <th style={{ padding: '0.9rem 1.5rem', fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Yield & Usage</th>
                <th style={{ padding: '0.9rem 1.5rem', fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.08em', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {adminPractices.map((user) => {
                const billing = getBillingStatus(user);
                const contact = getContactStatus(user);
                const metrics = getScopedStats(metricsMap[user.id]);
                const perms = user.permissions || { sms: true, analytics: true, afterHours: true };
                const isMenuOpen = openMenuState?.userId === user.id;
                
                return (
                  <tr key={user.id} style={{ borderBottom: '1px solid var(--gd-line)', transition: 'background 0.16s ease' }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.025)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <td style={{ padding: '1.05rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(24, 45, 9, 0.35)', border: '1px solid rgba(125, 179, 75, 0.28)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                           <Users size={16} color="var(--gd-teal)" />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 750, color: 'var(--gd-ink)', fontSize: '0.92rem', whiteSpace: 'nowrap' }}>{user.practiceName}</div>
                          <div style={{ fontSize: '0.73rem', color: 'var(--gd-muted)', marginTop: '2px', whiteSpace: 'nowrap' }}>{user.ownerName} • {user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '1.05rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                        {getStatusBadge(user)}
                        {metrics?.needsAttention && (
                          <div title="Technical Attention Needed" className="animate-pulse" style={{ width: '7px', height: '7px', background: '#ef4444', borderRadius: '50%' }} />
                        )}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: contact.color, fontWeight: 650, marginTop: '5px', letterSpacing: '0.02em', whiteSpace: 'nowrap' }}>
                         {contact.label}
                      </div>
                    </td>
                    <td style={{ padding: '1.05rem 1.5rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <div>
                          <div style={{ fontSize: '0.82rem', fontWeight: 750, color: billing.color, whiteSpace: 'nowrap' }}>{billing.label}</div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--gd-muted)', fontWeight: 600, marginTop: '2px', whiteSpace: 'nowrap' }}>{billing.sub}</div>
                        </div>
                        {billing.type === 'alert' && (
                          <button onClick={() => onMarkPaid(user.id)} style={{ background: 'rgba(24, 45, 9, 0.35)', border: '1px solid rgba(125, 179, 75, 0.35)', color: '#7db34b', padding: '4px 10px', borderRadius: '999px', fontSize: '0.68rem', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                            Mark Paid
                          </button>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '1.05rem 1.5rem' }}>
                      <div style={{ fontWeight: 850, color: 'var(--gd-teal)', fontSize: '0.98rem' }}>${(metrics?.revenue || 0).toLocaleString()}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--gd-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '3px', whiteSpace: 'nowrap' }}>
                        <Activity size={11} /> {metrics?.totalCalls || 0} calls • {metrics?.totalMinutes || 0}m
                      </div>
                    </td>
                    <td style={{ padding: '1.05rem 1.5rem', textAlign: 'right', position: 'relative' }}>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (isMenuOpen) {
                            setOpenMenuState(null);
                          } else {
                            const rect = e.currentTarget.getBoundingClientRect();
                            setOpenMenuState({ userId: user.id, top: rect.top, right: rect.right });
                          }
                        }}
                        aria-label="Account actions and features"
                        style={{
                          width: '34px',
                          height: '34px',
                          display: 'inline-grid',
                          placeItems: 'center',
                          background: isMenuOpen ? 'var(--gd-raised)' : 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--gd-line)',
                          color: 'var(--gd-ink)',
                          borderRadius: '10px',
                          cursor: 'pointer'
                        }}
                      >
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── FLOATING UPWARD 3-DOTS MENU OVERLAY ── */}
      {openMenuState && (() => {
        const activeUser = adminPractices.find((u) => u.id === openMenuState.userId);
        if (!activeUser) return null;
        const activePerms = activeUser.permissions || { sms: true, analytics: true, afterHours: true };
        return (
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              bottom: `${window.innerHeight - openMenuState.top + 8}px`,
              right: `${window.innerWidth - openMenuState.right}px`,
              zIndex: 9995,
              minWidth: '220px',
              padding: '8px',
              borderRadius: '16px',
              background: 'var(--gd-surface)',
              border: '1px solid var(--gd-rim)',
              boxShadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(12px)',
              textAlign: 'left',
              display: 'flex',
              flexDirection: 'column',
              gap: '4px',
            }}
          >
            <div style={{ padding: '4px 8px', fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--gd-muted)' }}>
              Features
            </div>
            {([
              { key: 'sms', label: 'SMS' },
              { key: 'analytics', label: 'Analytics' },
              { key: 'afterHours', label: 'After-Hours' },
            ] as const).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => onTogglePermission(activeUser.id, key)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  padding: '7px 10px',
                  borderRadius: '10px',
                  border: 'none',
                  background: activePerms[key] ? 'rgba(24, 45, 9, 0.35)' : 'transparent',
                  color: activePerms[key] ? 'var(--gd-teal)' : 'var(--gd-muted)',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>{label}</span>
                {activePerms[key] && <Check size={14} />}
              </button>
            ))}

            <div style={{ height: '1px', background: 'var(--gd-line)', margin: '4px 0' }} />

            <button
              type="button"
              onClick={() => { setOpenMenuState(null); openNoteEditor(activeUser); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', borderRadius: '10px', border: 'none', background: 'transparent', color: 'var(--gd-ink)', fontSize: '0.78rem', fontWeight: 650, cursor: 'pointer' }}
            >
              <MessageSquare size={14} color={activeUser.internalNotes ? 'var(--gd-teal)' : 'currentColor'} />
              <span>Internal Notes</span>
            </button>

            <button
              type="button"
              onClick={() => { setOpenMenuState(null); openEditModal(activeUser); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', borderRadius: '10px', border: 'none', background: 'transparent', color: 'var(--gd-ink)', fontSize: '0.78rem', fontWeight: 650, cursor: 'pointer' }}
            >
              <Pencil size={14} />
              <span>Edit Config</span>
            </button>

            <button
              type="button"
              onClick={() => { setOpenMenuState(null); onDeleteUser(activeUser.id); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '7px 10px', borderRadius: '10px', border: 'none', background: 'rgba(248,113,113,0.08)', color: '#f87171', fontSize: '0.78rem', fontWeight: 650, cursor: 'pointer' }}
            >
              <Trash2 size={14} />
              <span>Delete Account</span>
            </button>
          </div>
        );
      })()}

      {/* ── MODALS ── */}
      {noteEditingUserId && createPortal(
        <div onClick={() => setNoteEditingUserId(null)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9995, padding: '1rem' }}>
          <div className="glass-panel animate-fade-up" onClick={(e) => e.stopPropagation()} style={{ width: '450px', maxWidth: '100%', padding: '2.25rem', background: 'var(--gd-surface, var(--bg-card))', border: '1px solid var(--gd-rim, var(--border-color))' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '1.5rem' }}>
              <MessageSquare size={22} color="var(--accent-teal)" />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 900 }}>Internal Operations Log</h3>
            </div>
            <textarea 
              value={currentNote}
              onChange={(e) => setCurrentNote(e.target.value)}
              placeholder="System requirements, support history, or specific account notes..."
              style={{ width: '100%', height: '180px', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'var(--text-primary)', padding: '1rem', marginBottom: '1.5rem', resize: 'none', fontSize: '0.9rem' }}
            />
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button onClick={() => setNoteEditingUserId(null)} style={{ flex: 1, background: 'none', border: '1px solid var(--border-color)', color: 'var(--text-muted)', padding: '12px', borderRadius: '10px', cursor: 'pointer', fontWeight: 600 }}>Cancel</button>
              <button onClick={handleNoteSave} className="btn-primary" style={{ flex: 1, padding: '12px', borderRadius: '10px' }}>Commit Note</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {isAddModalOpen && createPortal(
        <div onClick={() => { setIsAddModalOpen(false); setEditingUserId(null); }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.78)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9995, padding: '1rem' }}>
          <div className="glass-panel animate-fade-up" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxWidth: '650px', padding: '2.75rem', maxHeight: '90vh', overflowY: 'auto', position: 'relative', background: 'var(--gd-surface, var(--bg-card))', border: '1px solid var(--gd-rim, var(--border-color))' }}>
            <button onClick={() => { setIsAddModalOpen(false); setEditingUserId(null); }} style={{ position: 'absolute', top: '2rem', right: '2rem', color: 'var(--text-muted)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>✕</button>
            
            <div style={{ marginBottom: '3rem' }}>
               <h2 style={{ fontSize: '2rem', fontWeight: 950, letterSpacing: '-0.04em' }}>{editingUserId ? 'Edit Configuration' : 'Node Provisioning'}</h2>
               <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '4px' }}>Configure access parameters and infrastructure hooks.</p>
            </div>

            <form onSubmit={handleAddSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>PRACTICE NAME</label>
                <input required className="premium-input" style={{ width: '100%' }} type="text" value={newUser.practiceName} onChange={e => setNewUser({...newUser, practiceName: e.target.value})} placeholder="Skyline Medical Group" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>PRINCIPAL OWNER</label>
                <input required className="premium-input" style={{ width: '100%' }} type="text" value={newUser.ownerName} onChange={e => setNewUser({...newUser, ownerName: e.target.value})} placeholder="Sarah Connor" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>NETWORK ID (ID)</label>
                <input required disabled={!!editingUserId} className="premium-input" style={{ width: '100%', opacity: editingUserId ? 0.5 : 1 }} type="text" value={newUser.id} onChange={e => setNewUser({...newUser, id: e.target.value.toLowerCase()})} placeholder="skyline" />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>INFRASTRUCTURE HOOK (VAPI ASSISTANT ID)</label>
                <input required className="premium-input" style={{ width: '100%' }} type="text" value={newUser.vapiAssistantId} onChange={e => setNewUser({...newUser, vapiAssistantId: e.target.value})} placeholder="Vapi-UUID-xxxx" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>ACCESS EMAIL</label>
                <input required className="premium-input" style={{ width: '100%' }} type="email" value={newUser.email} onChange={e => setNewUser({...newUser, email: e.target.value})} placeholder="sarah@skyline.com" />
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>SECURE PASSWORD</label>
                <input required className="premium-input" style={{ width: '100%' }} type="text" value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} placeholder="••••••••" />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', display: 'block', marginBottom: '8px' }}>OPERATIONAL LOG SHEET (GOOGLE SHEET URL)</label>
                <input className="premium-input" style={{ width: '100%' }} type="url" value={newUser.googleSheetUrl || ''} onChange={e => setNewUser({...newUser, googleSheetUrl: e.target.value})} placeholder="https://docs.google.com/spreadsheets/d/..." />
              </div>
              <div style={{ gridColumn: 'span 2', marginTop: '1rem' }}>
                <button type="submit" style={{ width: '100%', padding: '14px', borderRadius: '12px', fontSize: '1rem', fontWeight: 900 }} className="btn-primary">
                  {editingUserId ? 'Apply Infrastructure Updates' : 'Provision Secure Node'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
          </main>

          <nav className="gd-dock gd-dock-bottom" aria-label="Mobile admin sections">
            {adminNavItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                aria-label={label}
                aria-current={activeSection === id ? 'page' : undefined}
                onClick={() => handleAdminDockSelect(id)}
              >
                <Icon aria-hidden="true" />
              </button>
            ))}
          </nav>
        </div>

        <footer className="gd-footer">
          <span>&copy; 2026 SAI: Smthin&apos; Assistive Intelligence</span>
          <div>
            <a href="https://smthin.com" target="_blank" rel="noopener noreferrer">smthin.com</a>
            <span style={{ opacity: 0.35 }}>•</span>
            <a href="mailto:hi@smthin.com">hi@smthin.com</a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
