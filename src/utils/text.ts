/**
 * Normalizes Vietnamese text (removes diacritics and lowercases)
 * so Command Palette & real-time search match both "tiền" and "tien", "Hà Nội" and "hanoi".
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .trim();
}

export function matchesSearchQuery(query: string, fields: Array<string | undefined | null>): boolean {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);
  const haystack = normalizeText(fields.filter(Boolean).join(' '));

  // Allow compact place names such as "hanoi" for "Hà Nội".
  const compact = haystack.replace(/\s+/g, '');
  return tokens.every((token) => haystack.includes(token) || compact.includes(token));
}

export function formatRelativeDate(isoDate?: string): string {
  if (!isoDate) return 'Đang phát triển';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Gần đây';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function detectServerPlatform(url?: string): 'vercel' | 'render' | 'streamlit' | 'static' | 'none' {
  if (!url || !url.trim()) return 'none';
  const lower = url.toLowerCase();
  if (lower.includes('onrender.com') || lower.includes('render.com')) return 'render';
  if (lower.includes('vercel.app')) return 'vercel';
  if (lower.includes('streamlit.app')) return 'streamlit';
  return 'static';
}

export function hasValidLiveUrl(url?: string | null): boolean {
  if (!url || /\s/.test(url.trim())) return false;
  try {
    const parsed = new URL(url);
    return ['https:', 'http:'].includes(parsed.protocol) &&
      Boolean(parsed.hostname) && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

/**
 * Returns true only when the URL points to a specific repository or resource,
 * filtering out generic GitHub profile root URLs like https://github.com/Winter101006.
 */
export function isSpecificRepoUrl(url?: string | null): boolean {
  if (!hasValidLiveUrl(url)) return false;
  try {
    const parsed = new URL(url!.trim());
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    const segments = parsed.pathname.split('/').filter(Boolean);
    if (host === 'github.com' || host === 'gitlab.com' || host === 'bitbucket.org') {
      return segments.length >= 2;
    }
    return true;
  } catch {
    return false;
  }
}

export function normalizeEndpointUrl(url: string): string {
  try {
    const parsed = new URL(url.trim());
    const pathname = parsed.pathname.replace(/\/+$/, '') || '';
    return `${parsed.protocol}//${parsed.host.toLowerCase()}${pathname}${parsed.search}`;
  } catch {
    return url.trim().toLowerCase().replace(/\/+$/, '');
  }
}

export function formatCheckedTime(timestamp?: number): string {
  if (!timestamp) return '';
  const d = new Date(timestamp);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
