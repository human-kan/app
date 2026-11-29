import React, { useState } from 'react';
import { Clock3, Table, ArrowUpRight } from 'lucide-react';
import { VapiMetrics } from '../hooks/useVapiData';

interface ChartsProps {
  metrics: VapiMetrics;
  googleSheetUrl?: string;
}

const Charts: React.FC<ChartsProps> = ({ metrics, googleSheetUrl }) => {
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Build real last-7-days buckets (1 Vapi call = 1 count, no placeholder values)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    return { key, label: dayNames[d.getDay()], complete: 0, review: 0 };
  });

  const bucketByKey = Object.fromEntries(last7Days.map((b) => [b.key, b]));

  (metrics.callLogs || []).forEach((call: any) => {
    if (!call.createdAt) return;
    const dt = new Date(call.createdAt);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const bucket = bucketByKey[key];
    if (!bucket) return;
    const summary = (call.summary || '').toLowerCase();
    const isBooked =
      call.analysis?.successEvaluation === true ||
      ['booked', 'appointment', 'schedule', 'confirmed'].some((kw) => summary.includes(kw));
    if (isBooked) bucket.complete += 1;
    else bucket.review += 1;
  });

  const activityItems = last7Days;
  const maxActivity = Math.max(1, ...activityItems.map((i) => i.complete + i.review));
  const selectedDay = activeDay === null ? undefined : activityItems[activeDay];

  // Appointment capacity: working hours booked into appointments (0.5 hr per booked appointment out of 160 monthly working hours)
  const monthlyWorkingHours = 160;
  const bookedWorkingHours = parseFloat((metrics.appointmentsBooked * 0.5).toFixed(1));
  const capacityPct = Math.min(100, (bookedWorkingHours / monthlyWorkingHours) * 100);

  return (
    <div className="gd-analytics-split">
      {/* Left: Revenue Generation Trend */}
      <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column' }}>
        <div style={{ marginBottom: '0.85rem' }}>
          <h3 style={{ fontSize: '1.125rem' }}>Revenue Generation Trend</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
            Calls picked up &amp; booked · last 7 days
          </p>
        </div>

        <div className="gd-stack-meta">
          <div className="gd-legend">
            <span><i data-tone="ink" aria-hidden="true" />Booked</span>
            <span><i data-tone="teal" aria-hidden="true" />Picked Up</span>
          </div>
          {selectedDay && (
            <span className="gd-chart-readout">
              {selectedDay.label} · {selectedDay.complete + selectedDay.review} call{selectedDay.complete + selectedDay.review === 1 ? '' : 's'}
            </span>
          )}
        </div>

        <div className="gd-stack-plot" onMouseLeave={() => setActiveDay(null)}>
          {activityItems.map((item, index) => {
            const total = item.complete + item.review;
            return (
              <button
                type="button"
                key={item.key}
                className="gd-stack-column"
                aria-label={`${item.label}: ${item.complete} Booked, ${item.review} Picked Up`}
                aria-pressed={activeDay === index}
                onFocus={() => setActiveDay(index)}
                onBlur={() => setActiveDay(null)}
                onMouseEnter={() => setActiveDay(index)}
                onClick={() => setActiveDay(index)}
              >
                <span className="gd-stack-track" aria-hidden="true">
                  {total > 0 && (
                    <span
                      className="gd-stack-bar"
                      style={{ height: `${(total / maxActivity) * 100}%` }}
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

      {/* Right: Appointment Capacity + View Logs */}
      <div className="gd-analytics-side">
        {/* Appointment Capacity */}
        <div className="gd-metric-card" style={{ padding: '1.35rem 1.5rem' }}>
          <div className="gd-panel-head-row" style={{ marginBottom: '0.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock3 size={16} color="var(--gd-teal)" />
              <h3>Appointment capacity</h3>
            </div>
            <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gd-teal)' }}>
              {capacityPct.toFixed(1)}% utilized
            </span>
          </div>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            Working hours booked into appointments
          </p>
          <div
            className="gd-capacity-track"
            role="meter"
            aria-label="Working hours booked into appointments"
            aria-valuenow={bookedWorkingHours}
            aria-valuemin={0}
            aria-valuemax={monthlyWorkingHours}
          >
            <span className="gd-fill" style={{ width: `${capacityPct}%` }} />
          </div>
          <div className="gd-capacity-label">
            <span><strong>{bookedWorkingHours} hrs</strong> booked</span>
            <span>{monthlyWorkingHours} working hours / month</span>
          </div>
        </div>

        {/* View Logs */}
        <div className="gd-metric-card" style={{ padding: '1.35rem 1.5rem', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div style={{ marginBottom: '0.9rem' }}>
            <h3 style={{ fontSize: '15px', fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--gd-ink)' }}>
              View logs
            </h3>
            <p style={{ fontSize: '11.5px', color: 'var(--gd-muted)', marginTop: '3px' }}>
              External spreadsheet &amp; synchronized call records
            </p>
          </div>

          <div className="gd-approval-content">
            <span className="gd-list-icon" aria-hidden="true">
              <Table size={18} />
            </span>
            <div>
              <strong>Operational Log Sheet</strong>
              <small>
                {googleSheetUrl
                  ? `${metrics.appointmentsBooked} booked records synced to Google Sheets`
                  : 'No external Google Sheet linked yet'}
              </small>
            </div>
            {googleSheetUrl ? (
              <a
                href={googleSheetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="gd-icon-button"
                aria-label="Open Google Sheet Log"
                title="Open Google Sheet"
              >
                <ArrowUpRight aria-hidden="true" />
              </a>
            ) : (
              <span
                className="gd-icon-button"
                style={{ opacity: 0.4, cursor: 'default' }}
                title="No Google Sheet configured"
                aria-disabled="true"
              >
                <ArrowUpRight aria-hidden="true" />
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Charts;
