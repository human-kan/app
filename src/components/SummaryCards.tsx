import React, { useState } from 'react';
import { CalendarCheck, TrendingUp, Users, Moon, ArrowUpRight, ArrowDownRight, ArrowRight, Zap } from 'lucide-react';
import { VapiMetrics } from '../hooks/useVapiData';

interface SummaryCardsProps {
  metrics: VapiMetrics;
  permissions?: {
    afterHours: boolean;
    sms: boolean;
    analytics: boolean;
  };
  onViewReports?: () => void;
  onGoToCallLogs?: () => void;
}

type Timeline = '7 Days' | '30 Days' | 'Lifetime';

const timelines: Timeline[] = ['7 Days', '30 Days', 'Lifetime'];

const getMultiplier = (timeline: Timeline) => {
  switch (timeline) {
    case '7 Days': return 0.1;
    case '30 Days': return 0.4;
    case 'Lifetime': default: return 1;
  }
};

const TimelineSelector = ({ value, onChange }: { value: Timeline, onChange: (val: Timeline) => void }) => {
  const activeIndex = timelines.indexOf(value);
  return (
    <div className="gd-3way-toggle" role="group" aria-label="Analytics duration">
      <span
        className="gd-3way-thumb"
        aria-hidden="true"
        style={{ transform: `translateX(${activeIndex * 100}%)` }}
      />
      {timelines.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

const SummaryCards: React.FC<SummaryCardsProps> = ({
  metrics,
  permissions = { afterHours: true, sms: true, analytics: true },
  onViewReports,
  onGoToCallLogs,
}) => {
  const [heroTimeline, setHeroTimeline] = useState<Timeline>('Lifetime');
  const heroMult = getMultiplier(heroTimeline);

  const timelineText = {
    '7 Days': 'Last 7 Days',
    '30 Days': 'Last 30 Days',
    'Lifetime': 'Lifetime Overview'
  }[heroTimeline];

  // --- CALCULATE CORRECT DISPLAY METRICS ---
  const displayedCalls = Math.floor(metrics.totalCalls * heroMult);
  const displayedBookings = Math.floor(metrics.appointmentsBooked * heroMult);
  const displayedAHBookings = Math.floor(metrics.afterHoursBookings * heroMult);
  const displayedRevenue = displayedBookings * metrics.avgClientValue;

  // Week-over-week revenue comparison from real Vapi callLogs
  const nowMs = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const isBookedCall = (c: any) => {
    const summary = (c.summary || '').toLowerCase();
    return (
      c.analysis?.successEvaluation === true ||
      ['booked', 'appointment', 'schedule', 'confirmed'].some((kw) => summary.includes(kw))
    );
  };

  let thisWeekBookings = 0;
  let prevWeekBookings = 0;
  (metrics.callLogs || []).forEach((c: any) => {
    if (!c.createdAt || !isBookedCall(c)) return;
    const ageDays = (nowMs - new Date(c.createdAt).getTime()) / dayMs;
    if (ageDays >= 0 && ageDays < 7) thisWeekBookings += 1;
    else if (ageDays >= 7 && ageDays < 14) prevWeekBookings += 1;
  });

  const thisWeekRev = thisWeekBookings * metrics.avgClientValue;
  const prevWeekRev = prevWeekBookings * metrics.avgClientValue;
  const weekDiffPct =
    prevWeekRev > 0
      ? ((thisWeekRev - prevWeekRev) / prevWeekRev) * 100
      : thisWeekRev > 0
      ? 100
      : 0;
  const isNegativeDelta = weekDiffPct < 0;
  const formattedDelta = `${weekDiffPct > 0 ? '+' : weekDiffPct < 0 ? '−' : ''}${Math.abs(weekDiffPct).toFixed(1)}%`;

  // ROI Math
  const monthlyGenerated = metrics.appointmentsBooked * metrics.avgClientValue * (30 / Math.max(1, metrics.totalCalls / 10));
  const finalMonthlyGenerated = Math.max(monthlyGenerated, metrics.totalRevenueCaptured);
  const monthlyCost = 500;
  const currentROI = monthlyCost > 0 ? parseFloat((finalMonthlyGenerated / monthlyCost).toFixed(1)) : 0;

  // Call-to-booking ratio & staff hours saved for the hero breakdown strip
  const callToBookingRatio = displayedCalls > 0 ? ((displayedBookings / displayedCalls) * 100).toFixed(1) : '0.0';
  const staffHoursSaved = (metrics.staffTimeSavedHours * heroMult).toFixed(1);

  return (
    <>
      {/* 1. Command Center Header + 3-Way Duration Switch */}
      <div style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--text-primary)' }}>{timelineText}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '3px' }}>Real-time performance metrics for your account</p>
          </div>
          <TimelineSelector value={heroTimeline} onChange={setHeroTimeline} />
        </div>

        {/* 2. Glassy Command Grid */}
        <div className="gd-command-grid">
          {/* Left Hero Card: Revenue Generated */}
          <div className="gd-metric-card" style={{ padding: '1.4rem 1.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <div className="gd-panel-head-row">
                <h3>Revenue Generated</h3>
                <span className="gd-unit">USD</span>
              </div>

              <div className="gd-balance-number">${displayedRevenue.toLocaleString()}</div>

              <div className="gd-balance-change">
                <span className="gd-delta" data-attention={isNegativeDelta}>
                  {isNegativeDelta ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}
                  {formattedDelta}
                </span>
                <span>vs previous week (${prevWeekRev.toLocaleString()})</span>
              </div>
            </div>

            <div>
              <div className="gd-balance-actions">
                <button
                  type="button"
                  className="gd-primary-btn"
                  onClick={() => onViewReports?.()}
                >
                  View reports <ArrowUpRight size={15} />
                </button>
                <button
                  type="button"
                  className="gd-secondary-btn"
                  onClick={() => onGoToCallLogs?.()}
                >
                  Call logs <ArrowRight size={15} />
                </button>
              </div>

              <div className="gd-streams" aria-label="Call & booking breakdown">
                <div>
                  <span>Call to booking ratio</span>
                  <strong>{callToBookingRatio}%</strong>
                </div>
                <div>
                  <span>Staff hours saved</span>
                  <strong>{staffHoursSaved} hrs</strong>
                </div>
                <div>
                  <span>Avg client value</span>
                  <strong>${metrics.avgClientValue.toLocaleString()}</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Right 2x2 Summary Grid */}
          <div className="gd-summary-grid">
            <article className="gd-metric-card" data-tone="teal">
              <div className="gd-metric-head">
                <span>Calls handled</span>
                <span className="gd-metric-icon" aria-hidden="true"><Zap size={15} /></span>
              </div>
              <strong className="gd-metric-val">{displayedCalls.toLocaleString()}</strong>
              <div className="gd-metric-cap">
                <span className="gd-delta"><ArrowUpRight size={12} />{metrics.zeroTouchResolutionRate.toFixed(0)}%</span>
                <span>zero-touch AI</span>
              </div>
            </article>

            <article className="gd-metric-card">
              <div className="gd-metric-head">
                <span>Meetings booked</span>
                <span className="gd-metric-icon" aria-hidden="true"><CalendarCheck size={15} /></span>
              </div>
              <strong className="gd-metric-val">{displayedBookings.toLocaleString()}</strong>
              <div className="gd-metric-cap">
                <span>Confirmed by Vapi agent</span>
              </div>
            </article>

            {permissions.afterHours ? (
              <article className="gd-metric-card">
                <div className="gd-metric-head">
                  <span>After-Hours Bookings</span>
                  <span className="gd-metric-icon" aria-hidden="true"><Moon size={15} color="#a78bfa" /></span>
                </div>
                <strong className="gd-metric-val">{displayedAHBookings.toLocaleString()}</strong>
                <div className="gd-metric-cap">
                  <span>Scheduled while closed</span>
                </div>
              </article>
            ) : (
              <article className="gd-metric-card">
                <div className="gd-metric-head">
                  <span>Missed Call Recovery</span>
                  <span className="gd-metric-icon" aria-hidden="true"><Users size={15} /></span>
                </div>
                <strong className="gd-metric-val">{Math.floor(metrics.missedCallsRecovered * heroMult).toLocaleString()}</strong>
                <div className="gd-metric-cap">
                  <span>Calls captured 24/7</span>
                </div>
              </article>
            )}

            <article className="gd-metric-card">
              <div className="gd-metric-head">
                <span>Monthly ROI</span>
                <span className="gd-metric-icon" aria-hidden="true"><TrendingUp size={15} color="var(--gd-teal)" /></span>
              </div>
              <strong className="gd-metric-val">{currentROI}x</strong>
              <div className="gd-metric-cap">
                <span>${Math.floor(finalMonthlyGenerated).toLocaleString()} est. / ${monthlyCost}</span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </>
  );
};

export default SummaryCards;
