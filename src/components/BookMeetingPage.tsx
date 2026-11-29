import React, { useState, useEffect } from 'react';
import { ChevronLeft, Lock } from 'lucide-react';
import Logo from './Logo';
import PremiumFooter from './PremiumFooter';

interface BookMeetingPageProps {
  onBack: () => void;
}

const CALENDLY_URL =
  'https://calendly.com/smthin-tech/new-meeting?embed_type=Inline&hide_gdpr_banner=1';

const BookMeetingPage: React.FC<BookMeetingPageProps> = ({ onBack }) => {
  const [iframeHeight, setIframeHeight] = useState(980);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.origin !== 'https://calendly.com') return;
      if (e.data?.event === 'calendly.page_height' && e.data?.payload?.height) {
        const parsed = parseInt(String(e.data.payload.height), 10);
        if (!Number.isNaN(parsed) && parsed > 400) {
          setIframeHeight(Math.max(820, parsed + 48));
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        color: 'white',
        overflowX: 'hidden',
        fontFamily: '"DM Sans", sans-serif',
        position: 'relative',
      }}
    >
      <div role="main" style={{ position: 'relative', zIndex: 10 }}>
        {/* --- NAVIGATION --- */}
        <div
          className="sai-nav-wrap"
          style={{
            position: 'fixed',
            top: '34px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '88%',
            maxWidth: '1160px',
            zIndex: 1000,
          }}
        >
          <nav
            className="sai-nav"
            style={{
              padding: '0.95rem 2.25rem',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background:
                'linear-gradient(165deg, rgb(255 237 213 / 11%), transparent 32% 73%, rgb(255 237 213 / 11%)), rgb(35 27 26 / 64%)',
              backdropFilter: 'blur(1.8px) saturate(135%)',
              WebkitBackdropFilter: 'blur(1.8px) saturate(135%)',
              borderRadius: '22px',
              border: '1px solid rgb(255 236 212 / 24%)',
              boxShadow:
                'inset 1px 1px 1px rgb(255 242 225 / 38%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 20px 40px rgb(10 4 3 / 26%)',
            }}
          >
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }}
              onClick={onBack}
            >
              <Logo size={36} />
              <span style={{ fontWeight: 950, fontSize: '1.35rem', letterSpacing: '-0.04em' }}>SAI</span>
            </div>
            <button
              type="button"
              onClick={onBack}
              style={{
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                color: 'white',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontWeight: 700,
                fontSize: '0.85rem',
                padding: '10px 20px',
                borderRadius: '14px',
              }}
            >
              <ChevronLeft size={18} /> Home
            </button>
          </nav>
        </div>

        {/* --- HEADER --- */}
        <section className="sai-hero-section" style={{ padding: '8rem 2rem 1.25rem', textAlign: 'left', maxWidth: '960px', margin: '0 auto' }}>
          <h1
            style={{
              fontSize: 'clamp(1.85rem, 4vw, 2.65rem)',
              fontWeight: 900,
              letterSpacing: '-0.045em',
              lineHeight: 1.05,
              marginBottom: '0.4rem',
              color: '#ffffff',
            }}
          >
            Book a free Meeting
          </h1>
          <p style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.62)', margin: 0, lineHeight: 1.55 }}>
            Pick a time that works for you to launch your 7-day free trial.
          </p>
        </section>

        {/* --- macOS WINDOW CALENDLY EMBED --- */}
        <section style={{ padding: '0 2rem 4.75rem', maxWidth: '960px', margin: '0 auto' }}>
          <div
            style={{
              width: '100%',
              background:
                'linear-gradient(148deg, rgb(255 237 213 / 11%), transparent 22% 78%, rgb(255 237 213 / 5%)), rgb(28 23 22 / 68%)',
              borderRadius: '24px',
              border: '1px solid rgb(255 236 212 / 22%)',
              backdropFilter: 'blur(1.8px) saturate(135%)',
              WebkitBackdropFilter: 'blur(1.8px) saturate(135%)',
              boxShadow:
                'inset 1px 1px 1px rgb(255 242 225 / 32%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 24px 56px rgb(10 4 3 / 36%)',
              overflow: 'hidden',
            }}
          >
            {/* macOS Titlebar */}
            <div
              style={{
                height: '42px',
                padding: '0 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(255, 242, 225, 0.04)',
                borderBottom: '1px solid rgb(255 236 212 / 14%)',
              }}
            >
              {/* Traffic-light buttons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '56px' }}>
                <button
                  type="button"
                  onClick={onBack}
                  aria-label="Close window and return home"
                  title="Return Home"
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: '#ff5f57',
                    border: '1px solid rgba(0, 0, 0, 0.18)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                />
                <span
                  aria-hidden="true"
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: '#febc2e',
                    border: '1px solid rgba(0, 0, 0, 0.18)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                  }}
                />
                <span
                  aria-hidden="true"
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '50%',
                    background: '#28c840',
                    border: '1px solid rgba(0, 0, 0, 0.18)',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.3)',
                  }}
                />
              </div>

              {/* Centered Address Pill */}
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '4px 14px',
                  borderRadius: '999px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid rgb(255 236 212 / 12%)',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: 'rgba(255, 246, 233, 0.62)',
                  letterSpacing: '0.01em',
                }}
              >
                <Lock size={11} color="#7db34b" />
                <span>smthin.app/book</span>
              </div>

              <div style={{ width: '56px' }} aria-hidden="true" />
            </div>

            {/* Scrollable Calendly Viewport */}
            <div
              className="chat-scrollbar sai-book-viewport"
              style={{
                width: '100%',
                height: '620px',
                overflowY: 'auto',
                overflowX: 'hidden',
                background: '#ffffff',
              }}
            >
              <iframe
                title="Schedule a Meeting with SAI"
                src={CALENDLY_URL}
                style={{
                  width: '100%',
                  height: `${iframeHeight}px`,
                  border: 'none',
                  display: 'block',
                  background: '#ffffff',
                }}
              />
            </div>
          </div>
        </section>

        <PremiumFooter />
      </div>
    </div>
  );
};

export default BookMeetingPage;
