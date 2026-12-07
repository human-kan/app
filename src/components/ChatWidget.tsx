import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Sparkles, Loader2, Minus, Maximize2, Calendar, ArrowRight } from 'lucide-react';

interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatWidgetProps {
  onBookClick?: () => void;
}

const OPENROUTER_KEY = import.meta.env.VITE_OPENROUTER_KEY;
const SYSTEM_CONTEXT = `You are Smthin' Help AI, the assistant for SAI: Smthin' Assistive Intelligence.
SAI provides 24/7 live missed call recovery that answers unanswered calls on the first ring, qualifies callers, and books appointments directly into your calendar.

WE SERVE:
Dental practices, Medical offices, Med Spas, HVAC companies, Plumbers, Roofers, Law firms, and any appointment-driven business losing revenue to missed calls.

STRICT CONSTRAINTS:
1. BE EXTREMELY CONCISE. Answer what is asked cleanly with zero fluff.
2. SYMBOL BAN: Never use these symbols: * [ ] { } < >. No markdown.
3. Keep responses to 1-2 short sentences whenever possible.
4. For casual greetings or neutral informational questions where the user has not shown interest yet, answer naturally without attaching a booking link.
5. Whenever the user shows buying or setup interest (asking about pricing, free trial, the 3-meeting guarantee, calendar integrations, how SAI helps their business/industry, mentioning missed calls, or asking to book, schedule, start, or get the link), answer concisely AND actively encourage/push them to book a quick call, attaching https://smthin.app/book on a new line at the end so the chat attaches a CTA button under your text.
6. Never output calendly.com URLs; only attach https://smthin.app/book alongside your text when pushing a call or providing the booking CTA.

KEY BUSINESS DATA:
- PRICING: Flat $499 per month. $0 setup fee. No long-term contracts.
- GUARANTEE: Free for 7 days with $0 upfront; billing only starts after SAI books at least 3 qualified meetings.
- AVAILABILITY: 24/7/365. Handles unlimited simultaneous calls.
- INTEGRATION: Works with Google Calendar, Outlook, and major scheduling systems.
- BOOK FREE MEETING PAGE: https://smthin.app/book
- EMAIL: hi@smthin.com`;

const BOOKING_URL_PATTERN =
  /(?:https?:\/\/)?(?:www\.)?(?:calendly\.com\/smthin-tech(?:\/[^\s)<>"']*)?|smthin\.app\/book(?:\/[^\s)<>"']*)?)|(?<![\w/:.-])\/book\b\/?/gi;
const BOOKING_MD_LINK_PATTERN =
  /\[([^\]]*)\]\(((?:https?:\/\/)?(?:www\.)?(?:calendly\.com\/smthin-tech(?:\/[^\s)]*)?|smthin\.app\/book(?:\/[^\s)]*)?)|\/book\b\/?)\)/gi;

function parseAssistantMessage(raw: string): { text: string; hasBookingCta: boolean } {
  let hasBookingCta = false;
  let cleaned = raw.replace(BOOKING_MD_LINK_PATTERN, (_, label: string) => {
    hasBookingCta = true;
    const trimmed = label.trim().toLowerCase();
    if (!trimmed || /^(here|link|book( a (meeting|call)| now| free (meeting|call))?|schedule)$/i.test(trimmed)) {
      return '';
    }
    return label;
  });

  BOOKING_URL_PATTERN.lastIndex = 0;
  if (BOOKING_URL_PATTERN.test(cleaned)) {
    hasBookingCta = true;
    BOOKING_URL_PATTERN.lastIndex = 0;
    cleaned = cleaned.replace(BOOKING_URL_PATTERN, '');
  }

  if (hasBookingCta) {
    cleaned = cleaned
      .split('\n')
      .map((line) =>
        line
          .replace(/[ \t]{2,}/g, ' ')
          .replace(/\s+(?:at|via|on)\s+(?=(?:to|and|or)\b|[.,!?;:\-—]|$)/gi, ' ')
          .replace(/\s+([.,!?;:])/g, '$1')
          .replace(/\s*[:\-—]+\s*(?=[—-])/g, ' ')
          .replace(/\s*(?:at|via|on)\s*[:\-—.]?\s*$/i, '.')
          .replace(/\s*[:\-—]+\s*$/i, '.')
          .replace(/\.{2,}$/, '.')
          .trim()
      )
      .filter((line, idx, arr) => line.length > 0 || (idx > 0 && arr[idx - 1].length > 0))
      .join('\n')
      .trim();
  }

  return { text: cleaned, hasBookingCta };
}

const ChatWidget: React.FC<ChatWidgetProps> = ({ onBookClick }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm Smthin' Help AI. How can I help you automate your practice's phone lines today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getLocalReply = (query: string) => {
    const q = query.toLowerCase().trim();
    if (/^(hi|hello|hey|yo|sup|good (morning|afternoon|evening)|thanks?|thank you)[\s!?.]*$/.test(q)) {
      return "Hey! Ask me how SAI handles missed calls, pricing, or how it fits your business.";
    }

    const asksBooking =
      /\b(book\w*|schedule\w*|meeting\w*|appoint\w*|call|start|sign ?up|demo|link|get access|get started)\b/.test(q);
    const showsInterest =
      asksBooking ||
      /\b(price|pricing|cost|how much|499|plan|fee|guarantee|refund|trial|free|contract|calendar|integrat\w*|ehr|dental|medical|med ?spa|hvac|plumb\w*|roof\w*|law|clinic|practice|business|missed|calls|interested|sounds good|tell me more|want|need|yes|yeah|sure)\b/.test(
        q
      );

    if (q.includes('price') || q.includes('cost') || q.includes('how much') || q.includes('499')) {
      return "SAI costs a flat $499/month with $0 setup fees and starts free for 7 days. Book a quick free call below to lock in your setup:\nhttps://smthin.app/book";
    }
    if (q.includes('guarantee') || q.includes('refund') || q.includes('trial') || q.includes('contract')) {
      return "You start free for 7 days with $0 upfront, and billing only begins after SAI books 3 qualified meetings. Grab a quick call below to launch your trial:\nhttps://smthin.app/book";
    }
    if (q.includes('calendar') || q.includes('integrat') || q.includes('ehr')) {
      return "SAI integrates directly with Google Calendar, Outlook, and major scheduling systems. Book a quick call below and we'll get yours connected:\nhttps://smthin.app/book";
    }
    if (showsInterest) {
      return "SAI answers every missed call 24/7, qualifies callers, and books straight to your calendar — backed by our 7-day free trial and 3-meeting guarantee. Book a quick call below to see it for your business:\nhttps://smthin.app/book";
    }
    return "SAI answers missed calls 24/7, qualifies callers, and books your calendar. Want to see how it would work for your business?";
  };

  const handleBookNavigation = () => {
    setIsOpen(false);
    document.querySelector('.app-scroll-container')?.scrollTo({ top: 0 });
    if (onBookClick) {
      onBookClick();
      return;
    }
    window.open('/book', '_blank', 'noopener,noreferrer');
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    if (!OPENROUTER_KEY) {
      setMessages(prev => [...prev, { role: 'assistant', content: getLocalReply(userMessage) }]);
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_KEY}`,
          'HTTP-Referer': 'https://smthin.app',
          'X-Title': "SAI: Smthin' Assistive Intelligence",
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'google/gemini-2.5-flash-lite',
          messages: [
            { role: 'system', content: SYSTEM_CONTEXT },
            ...messages.map(m => ({
              role: m.role,
              content: m.content
            })),
            { role: 'user', content: userMessage }
          ],
          temperature: 0.7,
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Request Failed');
      }

      const data = await response.json();
      const assistantResponse = data.choices?.[0]?.message?.content || "I'm sorry, I'm having trouble thinking clearly right now. Please try again.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: assistantResponse }]);
    } catch (error: any) {
      console.error('Chat Error:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: "I encountered a connection issue. Please check your network or email hi@smthin.com." }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <div className="sai-chat-launcher" style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '12px' }}>
        <div style={{ 
          background: 'white', 
          color: '#0f1115', 
          padding: '8px 16px', 
          borderRadius: '14px', 
          fontSize: '0.85rem', 
          fontWeight: 700,
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
          position: 'relative',
          animation: 'float 3s ease-in-out infinite',
          whiteSpace: 'nowrap'
        }}>
          Let me help!
          <div style={{ 
            position: 'absolute', 
            bottom: '-6px', 
            right: '24px', 
            width: '12px', 
            height: '12px', 
            background: 'white', 
            transform: 'rotate(45deg)' 
          }} />
        </div>
        <button 
          type="button"
          onClick={() => setIsOpen(true)}
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: '#182D09',
            color: 'white',
            border: '1px solid rgba(255,255,255,0.18)',
            boxShadow: '0 8px 32px rgba(24, 45, 9, 0.65)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease',
            willChange: 'transform'
          }}
          className="hover-scale pulse-teal"
        >
          <MessageSquare size={28} />
        </button>
      </div>
    );
  }

  return (
    <div
      className={`sai-chat-window${isMinimized ? ' sai-chat-window--minimized' : ''}`}
      style={{
      position: 'fixed',
      bottom: '30px',
      right: '30px',
      width: isMinimized ? '220px' : '400px',
      height: isMinimized ? '60px' : '600px',
      maxHeight: '80vh',
      background: 'rgba(15, 17, 21, 0.92)',
      backdropFilter: 'blur(8px) saturate(140%)',
      WebkitBackdropFilter: 'blur(8px) saturate(140%)',
      borderRadius: '24px',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      boxShadow: '0 24px 64px rgba(0, 0, 0, 0.6)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      zIndex: 9999,
      transform: 'translateZ(0)',
      willChange: 'width, height',
      animation: 'chat-pop-in 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
      transition: 'width 0.24s cubic-bezier(0.22, 1, 0.36, 1), height 0.24s cubic-bezier(0.22, 1, 0.36, 1)'
    }}>
      <div style={{
        padding: '16px 20px',
        background: 'rgba(24, 45, 9, 0.35)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ position: 'relative' }}>
            <Sparkles size={18} color="#7db34b" />
            <div style={{ 
              position: 'absolute', bottom: -2, right: -2, width: '8px', height: '8px', 
              background: '#182D09', borderRadius: '50%', border: '1.5px solid #7db34b' 
            }} />
          </div>
          <span style={{ fontWeight: 700, fontSize: '0.95rem', letterSpacing: '-0.01em' }}>Smthin' Help AI</span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button onClick={() => setIsMinimized(!isMinimized)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px' }}>
            {isMinimized ? <Maximize2 size={16} /> : <Minus size={16} />}
          </button>
          <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px' }}>
            <X size={18} />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div 
            ref={scrollRef}
            className="chat-scrollbar"
            style={{
              flex: 1,
              padding: '24px 20px',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              scrollBehavior: 'smooth'
            }}
          >
            {messages.map((m, i) => {
              const parsed =
                m.role === 'assistant'
                  ? parseAssistantMessage(m.content)
                  : { text: m.content, hasBookingCta: false };
              return (
                <div 
                  key={i} 
                  style={{
                    alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  <div style={{
                    padding: '12px 16px',
                    borderRadius: m.role === 'user' ? '18px 18px 2px 18px' : '18px 18px 18px 2px',
                    background: m.role === 'user' ? 'var(--accent-teal)' : 'rgba(255,255,255,0.05)',
                    color: m.role === 'user' ? 'white' : 'rgba(255,255,255,0.9)',
                    fontSize: '0.9rem',
                    lineHeight: 1.5,
                    whiteSpace: 'pre-wrap'
                  }}>
                    {parsed.text && <span>{parsed.text}</span>}
                    {parsed.hasBookingCta && (
                      <button
                        type="button"
                        onClick={handleBookNavigation}
                        className="sai-chat-book-cta"
                        style={{
                          marginTop: parsed.text ? '10px' : 0,
                          width: '100%',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '10px 14px',
                          borderRadius: '12px',
                          background: '#182D09',
                          border: '1px solid rgba(143, 208, 88, 0.45)',
                          color: '#ffffff',
                          fontSize: '0.84rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'background-color 0.18s ease, border-color 0.18s ease, transform 0.15s ease',
                        }}
                      >
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
                          <Calendar size={15} color="#8fd058" />
                          Book a Free Call
                        </span>
                        <ArrowRight size={15} color="#8fd058" />
                      </button>
                    )}
                  </div>
                  <span style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.3)', alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    {m.role === 'assistant' ? "SAI" : 'You'}
                  </span>
                </div>
              );
            })}
            {isLoading && (
              <div style={{ alignSelf: 'flex-start', display: 'flex', gap: '8px', alignItems: 'center', color: 'var(--accent-teal)', fontSize: '0.85rem' }}>
                <Loader2 size={16} className="animate-spin" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          <form 
            onSubmit={handleSendMessage}
            style={{
              padding: '20px',
              background: 'rgba(255, 255, 255, 0.02)',
              borderTop: '1px solid rgba(255, 255, 255, 0.05)',
              display: 'flex',
              gap: '12px'
            }}
          >
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question..."
              style={{
                flex: 1,
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '12px 16px',
                color: 'white',
                fontSize: '0.9rem',
                outline: 'none',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--accent-teal)'}
              onBlur={(e) => e.target.style.borderColor = 'rgba(255, 255, 255, 0.1)'}
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              style={{
                width: '46px',
                height: '46px',
                borderRadius: '12px',
                background: 'var(--accent-teal)',
                color: 'white',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                opacity: (!input.trim() || isLoading) ? 0.5 : 1,
                transition: 'transform 0.2s'
              }}
              className="hover-scale"
            >
              <Send size={20} />
            </button>
          </form>
        </>
      )}
    </div>
  );
};

export default ChatWidget;
