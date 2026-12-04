import React, { useState } from 'react';
import { PhoneOutgoing, PhoneIncoming, CheckCircle, Heart, CircleDollarSign, ChevronDown, MoreHorizontal } from 'lucide-react';
import { VapiMetrics } from '../hooks/useVapiData';
import TranscriptModal from './TranscriptModal';

interface CallLogsProps {
  metrics: VapiMetrics;
}

const CallLogs: React.FC<CallLogsProps> = ({ metrics }) => {
  const { callLogs, loading, error, onUpdateSentiment, onDeleteCall } = metrics;
  const [selectedCall, setSelectedCall] = useState<any>(null);

  const handleOpenModal = (call: any) => setSelectedCall(call);
  const handleCloseModal = () => setSelectedCall(null);

  // --- 🧠 SENTIMENT ENGINE ---
  const getSentimentConfig = (label: string) => {
    switch (label) {
      case 'High Value':
        return {
          icon: <CircleDollarSign size={13} />,
          color: 'var(--gd-ochre, #f1be58)',
          bg: 'rgba(241, 190, 88, 0.12)',
          border: 'rgba(241, 190, 88, 0.32)',
        };
      case 'Scheduled':
        return {
          icon: <CheckCircle size={13} />,
          color: '#7db34b',
          bg: 'rgba(24, 45, 9, 0.35)',
          border: 'rgba(125, 179, 75, 0.28)',
        };
      case 'Satisfied':
      default:
        return {
          icon: <Heart size={13} />,
          color: 'var(--accent-light)',
          bg: 'rgba(103, 232, 249, 0.1)',
          border: 'rgba(103, 232, 249, 0.24)',
        };
    }
  };

  const calculateAutoSentiment = (call: any) => {
    const summary = (call.summary || '').toLowerCase();
    const transcript = (call.transcript || '').toLowerCase();
    const highValueKeywords = ['policy', 'retainer', 'litigation', 'settlement', 'premium', 'coverage', 'contract', 'billing', 'payment', 'consultation', 'onboarding'];
    
    const isBooking = call.analysis?.successEvaluation === true || 
                       ['booked', 'appointment', 'schedule'].some(kw => summary.includes(kw));

    const isHighValue = highValueKeywords.some(kw => summary.includes(kw)) || 
                        highValueKeywords.some(kw => transcript.includes(kw));

    if (isHighValue) return 'High Value';
    if (isBooking) return 'Scheduled';
    return 'Satisfied';
  };

  return (
    <div className="glass-panel sai-audit-panel" style={{ padding: '1.5rem', marginBottom: '2rem', position: 'relative' }}>
      <div className="sai-audit-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h3 style={{ fontSize: '1.125rem' }}>Client Interaction Audit</h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Verify AI performance and client sentiment | Secured & analyzed by SAI: Smthin' Assistive Intelligence</p>
        </div>
        <div className="sai-audit-badge" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', padding: '0.5rem 1rem', background: 'rgba(24, 45, 9, 0.35)', border: '1px solid rgba(125, 179, 75, 0.25)', borderRadius: '20px', color: '#7db34b' }}>
          <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#182D09', border: '1px solid #7db34b', animation: 'pulse 2s infinite' }}></div>
          Biometric Voice Sync: Active
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="sai-audit-table" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              <th style={{ padding: '1rem', fontWeight: 500, fontSize: '0.875rem' }}>Date & Time</th>
              <th style={{ padding: '1rem', fontWeight: 500, fontSize: '0.875rem' }}>Direction</th>
              <th style={{ padding: '1rem', fontWeight: 500, fontSize: '0.875rem' }}>Contact Info</th>
              <th style={{ padding: '1rem', fontWeight: 500, fontSize: '0.875rem' }}>Duration</th>
              <th style={{ padding: '1rem', fontWeight: 500, fontSize: '0.875rem' }}>Audit / Sentiment</th>
              <th style={{ padding: '1rem', fontWeight: 500, fontSize: '0.875rem', textAlign: 'right' }}>Analysis</th>
            </tr>
          </thead>
          <tbody>
            {!callLogs || callLogs.length === 0 ? (
               <tr>
                 <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                   {loading ? 'Fetching call logs...' : error ? error : 'No call logs found for this system.'}
                 </td>
               </tr>
            ) : (
              callLogs.map((call, index) => {
                const currentLabel = call.manualSentiment || calculateAutoSentiment(call);
                const config = getSentimentConfig(currentLabel);
                
                return (
                  <tr key={call.id || index} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)', transition: 'background-color 0.2s', ...({ ':hover': { backgroundColor: 'var(--bg-hover)' } } as any) }}>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                      {new Date(call.createdAt || Date.now()).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)' }}>
                      {call.type === 'inboundPhoneCall' ? <PhoneIncoming size={16} color="var(--accent-light)" /> : <PhoneOutgoing size={16} color="var(--accent-teal)" />}
                      {call.type === 'inboundPhoneCall' ? 'Inbound' : 'Outbound'}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--text-primary)', fontWeight: 600 }}>
                      {call.customer?.number || 'Private Caller'}
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', color: 'var(--text-primary)' }}>
                      {((call.endedAt ? new Date(call.endedAt).getTime() - new Date(call.createdAt).getTime() : 120000) / 60000).toFixed(1)}m
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem' }}>
                      <div
                        style={{
                          position: 'relative',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          color: config.color,
                          background: config.bg,
                          border: `1px solid ${config.border}`,
                          padding: '5px 11px',
                          borderRadius: '999px',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          lineHeight: 1.2,
                          whiteSpace: 'nowrap',
                          transition: 'all 0.2s',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }} aria-hidden="true">
                          {config.icon}
                        </span>
                        <span>{currentLabel}</span>
                        <ChevronDown size={11} style={{ opacity: 0.65, flexShrink: 0 }} aria-hidden="true" />
                        <select
                          aria-label={`Audit sentiment: ${currentLabel}`}
                          value={currentLabel}
                          onChange={(e) => onUpdateSentiment?.(call.id, e.target.value)}
                          style={{
                            position: 'absolute',
                            inset: 0,
                            width: '100%',
                            height: '100%',
                            opacity: 0,
                            padding: 0,
                            margin: 0,
                            border: 'none',
                            background: 'var(--bg-secondary)',
                            color: 'var(--text-primary)',
                            cursor: 'pointer',
                          }}
                        >
                          <option value="Satisfied">Satisfied</option>
                          <option value="Scheduled">Scheduled</option>
                          <option value="High Value">High Value</option>
                        </select>
                      </div>
                    </td>
                    <td style={{ padding: '1rem', fontSize: '0.875rem', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenModal(call)}
                        style={{
                          background: 'rgba(255, 255, 255, 0.04)',
                          border: '1px solid var(--gd-rim, var(--border-color))',
                          color: 'var(--gd-ink, var(--text-primary))',
                          padding: '6px 14px',
                          borderRadius: '999px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px',
                          fontSize: '0.78rem',
                          fontWeight: 700
                        }}
                      >
                        <MoreHorizontal size={14} /> More
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {selectedCall && (
        <TranscriptModal
          isOpen={!!selectedCall}
          onClose={handleCloseModal}
          call={selectedCall}
          onDeleteCall={(callId: string) => {
            onDeleteCall?.(callId);
            handleCloseModal();
          }}
        />
      )}

      <style>{`
        @keyframes pulse {
          0% { box-shadow: 0 0 0 0 rgba(13, 148, 136, 0.4); }
          70% { box-shadow: 0 0 0 6px rgba(13, 148, 136, 0); }
          100% { box-shadow: 0 0 0 0 rgba(13, 148, 136, 0); }
        }
      `}</style>
    </div>
  );
};

export default CallLogs;
