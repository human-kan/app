import React, { useState } from 'react';
import { ChevronLeft, ChevronDown, Plus, Minus, ShieldCheck, Sparkles, Briefcase } from 'lucide-react';
import Logo from './Logo';
import PremiumFooter from './PremiumFooter';

interface FAQPageProps {
  onBack: () => void;
  onGetAccessClick: () => void;
}

interface FAQItem {
  q: string;
  a: string;
}

interface FAQCategory {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  items: FAQItem[];
}

const FAQPage: React.FC<FAQPageProps> = ({ onBack }) => {
  const [openCategory, setOpenCategory] = useState<string | null>('guarantee');
  const [openQuestion, setOpenQuestion] = useState<string | null>('guarantee-0');

  const categories: FAQCategory[] = [
    {
      id: 'guarantee',
      title: 'Trial & Our Guarantee',
      subtitle: 'Zero upfront risk — billing starts only after results',
      icon: <ShieldCheck size={18} color="#7db34b" />,
      items: [
        {
          q: 'How does the 7-day free trial work?',
          a: "You start completely free for 7 days with $0 charged upfront. We build and launch your live missed call recovery agent so you can experience every unanswered call picked up and meetings booked in real time before paying a cent."
        },
        {
          q: 'When does my $499/month billing cycle actually start?',
          a: "Your $499/month billing cycle only begins once SAI proves itself by booking at least 3 qualified meetings for your business during your first 7 days. If it doesn't hit 3 bookings, you don't pay."
        },
        {
          q: 'Is there any setup charge or long-term contract?',
          a: "No. There is zero setup charge and no long-term lock-in. Once active, you pay a flat $499/month for full access to your 24/7 live voice recovery agent and the SAI: Smthin' Assistive Intelligence Dashboard."
        }
      ]
    },
    {
      id: 'capabilities',
      title: 'How Live Recovery Works',
      subtitle: 'Real-time voice pickup, qualification, and calendar booking',
      icon: <Sparkles size={18} color="#7db34b" />,
      items: [
        {
          q: 'How is SAI different from basic "missed call text-back" tools?',
          a: "Callers hang up on voicemail and ignore generic auto-texts. SAI doesn't wait until the call is lost — it answers the live call on the first ring, holds a natural conversation, qualifies the prospect, and locks in their appointment on your calendar."
        },
        {
          q: 'Does it book directly into my calendar?',
          a: 'Yes. SAI integrates directly with your existing calendar (Google, Outlook, and major scheduling systems), checks live availability during the call, and books the appointment on the spot.'
        },
        {
          q: 'Does it sound like a robot?',
          a: 'Not at all. We use ultra-low-latency conversational AI and high-fidelity voice synthesis so every caller experiences a warm, natural, executive-level conversation.'
        },
        {
          q: 'What if multiple calls come in at the exact same time?',
          a: 'Unlike a single front-desk line or voicemail box, SAI handles unlimited simultaneous overflow and after-hours calls 24/7/365 — so even during your busiest hour, no caller ever hits a busy signal.'
        }
      ]
    },
    {
      id: 'operations',
      title: 'Fit & Daily Operations',
      subtitle: 'Seamless setup alongside your existing number and team',
      icon: <Briefcase size={18} color="#7db34b" />,
      items: [
        {
          q: 'Do I have to change my phone number or replace my front desk?',
          a: 'Not at all. Keep your existing business number and your current staff. SAI simply steps in on unanswered, busy, or after-hours calls — acting as an invisible safety net so zero revenue slips through the cracks.'
        },
        {
          q: 'How do I track recovered calls and booked meetings?',
          a: 'Every recovered call, full transcript, audio summary, and booked appointment appears in real time inside your SAI Client Dashboard and syncs directly to your Operational Log Sheet.'
        },
        {
          q: 'Which businesses see the highest ROI from missed call recovery?',
          a: 'Any appointment-driven business where a single missed call means hundreds or thousands in lost revenue — including dental, medical, med spas, HVAC, plumbing, roofing, and legal practices.'
        }
      ]
    }
  ];

  return (
    <div className="faq-page-container" style={{ 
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
        <section className="sai-hero-section" style={{ padding: '9.25rem 2rem 2.75rem', textAlign: 'left', maxWidth: '880px', margin: '0 auto' }}>
          <h1 style={{ fontSize: 'clamp(3rem, 10vw, 5.25rem)', fontWeight: 950, letterSpacing: '-0.06em', lineHeight: 0.95, marginBottom: '1.15rem' }}>
            Common{' '}
            <span style={{ color: '#5f9438' }}>Questions.</span>
          </h1>
          <p style={{ fontSize: '1.15rem', color: 'rgba(255,255,255,0.65)', maxWidth: '640px', margin: 0, lineHeight: 1.6 }}>
            Everything you need to know about live missed call recovery with SAI.
          </p>
        </section>

        {/* --- CATEGORIZED FAQ DROPDOWNS --- */}
        <section className="sai-faq-section" style={{ padding: '1rem 2rem 7rem', maxWidth: '880px', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {categories.map((cat) => {
              const isCatOpen = openCategory === cat.id;
              return (
                <div
                  key={cat.id}
                  className="glass-panel"
                  style={{
                    borderRadius: '24px',
                    border: isCatOpen ? '1px solid rgba(24, 45, 9, 0.75)' : '1px solid rgb(255 236 212 / 24%)',
                    background: isCatOpen
                      ? 'linear-gradient(144deg, rgb(106 88 81 / 28%), transparent 66%), rgb(38 30 29 / 66%)'
                      : 'linear-gradient(144deg, rgb(106 88 81 / 24%), transparent 66%), rgb(38 30 29 / 56%)',
                    boxShadow: 'inset 0 1px 1px rgb(255 242 225 / 38%), inset 0 -1px 1px rgb(11 6 5 / 34%), 0 10px 26px rgb(10 4 3 / 18%)',
                    backdropFilter: 'blur(1.5px)',
                    WebkitBackdropFilter: 'blur(1.5px)',
                    overflow: 'hidden',
                    transition: 'border-color 0.25s ease, background 0.25s ease'
                  }}
                >
                  {/* Category Dropdown Header */}
                  <button
                    type="button"
                    className="sai-faq-btn"
                    onClick={() => {
                      const next = isCatOpen ? null : cat.id;
                      setOpenCategory(next);
                      if (next) setOpenQuestion(`${next}-0`);
                    }}
                    style={{
                      width: '100%',
                      padding: '1.45rem 1.85rem',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      background: 'none',
                      border: 'none',
                      color: 'white',
                      cursor: 'pointer',
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '12px',
                        background: 'rgba(24, 45, 9, 0.45)',
                        border: '1px solid rgba(125, 179, 75, 0.3)',
                        display: 'grid',
                        placeItems: 'center',
                        flexShrink: 0
                      }}>
                        {cat.icon}
                      </div>
                      <div>
                        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, letterSpacing: '-0.02em', color: '#ffffff' }}>
                          {cat.title}
                        </h2>
                        <p style={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.5)', marginTop: '2px' }}>
                          {cat.subtitle}
                        </p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        color: 'rgba(255,255,255,0.65)',
                        background: 'rgba(255,255,255,0.06)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        padding: '4px 10px',
                        borderRadius: '999px'
                      }}>
                        {cat.items.length} questions
                      </span>
                      <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: isCatOpen ? 'rgba(24, 45, 9, 0.45)' : 'rgba(255,255,255,0.05)',
                        display: 'grid',
                        placeItems: 'center',
                        transition: 'transform 0.25s ease, background 0.25s ease',
                        transform: isCatOpen ? 'rotate(180deg)' : 'rotate(0deg)'
                      }}>
                        <ChevronDown size={17} color={isCatOpen ? '#7db34b' : 'rgba(255,255,255,0.5)'} />
                      </div>
                    </div>
                  </button>

                  {/* Category Questions List */}
                  {isCatOpen && (
                    <div className="sai-faq-body" style={{ padding: '0 1.85rem 1.5rem', borderTop: '1px solid rgba(255, 236, 212, 0.1)' }}>
                      {cat.items.map((faq, idx) => {
                        const qKey = `${cat.id}-${idx}`;
                        const isQOpen = openQuestion === qKey;
                        return (
                          <div
                            key={qKey}
                            style={{
                              borderBottom: idx < cat.items.length - 1 ? '1px solid rgba(255, 236, 212, 0.08)' : 'none',
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setOpenQuestion(isQOpen ? null : qKey)}
                              style={{
                                width: '100%',
                                padding: '1.1rem 0.25rem',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: '1rem',
                                background: 'none',
                                border: 'none',
                                color: isQOpen ? '#ffffff' : 'rgba(255,255,255,0.82)',
                                cursor: 'pointer',
                                textAlign: 'left'
                              }}
                            >
                              <span style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.015em' }}>{faq.q}</span>
                              <div style={{
                                width: '26px',
                                height: '26px',
                                borderRadius: '50%',
                                background: isQOpen ? 'rgba(24, 45, 9, 0.45)' : 'rgba(255,255,255,0.04)',
                                display: 'grid',
                                placeItems: 'center',
                                flexShrink: 0
                              }}>
                                {isQOpen ? <Minus size={14} color="#7db34b" /> : <Plus size={14} color="rgba(255,255,255,0.45)" />}
                              </div>
                            </button>
                            {isQOpen && (
                              <div style={{
                                marginBottom: '1rem',
                                padding: '1rem 1.2rem',
                                background: 'rgba(24, 45, 9, 0.28)',
                                borderRadius: '14px',
                                border: '1px solid rgba(24, 45, 9, 0.55)',
                                color: 'rgba(255,255,255,0.85)',
                                lineHeight: 1.65,
                                fontSize: '0.94rem'
                              }}>
                                {faq.a}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* --- PREMIUM FOOTER --- */}
        <PremiumFooter />
      </div>
    </div>
  );
};

export default FAQPage;
