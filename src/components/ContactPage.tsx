import React from 'react';
import { ChevronLeft, Mail, Phone, Zap, Calendar, ArrowRight } from 'lucide-react';
import Logo from './Logo';
import PremiumFooter from './PremiumFooter';

interface ContactPageProps {
  onBack: () => void;
  onBookClick: () => void;
}

const ContactPage: React.FC<ContactPageProps> = ({ onBack, onBookClick }) => {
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

        {/* --- HERO --- */}
        <section className="sai-hero-section" style={{ padding: '8.75rem 2rem 2.25rem', textAlign: 'left', maxWidth: '960px', margin: '0 auto' }}>
          <div
            style={{
              display: 'inline-block',
              fontSize: '0.72rem',
              fontWeight: 750,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#7db34b',
              marginBottom: '0.75rem',
            }}
          >
            Let&apos;s talk
          </div>
          <h1
            style={{
              fontSize: 'clamp(2.8rem, 6.5vw, 4.4rem)',
              fontWeight: 950,
              letterSpacing: '-0.06em',
              lineHeight: 0.98,
              marginBottom: '0.9rem',
              color: '#ffffff',
            }}
          >
            Contact
          </h1>
          <p
            style={{
              fontSize: '1.08rem',
              color: 'rgba(255,255,255,0.68)',
              maxWidth: '580px',
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            Have a project in mind? Reach out directly or book a conversation to explore how we can help.
          </p>
        </section>

        {/* --- CONTACT CHANNELS & BOOKING --- */}
        <section className="sai-contact-section" style={{ padding: '0 2rem 5.5rem', maxWidth: '960px', margin: '0 auto' }}>
          <div
            className="sai-contact-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
              gap: '1.25rem',
              alignItems: 'stretch',
            }}
          >
            {/* Left: Direct Channels */}
            <div className="sai-contact-channels" style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              <ContactChannelCard
                icon={<Mail size={18} />}
                label="Email"
                value="hi@smthin.com"
                href="mailto:hi@smthin.com"
              />
              <ContactChannelCard
                icon={<Phone size={18} />}
                label="General enquiry"
                value="+1 (754) 346 2706"
                href="tel:+17543462706"
              />
              <ContactChannelCard
                icon={<Zap size={18} />}
                label="Fast enquiry"
                value="+1 (917) 695 6191"
                href="tel:+19176956191"
              />
            </div>

            {/* Right: Prefer a conversation? */}
            <div
              className="sai-contact-conv-card"
              style={{
                background:
                  'linear-gradient(148deg, rgb(255 237 213 / 11%), transparent 25% 78%, rgb(255 237 213 / 6%)), rgb(28 23 22 / 60%)',
                borderRadius: '24px',
                border: '1px solid rgb(255 236 212 / 22%)',
                padding: '2.15rem',
                backdropFilter: 'blur(1.8px) saturate(130%)',
                WebkitBackdropFilter: 'blur(1.8px) saturate(130%)',
                boxShadow:
                  'inset 1px 1px 1px rgb(255 242 225 / 32%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 18px 44px rgb(10 4 3 / 26%)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '1.75rem',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: '2.15rem',
                  width: '110px',
                  height: '1px',
                  background: 'linear-gradient(to right, rgba(125, 179, 75, 0.75), transparent)',
                }}
              />

              <div>
                <div
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '13px',
                    background: 'rgba(24, 45, 9, 0.45)',
                    border: '1px solid rgba(125, 179, 75, 0.3)',
                    color: '#7db34b',
                    display: 'grid',
                    placeItems: 'center',
                    marginBottom: '1.35rem',
                  }}
                >
                  <Calendar size={20} />
                </div>

                <h2
                  style={{
                    fontSize: 'clamp(1.45rem, 2.5vw, 1.85rem)',
                    fontWeight: 900,
                    letterSpacing: '-0.035em',
                    color: '#ffffff',
                    marginBottom: '0.65rem',
                    lineHeight: 1.15,
                  }}
                >
                  Prefer a conversation?
                </h2>
                <p style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.65, margin: 0 }}>
                  Schedule time to discuss your goals, current workflows, and the right next step.
                </p>
              </div>

              <button
                type="button"
                onClick={onBookClick}
                className="btn-primary"
                style={{
                  alignSelf: 'flex-start',
                  padding: '13px 26px',
                  fontSize: '0.92rem',
                  borderRadius: '999px',
                  fontWeight: 750,
                }}
              >
                Book a call <ArrowRight size={17} />
              </button>
            </div>
          </div>
        </section>

        <PremiumFooter />
      </div>
    </div>
  );
};

const ContactChannelCard = ({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  href: string;
}) => (
  <a
    href={href}
    className="sai-contact-card"
    style={{
      background:
        'linear-gradient(148deg, rgb(255 237 213 / 10%), transparent 28% 78%, rgb(255 237 213 / 5%)), rgb(28 23 22 / 56%)',
      border: '1px solid rgb(255 236 212 / 20%)',
      borderRadius: '20px',
      padding: '1.25rem 1.45rem',
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      textDecoration: 'none',
      color: 'inherit',
      backdropFilter: 'blur(1.8px) saturate(130%)',
      WebkitBackdropFilter: 'blur(1.8px) saturate(130%)',
      boxShadow:
        'inset 1px 1px 1px rgb(255 242 225 / 28%), inset -1px -1px 1px rgb(11 6 5 / 30%), 0 12px 30px rgb(10 4 3 / 20%)',
      transition: 'border-color 0.2s ease, transform 0.2s ease',
    }}
  >
    <div
      className="sai-contact-card-icon"
      style={{
        width: '40px',
        height: '40px',
        borderRadius: '12px',
        background: 'rgba(24, 45, 9, 0.45)',
        border: '1px solid rgba(125, 179, 75, 0.3)',
        color: '#7db34b',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      {icon}
    </div>
    <div style={{ textAlign: 'left' }}>
      <div
        style={{
          fontSize: '0.7rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.1em',
          color: 'rgba(255,255,255,0.48)',
          marginBottom: '3px',
        }}
      >
        {label}
      </div>
      <div
        className="sai-contact-card-val"
        style={{
          fontFamily: '"Space Grotesk", sans-serif',
          fontSize: '1.08rem',
          fontWeight: 700,
          color: '#ffffff',
          letterSpacing: '-0.02em',
        }}
      >
        {value}
      </div>
    </div>
  </a>
);

export default ContactPage;
