import React, { useState } from 'react';
import { LogIn, Eye, EyeOff, ArrowLeft, ChevronDown } from 'lucide-react';
import { AppUser } from '../users';
import Logo from './Logo';

interface LoginPageProps {
  onLogin: (user: AppUser) => void | Promise<void>;
  onBack: () => void;
  onSupportClick?: () => void;
  onRequestAccessClick?: () => void;
  users: AppUser[];
  onGoogleLogin?: () => void | Promise<void>;
  oauthLoading?: boolean;
  externalError?: string | null;
  onClearExternalError?: () => void;
}

const GoogleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#EA4335"
      d="M12 10.2v3.92h5.46c-.24 1.26-.96 2.32-2.04 3.04l3.3 2.56c1.92-1.78 3.03-4.39 3.03-7.49 0-.72-.06-1.42-.19-2.03H12z"
    />
    <path
      fill="#4285F4"
      d="M12 22c2.75 0 5.06-.91 6.75-2.48l-3.3-2.56c-.91.61-2.08.98-3.45.98-2.65 0-4.9-1.79-5.7-4.2H2.89v2.64C4.57 19.72 8.01 22 12 22z"
    />
    <path
      fill="#FBBC05"
      d="M6.3 13.74A5.99 5.99 0 0 1 5.98 12c0-.61.11-1.19.32-1.74V7.62H2.89A9.99 9.99 0 0 0 2 12c0 1.61.39 3.14 1.07 4.38l3.23-2.64z"
    />
    <path
      fill="#34A853"
      d="M12 6.06c1.5 0 2.84.52 3.9 1.53l2.92-2.92C17.05 3.02 14.74 2 12 2 8.01 2 4.57 4.28 2.89 7.62l3.41 2.64c.8-2.41 3.05-4.2 5.7-4.2z"
    />
  </svg>
);

const LoginPage: React.FC<LoginPageProps> = ({
  onLogin,
  onBack,
  onSupportClick,
  onRequestAccessClick,
  users,
  onGoogleLogin,
  oauthLoading = false,
  externalError = null,
  onClearExternalError,
}) => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleHover, setGoogleHover] = useState(false);
  const [isCredentialsOpen, setIsCredentialsOpen] = useState(!onGoogleLogin);
  const [credentialsToggleHover, setCredentialsToggleHover] = useState(false);

  const isBusy = loading || oauthLoading;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    onClearExternalError?.();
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

  const handleGoogleClick = () => {
    if (isBusy || !onGoogleLogin) return;
    setError('');
    onClearExternalError?.();
    onGoogleLogin();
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
        backdropFilter: 'blur(28.8px) saturate(135%)',
        WebkitBackdropFilter: 'blur(28.8px) saturate(135%)',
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
            gap: '14px',
            marginBottom: '0.55rem',
          }}>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '5px',
              borderRadius: '14px',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              background: 'rgba(255, 255, 255, 0.03)',
            }}>
              <Logo size={38} />
            </div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 900, letterSpacing: '-0.03em', lineHeight: 1, margin: 0, color: '#ffffff' }}>
              SAI
            </h1>
          </div>
          <p style={{ color: 'rgba(255, 255, 255, 0.45)', fontSize: '0.68rem', fontWeight: 600, letterSpacing: '0.16em', textTransform: 'uppercase' }}>
            Smthin&apos; Assistive Intelligence
          </p>
        </div>

        {/* Default Google Auth */}
        {onGoogleLogin && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            <button
              id="google-login-btn"
              type="button"
              onClick={handleGoogleClick}
              disabled={isBusy}
              onMouseEnter={() => setGoogleHover(true)}
              onMouseLeave={() => setGoogleHover(false)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                height: '48px',
                borderRadius: '12px',
                fontSize: '0.92rem',
                fontWeight: 650,
                color: '#ffffff',
                background: googleHover && !isBusy ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.06)',
                border: googleHover && !isBusy ? '1px solid rgba(255, 255, 255, 0.28)' : '1px solid rgba(255, 255, 255, 0.16)',
                cursor: isBusy ? 'not-allowed' : 'pointer',
                opacity: isBusy && !oauthLoading ? 0.65 : 1,
                transition: 'background 0.18s ease, border-color 0.18s ease, transform 0.18s ease',
              }}
            >
              {oauthLoading ? (
                <div style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
              ) : (
                <GoogleIcon />
              )}
              {oauthLoading ? 'Connecting to Google...' : 'Sign in with Google'}
            </button>

            {externalError && (
              <div style={{
                fontSize: '0.82rem',
                color: '#fda4af',
                background: 'rgba(225, 29, 72, 0.12)',
                border: '1px solid rgba(225, 29, 72, 0.25)',
                padding: '0.75rem 0.9rem',
                borderRadius: '12px',
              }}>
                {externalError}
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', margin: '0.25rem 0' }}>
              <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
              <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(255, 255, 255, 0.42)' }}>
                or
              </span>
              <div style={{ flex: 1, height: '1px', background: 'rgba(255, 255, 255, 0.1)' }} />
            </div>

            <button
              id="email-login-toggle"
              type="button"
              aria-expanded={isCredentialsOpen}
              aria-controls="credentials-login-panel"
              onClick={() => setIsCredentialsOpen(prev => !prev)}
              onMouseEnter={() => setCredentialsToggleHover(true)}
              onMouseLeave={() => setCredentialsToggleHover(false)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                borderRadius: '12px',
                fontSize: '0.84rem',
                fontWeight: 600,
                color: isCredentialsOpen ? '#ffffff' : 'rgba(255, 255, 255, 0.78)',
                background: isCredentialsOpen || credentialsToggleHover ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.03)',
                border: isCredentialsOpen || credentialsToggleHover ? '1px solid rgba(255, 255, 255, 0.16)' : '1px solid rgba(255, 255, 255, 0.1)',
                cursor: 'pointer',
                transition: 'background 0.18s ease, border-color 0.18s ease, color 0.18s ease',
              }}
            >
              <span>Sign in with Email &amp; Password</span>
              <ChevronDown
                size={16}
                style={{
                  color: 'rgba(255, 255, 255, 0.55)',
                  transform: isCredentialsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)',
                }}
              />
            </button>
          </div>
        )}

        {/* Auth Form (Dropdown) */}
        <div
          id="credentials-login-panel"
          aria-hidden={!isCredentialsOpen}
          style={{
            display: 'grid',
            gridTemplateRows: isCredentialsOpen ? '1fr' : '0fr',
            opacity: isCredentialsOpen ? 1 : 0,
            transition: 'grid-template-rows 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease',
          }}
        >
          <div style={{ overflow: 'hidden', visibility: isCredentialsOpen ? 'visible' : 'hidden', pointerEvents: isCredentialsOpen ? 'auto' : 'none' }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem', paddingTop: onGoogleLogin ? '1.1rem' : 0 }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.09em', marginBottom: '0.45rem' }}>
                  Account Identity
                </label>
                <input
                  id="login-id"
                  type="text"
                  value={id}
                  onChange={(e) => {
                    setId(e.target.value);
                    if (externalError) onClearExternalError?.();
                  }}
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
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (externalError) onClearExternalError?.();
                    }}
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
                disabled={isBusy}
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
          </div>
        </div>

        {/* Footer links inside card */}
        <div style={{ marginTop: '1.75rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255, 255, 255, 0.08)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '0.9rem', alignItems: 'center' }}>
          <p style={{ color: 'rgba(255,255,255,0.68)', fontSize: '0.82rem' }}>
            New to SAI?{' '}
            <button
              type="button"
              onClick={() => {
                onClearExternalError?.();
                if (onRequestAccessClick) {
                  onRequestAccessClick();
                } else {
                  window.location.href = '/book';
                }
              }}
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
            onClick={() => {
              onClearExternalError?.();
              onBack();
            }}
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
