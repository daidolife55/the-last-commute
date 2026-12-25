import { describe, expect, it } from 'vitest';
import thData from '../src/i18n/th.json';
import enData from '../src/i18n/en.json';
import { flattenKeys, formatThaiSafeHtml, setLocale, t } from '../src/i18n/i18n';
import { MASTER_PALETTE_HEX } from '../src/data/palette';

describe('M1 Foundation & Localization Checks', () => {
  it('enforces exact key parity between th.json and en.json', () => {
    const thKeys = flattenKeys(thData as Record<string, unknown>);
    const enKeys = flattenKeys(enData as Record<string, unknown>);
    expect(thKeys).toEqual(enKeys);
    expect(thKeys.length).toBeGreaterThan(0);
  });

  it('keeps master palette within 64 colours', () => {
    expect(MASTER_PALETTE_HEX.length).toBeLessThanOrEqual(64);
    expect(new Set(MASTER_PALETTE_HEX).size).toBe(MASTER_PALETTE_HEX.length);
  });

  it('segments Thai text safely with Intl.Segmenter word breaks', () => {
    setLocale('th');
    expect(t('game.title')).toBe('ลาออก');
    const html = formatThaiSafeHtml('วันนี้สมชายจะยื่นใบลาออกให้ได้!', 'th');
    expect(html).toContain('<wbr/>');
  });
});
