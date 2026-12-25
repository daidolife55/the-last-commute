import thData from './th.json';
import enData from './en.json';

export type Locale = 'th' | 'en';

type DictNode = string | { [key: string]: DictNode };

const DICTS: Record<Locale, Record<string, DictNode>> = {
  th: thData as Record<string, DictNode>,
  en: enData as Record<string, DictNode>
};

const STORAGE_KEY = 'tlc_locale_v1';

let currentLocale: Locale = (() => {
  try {
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (saved === 'en' || saved === 'th') return saved;
  } catch {
    // ignore storage errors in private mode
  }
  return 'th';
})();

const listeners = new Set<(locale: Locale) => void>();

export function getLocale(): Locale {
  return currentLocale;
}

export function setLocale(locale: Locale): void {
  currentLocale = locale;
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, locale);
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  } catch {
    // ignore
  }
  listeners.forEach((fn) => fn(locale));
}

export function toggleLocale(): Locale {
  const next: Locale = currentLocale === 'th' ? 'en' : 'th';
  setLocale(next);
  return next;
}

export function onLocaleChange(fn: (locale: Locale) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function lookup(dict: Record<string, DictNode>, key: string): string | undefined {
  const parts = key.split('.');
  let node: DictNode | undefined = dict;
  for (const part of parts) {
    if (node && typeof node === 'object' && part in node) {
      node = node[part];
    } else {
      return undefined;
    }
  }
  return typeof node === 'string' ? node : undefined;
}

export function t(key: string, vars?: Record<string, string | number>): string {
  const raw = lookup(DICTS[currentLocale], key) ?? lookup(DICTS.en, key) ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, k: string) => {
    const val = vars[k];
    return val !== undefined ? String(val) : `{${k}}`;
  });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

type SegmenterLike = {
  segment(input: string): Iterable<{ segment: string }>;
};

const thaiSegmenter: SegmenterLike | null = (() => {
  try {
    const IntlWithSeg = Intl as unknown as {
      Segmenter?: new (locale: string, opts: { granularity: 'word' }) => SegmenterLike;
    };
    if (typeof IntlWithSeg.Segmenter === 'function') {
      return new IntlWithSeg.Segmenter('th', { granularity: 'word' });
    }
  } catch {
    // fallback if Segmenter unavailable
  }
  return null;
})();

/**
 * Formats localized text into safe HTML with Thai word-break opportunities (<wbr>)
 * using Intl.Segmenter so Thai sentences never break mid-syllable or clip tone marks.
 */
export function formatThaiSafeHtml(text: string, locale: Locale = currentLocale): string {
  if (locale !== 'th' || !thaiSegmenter) {
    return escapeHtml(text).replace(/\n/g, '<br/>');
  }
  const lines = text.split('\n');
  return lines
    .map((line) => {
      const out: string[] = [];
      for (const part of thaiSegmenter.segment(line)) {
        const seg = part.segment;
        if (/^\s+$/.test(seg)) {
          out.push(escapeHtml(seg));
        } else {
          out.push(escapeHtml(seg) + '<wbr/>');
        }
      }
      return out.join('');
    })
    .join('<br/>');
}

export function flattenKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  const keys: string[] = [];
  for (const [k, v] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...flattenKeys(v as Record<string, unknown>, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}
