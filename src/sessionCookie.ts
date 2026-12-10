import { AppUser } from './users';

export type AuthMethod = 'credentials' | 'google';

export type SessionCookieUser = Omit<AppUser, 'password' | 'internalNotes'>;

export interface SessionCookiePayload {
  userId: string;
  authMethod: AuthMethod;
  expiresAt: number;
  user?: SessionCookieUser;
}

export interface ParsedSessionCookie {
  userId: string;
  authMethod: AuthMethod;
  expiresAt: number;
  user: AppUser | null;
}

const SESSION_COOKIE_NAME = 'sai_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const MAX_COOKIE_ENCODED_LENGTH = 3800;

function buildCookieAttributes(maxAgeSeconds: number): string {
  const parts = [
    'path=/',
    `max-age=${maxAgeSeconds}`,
    'SameSite=Lax',
  ];
  if (typeof window !== 'undefined' && window.location.protocol === 'https:') {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function sanitizeUserForCookie(user: AppUser): SessionCookieUser {
  const { password: _password, internalNotes: _internalNotes, ...safeUser } = user;
  return safeUser;
}

function hydrateUserFromCookie(safeUser: unknown): AppUser | null {
  if (!safeUser || typeof safeUser !== 'object') return null;
  const candidate = safeUser as Partial<SessionCookieUser>;
  if (typeof candidate.id !== 'string' || !candidate.id.trim()) return null;
  if (candidate.role !== 'admin' && candidate.role !== 'superadmin') return null;

  return {
    id: candidate.id,
    password: '',
    email: typeof candidate.email === 'string' ? candidate.email : '',
    practiceName: typeof candidate.practiceName === 'string' ? candidate.practiceName : '',
    ownerName: typeof candidate.ownerName === 'string' ? candidate.ownerName : '',
    phone: typeof candidate.phone === 'string' ? candidate.phone : '',
    role: candidate.role,
    vapiAssistantId: typeof candidate.vapiAssistantId === 'string' ? candidate.vapiAssistantId : '',
    displayName: typeof candidate.displayName === 'string' ? candidate.displayName : '',
    onboardedAt: typeof candidate.onboardedAt === 'string' ? candidate.onboardedAt : '',
    lastPaymentAt: typeof candidate.lastPaymentAt === 'string' ? candidate.lastPaymentAt : null,
    internalNotes: '',
    crmStatus:
      candidate.crmStatus === 'New' ||
      candidate.crmStatus === 'Healthy' ||
      candidate.crmStatus === 'Stagnant' ||
      candidate.crmStatus === 'Churned'
        ? candidate.crmStatus
        : 'New',
    lastContactedAt: typeof candidate.lastContactedAt === 'string' ? candidate.lastContactedAt : null,
    permissions: candidate.permissions || { sms: true, analytics: true, afterHours: true },
    googleSheetUrl: typeof candidate.googleSheetUrl === 'string' ? candidate.googleSheetUrl : undefined,
    avgClientValue: typeof candidate.avgClientValue === 'string' ? candidate.avgClientValue : undefined,
  };
}

export function setSessionCookie(user: AppUser, authMethod: AuthMethod): void {
  if (typeof document === 'undefined') return;
  const expiresAt = Date.now() + SESSION_TTL_SECONDS * 1000;
  const fullPayload: SessionCookiePayload = {
    userId: user.id,
    authMethod,
    expiresAt,
    user: sanitizeUserForCookie(user),
  };

  let encoded = encodeURIComponent(JSON.stringify(fullPayload));
  if (encoded.length > MAX_COOKIE_ENCODED_LENGTH) {
    const minimalPayload: SessionCookiePayload = {
      userId: user.id,
      authMethod,
      expiresAt,
    };
    encoded = encodeURIComponent(JSON.stringify(minimalPayload));
  }

  document.cookie = `${SESSION_COOKIE_NAME}=${encoded}; ${buildCookieAttributes(SESSION_TTL_SECONDS)}`;
}

export function clearSessionCookie(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${SESSION_COOKIE_NAME}=; ${buildCookieAttributes(0)}`;
}

export function readSessionCookie(): ParsedSessionCookie | null {
  if (typeof document === 'undefined') return null;
  try {
    const cookies = document.cookie ? document.cookie.split(';').map((c) => c.trim()) : [];
    const prefix = `${SESSION_COOKIE_NAME}=`;
    const match = cookies.find((c) => c.startsWith(prefix));
    if (!match) return null;

    const raw = decodeURIComponent(match.slice(prefix.length));
    const parsed = JSON.parse(raw) as Partial<SessionCookiePayload>;
    if (
      !parsed ||
      typeof parsed.userId !== 'string' ||
      !parsed.userId.trim() ||
      (parsed.authMethod !== 'credentials' && parsed.authMethod !== 'google') ||
      typeof parsed.expiresAt !== 'number'
    ) {
      clearSessionCookie();
      return null;
    }

    if (Date.now() >= parsed.expiresAt) {
      clearSessionCookie();
      return null;
    }

    return {
      userId: parsed.userId,
      authMethod: parsed.authMethod,
      expiresAt: parsed.expiresAt,
      user: hydrateUserFromCookie(parsed.user),
    };
  } catch {
    clearSessionCookie();
    return null;
  }
}
