import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Shield, Zap, ChevronRight, Activity, PhoneCall, Mic2, CalendarCheck, Clock, HeartPulse, Sparkles, ArrowRight, Globe, Coffee, Umbrella, Users2, Rocket, X, Send, Trophy, CheckCircle2, Menu } from 'lucide-react';
import Logo from './Logo';
import PremiumFooter from './PremiumFooter';
import { db } from '../db';
import { triggerOutboundCall } from '../vapiOutbound';

interface LandingPageProps {
  onLoginClick: () => void;
  onWhyChooseUsClick: () => void;
  onFAQClick: () => void;
  onBookClick: () => void;
  onContactClick: () => void;
  onGetAccessClick: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLoginClick, onWhyChooseUsClick, onFAQClick, onBookClick, onContactClick, onGetAccessClick }) => {
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Lost Revenue & Savings Calculator State
  const [missedCalls, setMissedCalls] = useState(30);
  const [avgClientValue, setAvgClientValue] = useState(350);
  const [conversionRate, setConversionRate] = useState(50);
  const [calcPeriod, setCalcPeriod] = useState<'Weekly' | 'Monthly' | 'Yearly'>('Monthly');

  const monthlyLoss = Math.round(missedCalls * avgClientValue * (conversionRate / 100));
  const periodLoss =
    calcPeriod === 'Weekly'
      ? Math.round(monthlyLoss / 4.33)
      : calcPeriod === 'Yearly'
        ? monthlyLoss * 12
        : monthlyLoss;
  const periodSaiCost =
    calcPeriod === 'Weekly'
      ? Math.round(500 / 4.33)
      : calcPeriod === 'Yearly'
        ? 6000
        : 500;
  const netSaved = periodLoss - periodSaiCost;
  const periodSuffix = calcPeriod === 'Weekly' ? '/wk' : calcPeriod === 'Yearly' ? '/yr' : '/mo';

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      // Normalize phone to E.164 and trigger Vapi outbound call
      const normalizedPhone = phone.replace(/[\s\-().]/g, '').replace(/^(?!\+)(\d{10})$/, '+1$1').replace(/^(?!\+)(\d{11})$/, '+$1');
      await triggerOutboundCall({ phoneNumber: normalizedPhone, businessName });

      // Also try to save to Supabase — non-blocking, never breaks the form
      db.saveLead({ businessName, phone, email: email || undefined })
        .catch(err => console.warn('[DB] Lead save skipped:', err));

      setIsSubmitted(true);
      setTimeout(() => {
        setShowLeadForm(false);
        setIsSubmitted(false);
        setBusinessName(''); setPhone(''); setEmail('');
      }, 3500);
    } catch (err) {
      console.error('[Lead Form] Error:', err);
      setSubmitError('Something went wrong. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="landing-container" style={{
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
            boxShadow: 'inset 1px 1px 1px rgb(255 242 225 / 38%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 15px 35px rgb(10 4 3 / 24%)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <Logo size={34} />
              <span style={{ fontWeight: 900, fontSize: '1.35rem', letterSpacing: '-0.04em' }}>SAI</span>
            </div>
            <div className="sai-nav-links" style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
              <button onClick={onWhyChooseUsClick} style={{ background: 'none', border: 'none', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600, cursor: 'pointer' }}>Why Choose Us?</button>
              <button onClick={onFAQClick} style={{ background: 'none', border: 'none', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600, cursor: 'pointer' }}>FAQ</button>
              <button onClick={onContactClick} style={{ background: 'none', border: 'none', fontSize: '0.85rem', color: 'rgba(255,255,255,0.7)', fontWeight: 600, cursor: 'pointer' }}>Contact</button>
              <button className="sai-nav-portal" onClick={onLoginClick} style={{ background: 'rgba(255, 255, 255, 0.06)', border: '1px solid rgba(255,255,255,0.2)', color: 'white', padding: '12px 28px', borderRadius: '14px', cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem' }}>Client Portal</button>
            </div>
            <button
              type="button"
              className="sai-mobile-menu-btn"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </nav>
          {mobileMenuOpen && (
            <div className="sai-mobile-drawer">
              <button type="button" onClick={() => { setMobileMenuOpen(false); onWhyChooseUsClick(); }}>Why Choose Us?</button>
              <button type="button" onClick={() => { setMobileMenuOpen(false); onFAQClick(); }}>FAQ</button>
              <button type="button" onClick={() => { setMobileMenuOpen(false); onContactClick(); }}>Contact</button>
              <button type="button" className="sai-mobile-portal-btn" onClick={() => { setMobileMenuOpen(false); onLoginClick(); }}>Client Portal</button>
            </div>
          )}
        </div>

        {/* --- HERO --- */}
        <section className="sai-hero-section" style={{ padding: '9.25rem 2rem 3.5rem', textAlign: 'left', maxWidth: '880px', margin: '0 auto' }}>
          <h1 className="sai-hero-title" style={{ fontSize: 'clamp(1.25rem, 5.05vw, 4.55rem)', fontWeight: 950, letterSpacing: '-0.06em', lineHeight: 1.04, marginBottom: '1.5rem', whiteSpace: 'nowrap', color: '#ffffff' }}>
            Every Missed Call,{' '}
            <span style={{ color: '#5f9438' }}>Booked Live.</span>
          </h1>
          <p className="sai-hero-sub" style={{ fontSize: 'clamp(0.7rem, 1.75vw, 1.08rem)', color: 'rgba(255,255,255,0.72)', maxWidth: 'none', margin: '0 0 2.75rem', lineHeight: 1.6 }}>
            <span style={{ whiteSpace: 'nowrap' }}>SAI answers every missed call live, qualifies the caller, and books your calendar</span>{' '}
            <span style={{ whiteSpace: 'nowrap' }}>— <b>$499/month</b>.</span>
          </p>
          <div className="sai-hero-ctas" style={{ display: 'flex', gap: '0.85rem', justifyContent: 'flex-start', flexWrap: 'wrap' }}>
            <button onClick={onBookClick} className="btn-primary" style={{ padding: '13px 26px', fontSize: '0.92rem', borderRadius: '999px', fontWeight: 750 }}>
              Start 7-Day Free Trial <ArrowRight size={17} />
            </button>
            <button onClick={onWhyChooseUsClick} style={{ padding: '13px 26px', fontSize: '0.92rem', borderRadius: '999px', fontWeight: 700, background: 'linear-gradient(144deg, rgb(106 88 81 / 24%), transparent 66%), rgb(38 30 29 / 56%)', border: '1px solid rgb(255 236 212 / 24%)', boxShadow: 'inset 0 1px 1px rgb(255 242 225 / 38%), inset 0 -1px 1px rgb(11 6 5 / 34%)', color: 'white', cursor: 'pointer', backdropFilter: 'blur(1.5px)' }}>
              See Our Guarantee
            </button>
          </div>
        </section>

        {/* --- LOST REVENUE CALCULATOR --- */}
        <section className="sai-page-section" style={{ padding: '2.5rem 2rem 0.75rem', maxWidth: '880px', margin: '0 auto' }}>
          <div className="sai-glass-card" style={{
            background: 'linear-gradient(148deg, rgb(255 237 213 / 10%), transparent 22% 78%, rgb(255 237 213 / 5%)), rgb(28 23 22 / 56%)',
            borderRadius: '24px',
            border: '1px solid rgb(255 236 212 / 20%)',
            padding: '2rem 2.15rem',
            backdropFilter: 'blur(1.8px)',
            boxShadow: 'inset 1px 1px 1px rgb(255 242 225 / 32%), inset -1px -1px 1px rgb(11 6 5 / 34%), 0 16px 40px rgb(10 4 3 / 24%)'
          }}>
            {/* Header + 3-Way Period Toggle */}
            <div className="sai-calc-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.85rem' }}>
              <div>
                <h2 style={{ fontSize: 'clamp(1.55rem, 3vw, 2rem)', fontWeight: 900, letterSpacing: '-0.035em', marginBottom: '0.3rem' }}>
                  What Missed Calls <span style={{ color: '#7db34b' }}>Cost You.</span>
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.58)', fontSize: '0.9rem' }}>
                  Slide your numbers to see your real-time revenue loss and net gain with SAI.
                </p>
              </div>

              <div className="sai-3way-toggle" role="group" aria-label="Calculator timeframe">
                <span
                  className="sai-3way-thumb"
                  aria-hidden="true"
                  style={{
                    transform: `translateX(${(['Weekly', 'Monthly', 'Yearly'] as const).indexOf(calcPeriod) * 100}%)`
                  }}
                />
                {(['Weekly', 'Monthly', 'Yearly'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    aria-pressed={calcPeriod === period}
                    onClick={() => setCalcPeriod(period)}
                  >
                    {period}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders + Real-time Output */}
            <div className="sai-calc-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.85rem', alignItems: 'center' }}>
              {/* Left: 3 Sliders */}
              <div className="sai-calc-sliders" style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                <CalculatorSlider
                  id="calc-missed-calls"
                  label="Missed Calls / Month"
                  valueLabel={`${missedCalls} calls`}
                  min={10}
                  max={100}
                  step={10}
                  value={missedCalls}
                  minLabel="10"
                  maxLabel="100"
                  onChange={setMissedCalls}
                />
                <CalculatorSlider
                  id="calc-client-value"
                  label="Avg Client Value"
                  valueLabel={`$${avgClientValue.toLocaleString()}`}
                  min={100}
                  max={1000}
                  step={50}
                  value={avgClientValue}
                  minLabel="$100"
                  maxLabel="$1,000"
                  onChange={setAvgClientValue}
                />
                <CalculatorSlider
                  id="calc-conversion-rate"
                  label="Conversion Rate"
                  valueLabel={`${conversionRate}%`}
                  min={10}
                  max={100}
                  step={5}
                  value={conversionRate}
                  minLabel="10%"
                  maxLabel="100%"
                  onChange={setConversionRate}
                />
              </div>

              {/* Right: Live Results */}
              <div className="sai-calc-result" style={{
                background: 'linear-gradient(144deg, rgb(106 88 81 / 20%), transparent 66%), rgb(22 18 17 / 65%)',
                borderRadius: '18px',
                border: '1px solid rgb(255 236 212 / 18%)',
                padding: '1.5rem 1.45rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.15rem'
              }}>
                <div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.35rem' }}>
                    {calcPeriod} Revenue Lost
                  </div>
                  <div className="sai-calc-result-num" style={{ fontSize: 'clamp(2rem, 4vw, 2.65rem)', fontWeight: 950, letterSpacing: '-0.04em', lineHeight: 1, color: '#f87171' }}>
                    ${periodLoss.toLocaleString()}
                    <span style={{ fontSize: '0.95rem', fontWeight: 600, color: 'rgba(255,255,255,0.45)', marginLeft: '4px' }}>{periodSuffix}</span>
                  </div>
                </div>

                <div style={{ height: '1px', background: 'rgba(255, 236, 212, 0.12)' }} />

                <div>
                  <div style={{ fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.5)', marginBottom: '0.35rem' }}>
                    You Still Keep (After SAI&apos;s $500/mo)
                  </div>
                  <div className="sai-calc-net-num" style={{ fontSize: 'clamp(1.6rem, 3vw, 2.05rem)', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1.1, color: '#7db34b' }}>
                    {netSaved > 0 ? `+$${netSaved.toLocaleString()}` : `$0`}
                    <span style={{ fontSize: '0.88rem', fontWeight: 600, color: 'rgba(255,255,255,0.45)', marginLeft: '4px' }}>{periodSuffix}</span>
                  </div>
                  <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.56)', marginTop: '0.45rem', lineHeight: 1.5 }}>
                    {netSaved > 0
                      ? `Even after deducting $${periodSaiCost.toLocaleString()}${periodSuffix} for SAI, you still make $${netSaved.toLocaleString()}${periodSuffix}.`
                      : `Backed by our 3-booking guarantee — you don't pay until SAI delivers.`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onBookClick}
                  style={{
                    width: '100%',
                    padding: '11px 20px',
                    fontSize: '0.86rem',
                    fontWeight: 750,
                    borderRadius: '999px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    background: 'rgba(24, 45, 9, 0.5)',
                    border: '1px solid rgba(125, 179, 75, 0.4)',
                    color: '#dff5cc',
                    cursor: 'pointer',
                    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.14)'
                  }}
                >
                  Start Free Trial <ArrowRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* --- SLIM HIGHLIGHTS BAR --- */}
        <section className="sai-page-section" style={{ padding: '0 2rem 5rem', maxWidth: '880px', margin: '0 auto' }}>
          <div className="sai-highlights-bar" style={{
            background: 'linear-gradient(144deg, rgb(106 88 81 / 22%), transparent 66%), rgb(28 23 22 / 60%)',
            border: '1px solid rgb(255 236 212 / 22%)',
            padding: '0.95rem 1.5rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
            gap: '1rem',
            alignItems: 'center',
            backdropFilter: 'blur(1.8px) saturate(130%)',
            borderRadius: '18px',
            boxShadow: 'inset 0 1px 1px rgb(255 242 225 / 32%), inset 0 -1px 1px rgb(11 6 5 / 30%), 0 12px 30px rgb(10 4 3 / 22%)'
          }}>
            <StatItem label="Management" value="Zero" />
            <StatItem label="Setup Fee" value="$0" />
            <StatItem label="Guarantee" value="3 Bookings" />
          </div>
        </section>

        {/* --- PREMIUM FOOTER --- */}
        <PremiumFooter />
      </div>

      {/* --- LEAD MODAL --- */}
      {showLeadForm && createPortal(
        <div onClick={() => setShowLeadForm(false)} style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 9995, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(10px)' }}>
          <div className="glass-panel" onClick={(e) => e.stopPropagation()} style={{ width: '90%', maxWidth: '500px', padding: '3rem', borderRadius: '32px', background: 'rgba(2, 6, 23, 0.85)', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(4px) saturate(140%)', position: 'relative' }}>
            <button onClick={() => setShowLeadForm(false)} style={{ position: 'absolute', top: '2rem', right: '2rem', background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}><X size={24} /></button>

            {isSubmitted ? (
              <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                <div style={{ width: '80px', height: '80px', background: 'rgba(24, 45, 9, 0.35)', borderRadius: '50%', display: 'grid', placeContent: 'center', margin: '0 auto 2rem', border: '1px solid rgba(125, 179, 75, 0.35)' }}>
                  <Zap size={40} color="#7db34b" />
                </div>
                <h3 style={{ fontSize: '1.75rem', fontWeight: 900, marginBottom: '1rem' }}>You're on the list!</h3>
                <p style={{ color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>We'll reach out within 24 hours to activate your 24/7 missed call recovery agent.</p>
              </div>
            ) : (
              <form onSubmit={handleLeadSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
                  <h3 style={{ fontSize: '2rem', fontWeight: 900, marginBottom: '0.5rem' }}>Start Your Trial</h3>
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem' }}>Only $499/month. Zero setup fees.</p>
                </div>

                <input type="text" required placeholder="Business Name" value={businessName} onChange={e => setBusinessName(e.target.value)} className="premium-input" style={{ width: '100%' }} />

                <div>
                  <input type="tel" required placeholder="Phone Number" value={phone} onChange={e => setPhone(e.target.value)} className="premium-input" style={{ width: '100%' }} />
                  <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.3)', marginTop: '0.5rem', paddingLeft: '0.25rem' }}>We'll call you to set things up — no spam, ever.</p>
                </div>

                <div>
                  <input type="email" placeholder="Email Address (optional)" value={email} onChange={e => setEmail(e.target.value)} className="premium-input" style={{ width: '100%', opacity: 0.7 }} />
                  <p style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.25)', marginTop: '0.5rem', paddingLeft: '0.25rem' }}>Temporary — just to send your welcome details.</p>
                </div>

                {submitError && <p style={{ color: '#f87171', fontSize: '0.85rem', textAlign: 'center' }}>{submitError}</p>}

                <button type="submit" disabled={isSubmitting} className="btn-primary" style={{ height: '54px', fontWeight: 800, marginTop: '0.5rem', opacity: isSubmitting ? 0.6 : 1 }}>
                  {isSubmitting ? 'Saving...' : 'Claim Offer'} <Send size={18} />
                </button>
              </form>
            )}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

const StatItem = ({ label, value }: { label: string, value: string }) => (
  <div style={{ textAlign: 'center', padding: '0.1rem 0.5rem' }}>
    <div style={{ fontFamily: '"Space Grotesk", sans-serif', fontSize: '1.35rem', fontWeight: 700, letterSpacing: '-0.03em', color: '#7db34b', marginBottom: '0.15rem', textShadow: '0 0 16px rgba(24, 45, 9, 0.55)' }}>{value}</div>
    <div style={{ fontSize: '0.64rem', fontWeight: 650, color: 'rgba(255,255,255,0.62)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>{label}</div>
  </div>
);

interface CalculatorSliderProps {
  id: string;
  label: string;
  valueLabel: string;
  min: number;
  max: number;
  step: number;
  value: number;
  minLabel: string;
  maxLabel: string;
  onChange: (val: number) => void;
}

const CalculatorSlider: React.FC<CalculatorSliderProps> = ({
  id,
  label,
  valueLabel,
  min,
  max,
  step,
  value,
  minLabel,
  maxLabel,
  onChange
}) => {
  const pct = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
        <label htmlFor={id} style={{ fontSize: '0.82rem', fontWeight: 700, color: 'rgba(255,255,255,0.86)' }}>
          {label}
        </label>
        <span style={{
          fontSize: '0.82rem',
          fontWeight: 800,
          color: '#8fd058',
          background: 'rgba(125, 179, 75, 0.14)',
          border: '1px solid rgba(125, 179, 75, 0.28)',
          padding: '2px 10px',
          borderRadius: '999px',
          fontVariantNumeric: 'tabular-nums'
        }}>
          {valueLabel}
        </span>
      </div>

      <div style={{ position: 'relative', height: '22px', display: 'flex', alignItems: 'center' }}>
        <div style={{
          position: 'relative',
          width: '100%',
          height: '5px',
          borderRadius: '999px',
          background: 'rgba(255, 255, 255, 0.1)',
          border: '1px solid rgba(255, 236, 212, 0.12)',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${pct}%`,
            height: '100%',
            borderRadius: '999px',
            background: 'linear-gradient(90deg, #4b7a29, #7db34b)',
            boxShadow: '0 0 10px rgba(125, 179, 75, 0.35)'
          }} />
        </div>

        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '50%',
            left: `${pct}%`,
            transform: 'translate(-50%, -50%)',
            width: '18px',
            height: '18px',
            borderRadius: '50%',
            background: '#7db34b',
            border: '2px solid #ffffff',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.45), 0 0 12px rgba(125, 179, 75, 0.5)',
            pointerEvents: 'none'
          }}
        />

        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onInput={(e) => onChange(Number((e.target as HTMLInputElement).value))}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            position: 'absolute',
            top: 0,
            left: '-9px',
            width: 'calc(100% + 18px)',
            height: '100%',
            margin: 0,
            opacity: 0,
            cursor: 'grab',
            touchAction: 'none'
          }}
        />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'rgba(255,255,255,0.38)', marginTop: '0.25rem' }}>
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
};

export default LandingPage;
