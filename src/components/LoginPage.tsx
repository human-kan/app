import React, { useState } from 'react';
import { LogIn, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { AppUser } from '../users';
import Logo from './Logo';

interface LoginPageProps {
  onLogin: (user: AppUser) => void | Promise<void>;
  onBack: () => void;
  onSupportClick?: () => void;
  users: AppUser[];
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, onBack, onSupportClick, users }) => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    setTimeout(async () => {
      const user = users.find(u => u.id === id.trim() && u.password === password);
      if (user) {
        try {
          await onLogin(user);
        } catch (err) {
          console.error('[Login] Failed to load dashboard:', err);
          setError('Unable to load dashboard. Please try again.');
          setLoading(false);
        }
      } else {
        setError('Verification failed. Invalid ID or password.');
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div style={{
      minHeight: '100%',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      padding: '3rem 1.25rem 2.5rem',
      color: '#f8fafc',
      fontFamily: '"DM Sans", system-ui, sans-serif',
    }}>
      {/* Main Portal Container */}
      <div className="animate-fade-up" style={{
        width: '100%',
        maxWidth: '410px',
        padding: '2.5rem 2.25rem',
        borderRadius: '28px',
        position: 'relative',
        zIndex: 1,
        background: 'linear-gradient(144deg, rgb(106 88 81 / 24%), transparent 66%), rgb(38 30 29 / 56%)',
        backdropFilter: 'blur(4px) saturate(135%)',
        WebkitBackdropFilter: 'blur(4px) saturate(135%)',
        border: '1px solid rgb(255 236 212 / 24%)',
        boxShadow: 'inset 0 1px 1px rgb(255 242 225 / 38%), inset 0 -1px 1px rgb(11 6 5 / 34%), 0 28px 64px rgb(10 4 3 / 36%)',
      }}>
        {/* Subtle top hairline glow */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '50%',
          transform: 'translateX(-50%)',
          width: '48%',
          height: '1px',
          background: 'linear-gradient(to right, transparent, rgba(13, 148, 136, 0.55), transparent)',
        }} />

        {/* Branding Section */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem',
            padding: '6px',
            borderRadius: '18px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            background: 'rgba(255, 255, 255, 0.03)',
          }}>
            <Logo size={48} />
          </div>
          <h1 style={{ fontSize: '1.65rem', fontWeight: 900, letterSpacing: '-0.03em', marginBottom: '0.3rem', color: '#ffffff' }}>
            SAI
          </h1>
          <p style={{ color: 'rgba(255, 255, 255, 0.45)', fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
            Smthin&apos; Assistive Intelligence
          </p>
        </div>

        {/* Auth Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: '0.45rem' }}>
              Account Identity
            </label>
            <input
              id="login-id"
              type="text"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="e.g. account_admin"
              required
              autoComplete="username"
              style={{
                width: '100%',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: '12px',
                padding: '0.8rem 1rem',
                fontSize: '0.9rem',
                color: '#ffffff',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: '0.45rem' }}>
              Secret Key
            </label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                style={{
                  width: '100%',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '12px',
                  padding: '0.8rem 3.25rem 0.8rem 1rem',
                  fontSize: '0.9rem',
                  color: '#ffffff',
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(p => !p)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  borderRadius: '8px',
                  padding: '5px 7px',
                  color: 'rgba(255,255,255,0.55)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{
              fontSize: '0.82rem',
              color: '#fda4af',
              background: 'rgba(225, 29, 72, 0.12)',
              border: '1px solid rgba(225, 29, 72, 0.25)',
              padding: '0.75rem 0.9rem',
              borderRadius: '12px',
            }}>
              {error}
            </div>
          )}

          <button
            id="login-submit"
            type="submit"
            className="btn-primary"
            disabled={loading}
            style={{
              width: '100%',
              marginTop: '0.4rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              height: '48px',
              borderRadius: '12px',
              fontSize: '0.95rem',
              fontWeight: 700,
              boxShadow: '0 8px 24px -4px rgba(13, 148, 136, 0.4)',
            }}
          >
            {loading ? (
              <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
            ) : (
              <LogIn size={18} />
            )}
            {loading ? 'Authenticating...' : 'Access Dashboard'}
          </button>
        </form>

        {/* Footer links inside card */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.9rem', alignItems: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.68)', fontSize: '0.82rem' }}>
            New to SAI?{' '}
            <button
              type="button"
              onClick={() => alert("Contact hi@smthin.com for account provisioning.")}
              style={{
                background: 'none',
                border: 'none',
                color: '#8fd058',
                fontWeight: 700,
                cursor: 'pointer',
                padding: 0,
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              Request Access
            </button>
          </p>
          <button
            type="button"
            onClick={onBack}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '999px',
              padding: '7px 16px',
              color: 'rgba(255,255,255,0.72)',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <ArrowLeft size={14} /> Back to Home
          </button>
        </div>
      </div>

      <footer
        style={{
          marginTop: '1.5rem',
          textAlign: 'center',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem',
          padding: '8px 16px',
          borderRadius: '999px',
          background: 'rgba(20, 16, 15, 0.58)',
          border: '1px solid rgba(255, 236, 212, 0.14)',
          fontSize: '0.76rem',
          color: 'rgba(255, 255, 255, 0.78)',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <span>&copy; 2026 SAI: Smthin&apos; Assistive Intelligence</span>
        <span
          aria-hidden="true"
          style={{
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            backgroundColor: 'rgba(255, 255, 255, 0.42)',
          }}
        />
        <button
          type="button"
          onClick={() => {
            if (onSupportClick) {
              onSupportClick();
            } else {
              window.location.href = '/contact';
            }
          }}
          style={{
            background: 'none',
            border: 'none',
            padding: 0,
            color: '#8fd058',
            fontSize: 'inherit',
            fontWeight: 600,
            cursor: 'pointer',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          Support Portal
        </button>
      </footer>
    </div>
  );
};

export default LoginPage;
