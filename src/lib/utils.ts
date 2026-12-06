import { Timestamp } from 'firebase/firestore';

export function formatLkr(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `Rs. ${safeAmount.toLocaleString('en-LK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatTimestamp(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') {
    return '—';
  }
  const date = ts.toDate();
  return date.toLocaleDateString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') {
    return '—';
  }
  const date = ts.toDate();
  return date.toLocaleString('en-LK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isSafeHttpUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.length > 500) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function generateSafeId(prefix = ''): string {
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  return prefix ? `${prefix}_${randomPart}` : randomPart;
}

const PROHIBITED_ENGAGEMENT_PATTERNS: RegExp[] = [
  /youtube\s*(view|views|like|likes|sub|subs|subscriber|subscribers|comment|comments|watch\s*time)/i,
  /(buy|paid|sell|boost|increase|fake)\s*(views|likes|followers|subscribers|comments|retweets|upvotes)/i,
  /(subscribe\s+to\s+channel|like\s+and\s+subscribe|watch\s+video\s+for\s+\d+\s+min)/i,
  /(instagram|tiktok|facebook|twitter|x\.com)\s*(follow|followers|likes|views|shares|comments)/i,
  /manipulat(e|ed|ing)\s*(social|engagement|algorithm|ranking)/i,
];

export function containsProhibitedEngagement(text: string): boolean {
  return PROHIBITED_ENGAGEMENT_PATTERNS.some((pattern) => pattern.test(text));
}

export function getFutureDateIso(daysAhead = 14): string {
  const date = new Date(Date.now() + daysAhead * 86400000);
  return date.toISOString().split('T')[0];
}

export function formatUserError(err: unknown, fallback: string): string {
  if (!(err instanceof Error) || !err.message) return fallback;
  let raw = err.message.trim();
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw) as { error?: unknown };
      if (typeof parsed.error === 'string' && parsed.error.trim()) {
        raw = parsed.error.trim();
      }
    } catch {
      // Keep original message if not valid JSON
    }
  }
  const lower = raw.toLowerCase();
  if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
    return 'Permission denied. Verify you are signed in with an active, authorized account for this action.';
  }
  if (lower.includes('the client is offline') || lower.includes('unavailable')) {
    return 'Unable to reach Cloud Firestore. Please check your internet connection and retry.';
  }
  if (lower.includes('popup-closed-by-user')) {
    return 'Google sign-in popup was closed before completion.';
  }
  return raw || fallback;
}

