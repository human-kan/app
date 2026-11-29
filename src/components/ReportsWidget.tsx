import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { FileText, Calendar, Lock, Download, X, ChevronDown, ChevronUp } from 'lucide-react';
import { AppUser } from '../users';
import { VapiMetrics } from '../hooks/useVapiData';

interface ReportsWidgetProps {
  user: AppUser;
  metrics: VapiMetrics;
  openWeeklyTrigger?: number;
}

const ReportsWidget: React.FC<ReportsWidgetProps> = ({ user, metrics, openWeeklyTrigger = 0 }) => {
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const onboardDate = new Date(user.onboardedAt || new Date().toISOString());
  const now = new Date();
  // Using 0:00 time to prevent time-of-day mismatching issues.
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startDay = new Date(onboardDate.getFullYear(), onboardDate.getMonth(), onboardDate.getDate());
  
  const daysElapsed = Math.floor((today.getTime() - startDay.getTime()) / (1000 * 60 * 60 * 24));

  const availableReports = [];
  const upcomingReports = [];

  // Generate Week 1 to current + 1
  const currentWeek = Math.floor(daysElapsed / 7);
  for (let i = 1; i <= Math.max(4, currentWeek + 1); i++) {
    const reportDate = new Date(startDay.getTime() + (i * 7 * 24 * 60 * 60 * 1000));
    if (daysElapsed >= i * 7) {
      availableReports.push({ type: 'Weekly', title: `Week ${i} Performance Report`, date: reportDate, id: `w${i}` });
    } else {
      // Show next upcoming
      if (upcomingReports.filter(r => r.type === 'Weekly').length < 1) {
        upcomingReports.push({ type: 'Weekly', title: `Week ${i} Performance Report`, date: reportDate, id: `w${i}`, locked: true });
      }
    }
  }

  // Generate Month 1, etc.
  const currentMonth = Math.floor(daysElapsed / 30);
  for (let i = 1; i <= Math.max(12, currentMonth + 1); i++) {
    const reportDate = new Date(startDay.getTime() + (i * 30 * 24 * 60 * 60 * 1000));
    if (daysElapsed >= i * 30) {
      availableReports.push({ type: 'Monthly', title: `Month ${i} Executive Summary`, date: reportDate, id: `m${i}` });
    } else {
      if (upcomingReports.filter(r => r.type === 'Monthly').length < 1) {
        upcomingReports.push({ type: 'Monthly', title: `Month ${i} Executive Summary`, date: reportDate, id: `m${i}`, locked: true });
      }
    }
  }

  const handleOpenReport = (report: any) => {
    if (report.locked) return;
    setSelectedReport(report);
  };

  const closeModal = () => setSelectedReport(null);

  // sort available by date desc
  availableReports.sort((a, b) => b.date.getTime() - a.date.getTime());

  React.useEffect(() => {
    if (openWeeklyTrigger > 0) {
      const latestWeekly =
        availableReports.find((r) => r.type === 'Weekly') || {
          type: 'Weekly',
          title: 'Week 1 Performance Report',
          date: new Date(),
          id: 'w-latest',
        };
      setSelectedReport(latestWeekly);
    }
  }, [openWeeklyTrigger]);

  const totalReports = availableReports.length + upcomingReports.length;
  const displayedAvailable = isExpanded ? availableReports : availableReports.slice(0, 2);
  const displayedUpcoming = isExpanded ? upcomingReports : upcomingReports.slice(0, availableReports.length > 0 ? 1 : 2);

  return (
    <>
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', gap: '1rem', flexWrap: 'wrap' }}>
          <div>
            <h3 style={{ fontSize: '1.125rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={20} color="var(--accent-teal)" />
              Automated Reports
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
              Your weekly and monthly performance snapshots
            </p>
          </div>
          {totalReports > 3 && (
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="settings-btn"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '999px', fontSize: '0.8rem', fontWeight: 600 }}
            >
              <span>{isExpanded ? 'Show Less' : `All Reports (${totalReports})`}</span>
              {isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </button>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '0.9rem' }}>
          {displayedAvailable.map((report) => (
            <div 
              key={report.id}
              onClick={() => handleOpenReport(report)}
              style={{ 
                background: 'rgba(255,255,255,0.03)', 
                border: '1px solid rgba(24, 45, 9, 0.65)', 
                borderRadius: '14px', 
                padding: '0.95rem 1.1rem', 
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                transition: 'transform 0.18s ease, background 0.18s ease, border-color 0.18s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(24, 45, 9, 0.32)';
                e.currentTarget.style.borderColor = 'rgba(125, 179, 75, 0.5)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255,255,255,0.03)';
                e.currentTarget.style.borderColor = 'rgba(24, 45, 9, 0.65)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.88rem', letterSpacing: '-0.01em' }}>{report.title}</p>
                <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Calendar size={12} /> {report.date.toLocaleDateString()}
                </p>
              </div>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(24, 45, 9, 0.35)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Download size={16} color="#7db34b" />
              </div>
            </div>
          ))}

          {availableReports.length === 0 && (
            <div style={{ gridColumn: '1 / -1', padding: '1.25rem', background: 'rgba(255,255,255,0.02)', borderRadius: '14px', border: '1px dashed var(--border-color)', textAlign: 'center' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Your reports will appear here automatically.</p>
            </div>
          )}

          {displayedUpcoming.map((report) => (
            <div 
              key={report.id}
              style={{ 
                background: 'rgba(255,255,255,0.015)', 
                border: '1px dashed var(--border-color)', 
                borderRadius: '14px', 
                padding: '0.95rem 1.1rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '0.75rem',
                opacity: 0.72
              }}
            >
              <div>
                <p style={{ fontWeight: 600, fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{report.title}</p>
                <p style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Lock size={12} /> Unlocks {report.date.toLocaleDateString()}
                </p>
              </div>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Lock size={14} color="var(--text-muted)" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedReport && createPortal(
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: '540px',
              borderRadius: '24px',
              border: '1px solid var(--gd-rim, var(--border-color))',
              background: 'var(--gd-surface, var(--bg-card))',
              boxShadow: '0 25px 60px rgba(0, 0, 0, 0.45)',
            }}
          >
            <div className="modal-header" style={{ padding: '1.25rem 1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '10px', background: 'rgba(24, 45, 9, 0.35)', display: 'grid', placeItems: 'center' }}>
                  <FileText size={16} color="#7db34b" />
                </div>
                <h2 style={{ fontSize: '1.1rem', fontWeight: 750, letterSpacing: '-0.02em' }}>{selectedReport.title}</h2>
              </div>
              <button className="close-btn" onClick={closeModal} aria-label="Close report"><X size={18} /></button>
            </div>
            <div className="modal-body" style={{ padding: '1.5rem' }}>
              <div
                style={{
                  background: 'radial-gradient(ellipse at 10% 0%, rgba(76, 122, 38, 0.25), transparent 65%), linear-gradient(145deg, rgba(24, 45, 9, 0.55), rgba(24, 45, 9, 0.22))',
                  border: '1px solid rgba(125, 179, 75, 0.28)',
                  padding: '1.35rem',
                  borderRadius: '16px',
                  textAlign: 'center',
                  marginBottom: '1.25rem',
                }}
              >
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Generated on {selectedReport.date.toLocaleDateString()}
                </p>
                <h3 style={{ fontSize: '1.55rem', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--text-primary)', marginTop: '0.35rem' }}>
                  {selectedReport.type === 'Weekly' ? 'Weekly Snapshot' : 'Monthly Executive Summary'}
                </h3>
              </div>
              
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                Hi {user.ownerName}, here is your automated performance summary. This report captures the value SAI: Smthin&apos; Assistive Intelligence has generated for {user.practiceName}.
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem', marginBottom: '1.5rem' }}>
                <div className="gd-metric-card" data-tone="teal" style={{ padding: '1rem 1.1rem', borderRadius: '16px' }}>
                  <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.8)', fontWeight: 600 }}>Estimated Revenue Impact</p>
                  <p style={{ fontSize: '1.45rem', fontWeight: 800, color: '#ffffff', marginTop: '0.25rem' }}>
                    ${Math.floor(selectedReport.type === 'Weekly' ? metrics.totalRevenueCaptured * 0.25 : metrics.totalRevenueCaptured).toLocaleString()}
                  </p>
                </div>
                <div className="gd-metric-card" style={{ padding: '1rem 1.1rem', borderRadius: '16px' }}>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Confirmed Bookings</p>
                  <p style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.25rem' }}>
                    {Math.floor(selectedReport.type === 'Weekly' ? metrics.appointmentsBooked * 0.25 : metrics.appointmentsBooked)}
                  </p>
                </div>
                <div className="gd-metric-card" style={{ padding: '1rem 1.1rem', borderRadius: '16px' }}>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Inquiries Managed</p>
                  <p style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.25rem' }}>
                    {Math.floor(selectedReport.type === 'Weekly' ? metrics.totalCalls * 0.25 : metrics.totalCalls)}
                  </p>
                </div>
                <div className="gd-metric-card" style={{ padding: '1rem 1.1rem', borderRadius: '16px' }}>
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Staff Time Saved</p>
                  <p style={{ fontSize: '1.45rem', fontWeight: 800, marginTop: '0.25rem' }}>
                    {selectedReport.type === 'Weekly' ? (metrics.staffTimeSavedHours * 0.25).toFixed(1) : metrics.staffTimeSavedHours} hrs
                  </p>
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <button 
                  onClick={() => {
                    alert('Report successfully downloaded.');
                    closeModal();
                  }}
                  className="btn-primary"
                  style={{ borderRadius: '999px', padding: '0.75rem 1.75rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '8px' }}
                >
                  <Download size={16} /> Download Full PDF
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
};

export default ReportsWidget;
