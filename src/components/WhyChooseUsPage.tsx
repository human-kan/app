import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Zap, ChevronLeft, ArrowRight, Trophy, Banknote, Clock, CalendarCheck, ShieldCheck, Star, Users, Briefcase, BarChart3, X, Send, CheckCircle2 } from 'lucide-react';
import Logo from './Logo';
import PremiumFooter from './PremiumFooter';

interface WhyChooseUsPageProps {
  onBack: () => void;
  onGetAccessClick: () => void;
}

const WhyChooseUsPage: React.FC<WhyChooseUsPageProps> = ({ onBack, onGetAccessClick }) => {
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadData, setLeadData] = useState({
    businessName: '',
    ownerName: '',
    phone: '',
    email: '',
    industry: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => {
      setShowLeadForm(false);
      setIsSubmitted(false);
    }, 3000);
  };

  return (
    <div className="why-choose-us-container" style={{ 
      minHeight: '100vh', 
      color: 'white',
      overflowX: 'hidden',
      fontFamily: '"DM Sans", sans-serif',
      position: 'relative'
    }}>
      {/* Background Video is now handled globally by App.tsx */}

      <div role="main" style={{ position: 'relative', zIndex: 10 }}>
        {/* --- NAVIGATION --- */}
        <div className="sai-nav-wrap" style={{ position: 'fixed', top: '34px', left: '50%', transform: 'translateX(-50%)', width: '88%', maxWidth: '1160px', zIndex: 1000 }}>
          <nav className="sai-nav" style={{ 
            padding: '0.95rem 2.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            background: 'linear-gradient(165deg, rgb(255 237 213 / 11%), transparent 32% 73%, rgb(255 237 213 / 11%)), rgb(35 27 26 / 64%)',
            backdropFilter: 'blur(1.8px) saturate(135%)',
            WebkitBackdropFilter: 'blur(1.8px) saturate(135%)',
            borderRadius: '22px', border: '1px solid rgb(255 236 212 / 24%)',
            boxShadow: 'inset 1px 1px 1px rgb(255 242 225 / 38%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 20px 40px rgb(10 4 3 / 26%)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', cursor: 'pointer' }} onClick={onBack}>
              <Logo size={36} />
              <span style={{ fontWeight: 950, fontSize: '1.35rem', letterSpacing: '-0.04em' }}>SAI</span>
            </div>
            <button 
              onClick={onBack}
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, fontSize: '0.85rem', padding: '10px 20px', borderRadius: '14px' }}
            >
              <ChevronLeft size={18} /> Home
            </button>
          </nav>
        </div>

        {/* --- HERO --- */}
        <section className="sai-hero-section" style={{ padding: '8.5rem 2rem 1.75rem', textAlign: 'left', maxWidth: '880px', margin: '0 auto' }}>
          <h1 style={{ fontSize: 'clamp(3rem, 7vw, 4.75rem)', fontWeight: 950, letterSpacing: '-0.06em', lineHeight: 0.95, marginBottom: '0.75rem', color: '#ffffff' }}>
            Why SAI
          </h1>
          <p className="sai-why-sub" style={{ fontSize: '1.08rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.6, maxWidth: '580px', margin: 0 }}>
            Zero setup fees. Zero risk. Results before you pay.
          </p>
        </section>

        {/* --- TRUST & CREDENTIALS CARDS --- */}
        <section className="sai-why-trust-section" style={{ padding: '0 2rem 1.75rem', maxWidth: 'calc(880px + 2ch)', margin: '0 auto' }}>
          <div className="sai-why-trust-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.1rem'
          }}>
            <TrustStat icon={<Users size={18} />} value="20+" label="Businesses served" />
            <TrustStat icon={<Star size={18} />} value="4.6 / 5" label="Average customer rating" />
            <TrustStat icon={<BarChart3 size={18} />} value="$45,000+" label="Avg. annual revenue recovered" />
          </div>
        </section>

        {/* --- THE GUARANTEE --- */}
        <section className="sai-why-guarantee-section" style={{ padding: '1rem 2rem 5rem', maxWidth: '880px', margin: '0 auto' }}>
          <div className="sai-why-guarantee-card" style={{ 
            background: 'linear-gradient(148deg, rgb(255 237 213 / 10%), transparent 22% 78%, rgb(255 237 213 / 5%)), rgb(28 23 22 / 56%)',
            borderRadius: '24px', border: '1px solid rgb(255 236 212 / 20%)', padding: '2rem 2.15rem',
            textAlign: 'left', backdropFilter: 'blur(1.8px)', position: 'relative', overflow: 'hidden',
            boxShadow: 'inset 1px 1px 1px rgb(255 242 225 / 32%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 16px 40px rgb(10 4 3 / 24%)'
          }}>
            <div style={{
              position: 'absolute', top: 0, left: '2.15rem',
              width: '120px', height: '1px',
              background: 'linear-gradient(to right, rgba(125, 179, 75, 0.7), transparent)'
            }} />
            <div style={{ position: 'relative', zIndex: 5 }}>
              <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.1rem)', fontWeight: 900, marginBottom: '0.6rem', letterSpacing: '-0.035em', lineHeight: 1.1 }}>
                Our <span style={{ color: '#7db34b' }}>Guarantee</span>
              </h2>
              <p className="sai-why-guarantee-desc" style={{ fontSize: '0.95rem', color: 'rgba(255,255,255,0.72)', maxWidth: '600px', margin: '0 0 1.65rem', lineHeight: 1.6 }}>
                Start completely <b>free for 7 days</b> — we don&apos;t charge a single dollar upfront. Your <b>$499/month</b> billing cycle only begins once SAI proves itself by booking at least <b>3 real meetings</b> for your business.
              </p>
              <div className="sai-why-elite-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.9rem' }}>
                <EliteCard icon={<Clock size={18} />} title="7 Days Free" desc="Run SAI live on your lines for a full week at $0. Experience every answered call before spending a cent." />
                <EliteCard icon={<Trophy size={18} />} title="3-Meeting Rule" desc="We don't charge for empty leads. Your billing cycle only activates after at least 3 booked meetings." />
                <EliteCard icon={<Banknote size={18} />} title="Zero Setup Fee" desc="We build, train, and launch your custom live voice agent completely free — no contracts, no surprises." />
              </div>
            </div>
          </div>
        </section>

        {/* --- PREMIUM FOOTER --- */}
        <PremiumFooter />
      </div>

      {/* --- LEAD MODAL --- */}
      {showLeadForm && createPortal(
        <div onClick={() => setShowLeadForm(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 9995, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(20px)' }}>
          <div className="glass-panel animate-fade-up" onClick={(e) => e.stopPropagation()} style={{ width: '90%', maxWidth: '550px', padding: '4rem', borderRadius: '48px', background: 'rgba(2, 6, 23, 0.95)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(4px)', position: 'relative' }}>
            <button onClick={() => setShowLeadForm(false)} style={{ position: 'absolute', top: '2.5rem', right: '2.5rem', background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', cursor: 'pointer' }}><X size={28} /></button>
            {isSubmitted ? (
              <div style={{ textAlign: 'center', padding: '3rem 0' }}>
                <div style={{ width: '100px', height: '100px', background: 'rgba(13, 148, 136, 0.1)', borderRadius: '50%', display: 'grid', placeContent: 'center', margin: '0 auto 2.5rem', border: '1px solid rgba(13, 148, 136, 0.3)' }}>
                  <CheckCircle2 size={50} color="var(--accent-teal)" />
                </div>
                <h3 style={{ fontSize: '2rem', fontWeight: 950, marginBottom: '1.25rem' }}>Success!</h3>
                <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '1.1rem' }}>Our team will contact you within 24 hours to initiate your trial.</p>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <h3 style={{ fontSize: '2.2rem', fontWeight: 950, textAlign: 'center', marginBottom: '1rem' }}>Claim Your Offer</h3>
                <p style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginBottom: '2rem' }}>Only $499/month. Zero setup fees.</p>
                <input type="text" required placeholder="Business Name" className="premium-input" style={{ width: '100%' }} />
                <input type="email" required placeholder="Work Email" className="premium-input" style={{ width: '100%' }} />
                <button type="submit" className="btn-primary" style={{ height: '64px', fontWeight: 900, borderRadius: '18px' }}>Initiate My Trial <ArrowRight size={22} /></button>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

const TrustStat = ({ icon, value, label }: { icon: React.ReactNode, value: string, label: string }) => (
  <div className="sai-why-trust-card" style={{
    background: 'linear-gradient(148deg, rgb(255 237 213 / 10%), transparent 25% 78%, rgb(255 237 213 / 5%)), rgb(28 23 22 / 56%)',
    border: '1px solid rgb(255 236 212 / 20%)',
    borderRadius: '18px',
    padding: '1.2rem 1.45rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.95rem',
    backdropFilter: 'blur(1.8px) saturate(130%)',
    boxShadow: 'inset 1px 1px 1px rgb(255 242 225 / 30%), inset -1px -1px 1px rgb(11 6 5 / 32%), 0 14px 34px rgb(10 4 3 / 22%)',
    position: 'relative',
    overflow: 'hidden'
  }}>
    <div style={{
      position: 'absolute',
      top: 0,
      left: '1.65rem',
      width: '56px',
      height: '1px',
      background: 'linear-gradient(to right, rgba(125, 179, 75, 0.75), transparent)'
    }} />
    <div className="sai-why-trust-icon" style={{
      width: '42px',
      height: '42px',
      borderRadius: '12px',
      background: 'rgba(24, 45, 9, 0.45)',
      border: '1px solid rgba(125, 179, 75, 0.3)',
      color: '#7db34b',
      display: 'grid',
      placeItems: 'center',
      flexShrink: 0
    }}>
      {icon}
    </div>
    <div style={{ textAlign: 'left' }}>
      <div className="sai-why-trust-val" style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#ffffff', lineHeight: 1.05 }}>{value}</div>
      <div className="sai-why-trust-label" style={{ fontSize: '0.82rem', fontWeight: 500, color: 'rgba(255,255,255,0.58)', marginTop: '4px' }}>{label}</div>
    </div>
  </div>
);

const EliteCard = ({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) => (
  <div className="sai-why-elite-card" style={{
    background: 'linear-gradient(144deg, rgb(106 88 81 / 20%), transparent 66%), rgb(38 30 29 / 50%)',
    padding: '1.25rem 1.15rem',
    borderRadius: '16px',
    border: '1px solid rgb(255 236 212 / 18%)',
    boxShadow: 'inset 0 1px 1px rgb(255 242 225 / 28%), inset 0 -1px 1px rgb(11 6 5 / 30%), 0 4px 14px rgb(10 4 3 / 12%)',
    textAlign: 'left'
  }}>
    <div style={{ color: '#7db34b', marginBottom: '0.65rem', display: 'flex', justifyContent: 'flex-start' }}>{icon}</div>
    <h4 style={{ fontSize: '0.98rem', fontWeight: 800, marginBottom: '0.4rem', letterSpacing: '-0.02em' }}>{title}</h4>
    <p style={{ color: 'rgba(255,255,255,0.52)', fontSize: '0.82rem', lineHeight: 1.5 }}>{desc}</p>
  </div>
);

export default WhyChooseUsPage;
