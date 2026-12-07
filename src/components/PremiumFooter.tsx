import React from 'react';
import Logo from './Logo';
import G2GlassBox from './G2Surface';

// Simple SVG social icons to avoid external dependencies
const XIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
  </svg>
);

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
  </svg>
);

const LinkedInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>
  </svg>
);

const EmailIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
  </svg>
);

const socialLinks = [
  { icon: <EmailIcon />, href: 'mailto:hi@smthin.com', label: 'hi@smthin.com' },
  { icon: <XIcon />, href: 'https://x.com/smthin_com', label: 'X' },
  { icon: <InstagramIcon />, href: 'https://www.instagram.com/smthin.tech', label: 'Instagram' },
  { icon: <LinkedInIcon />, href: 'https://www.linkedin.com/company/106448388/', label: 'LinkedIn' },
];

const PremiumFooter: React.FC = () => {
  return (
    <G2GlassBox
      as="footer"
      className="sai-footer"
      radius={22}
      mobileRadius={12}
      style={{
        margin: '0 8px 20px 20px',
        width: 'calc(100% - 28px)',
        maxWidth: 'none',
        background: 'linear-gradient(144deg, rgb(106 88 81 / 24%), transparent 66%), rgb(38 30 29 / 56%)',
        backdropFilter: 'blur(8px) saturate(135%)',
        WebkitBackdropFilter: 'blur(8px) saturate(135%)',
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Subtle glow */}
      <div style={{
        position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '60%', height: '1px',
        background: 'linear-gradient(to right, transparent, rgba(24, 45, 9, 0.8), transparent)'
      }} />

      {/* Main content */}
      <div className="sai-footer-inner" style={{ padding: '1.5rem 6.75rem 1.5rem 3rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '2rem' }}>
        
        {/* Brand — Left */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <Logo size={34} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            <span style={{ fontWeight: 900, fontSize: '1.2rem', letterSpacing: '-0.03em', lineHeight: 1.1 }}>
              SAI
            </span>
            <span style={{ fontSize: '0.7rem', fontWeight: 500, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.45)' }}>
              Smthin&apos; Assistive Intelligence
            </span>
          </div>
        </div>

        {/* Copyright + Socials stacked — Right */}
        <div className="sai-footer-right" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '1.25rem' }}>
          <a
            href="https://smthin.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: 'rgba(255,255,255,0.25)',
              textDecoration: 'none',
              textTransform: 'uppercase',
              transition: 'color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,255,255,0.25)')}
          >
            &copy; 2026 SMTHIN' TECHNOLOGIES
          </a>

          {/* Social icons */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            {socialLinks.map(({ icon, href, label }) => (
              <a
                key={label}
                href={href}
                className="sai-footer-social"
                target={href.startsWith('http') ? '_blank' : undefined}
                rel={href.startsWith('http') ? 'noopener noreferrer' : undefined}
                aria-label={label}
                title={label}
                style={{
                  width: '42px', height: '42px',
                  display: 'grid', placeContent: 'center',
                  borderRadius: '14px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(255,255,255,0.5)',
                  textDecoration: 'none',
                  transition: 'all 0.25s ease',
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(24, 45, 9, 0.45)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(125, 179, 75, 0.4)';
                  (e.currentTarget as HTMLElement).style.color = '#7db34b';
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
                  (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.08)';
                  (e.currentTarget as HTMLElement).style.color = 'rgba(255,255,255,0.5)';
                }}
              >
                {icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </G2GlassBox>
  );
};

export default PremiumFooter;
