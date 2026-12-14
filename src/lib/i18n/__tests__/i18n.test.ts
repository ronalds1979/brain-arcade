import { describe, expect, it } from 'vitest';
import { detectInitialLocale, dictionaries, interpolate } from '../index';
import { MANUAL_CONTENT } from '../manualContent';

function flattenKeys(
  obj: Record<string, unknown>,
  prefix = ''
): Array<{ path: string; value: string }> {
  const entries: Array<{ path: string; value: string }> = [];
  for (const [key, val] of Object.entries(obj)) {
    const nextPath = prefix ? `${prefix}.${key}` : key;
    if (typeof val === 'string') {
      entries.push({ path: nextPath, value: val });
    } else if (val && typeof val === 'object') {
      entries.push(...flattenKeys(val as Record<string, unknown>, nextPath));
    }
  }
  return entries;
}

function extractPlaceholders(text: string): string[] {
  const matches = text.match(/\{([a-zA-Z0-9_]+)\}/g) ?? [];
  return [...matches].sort();
}

describe('i18n dictionaries & helpers', () => {
  const enEntries = flattenKeys(dictionaries['en-US'] as unknown as Record<string, unknown>);
  const esEntries = flattenKeys(dictionaries['es-ES'] as unknown as Record<string, unknown>);
  const ptEntries = flattenKeys(dictionaries['pt-BR'] as unknown as Record<string, unknown>);

  it('has identical key paths and non-empty strings across en-US, es-ES, and pt-BR', () => {
    const enPaths = enEntries.map((e) => e.path);
    const esPaths = esEntries.map((e) => e.path);
    const ptPaths = ptEntries.map((e) => e.path);

    expect(esPaths).toEqual(enPaths);
    expect(ptPaths).toEqual(enPaths);

    for (const entry of [...enEntries, ...esEntries, ...ptEntries]) {
      expect(entry.value.trim().length, `Empty value at ${entry.path}`).toBeGreaterThan(0);
    }
  });

  it('preserves all {placeholder} tokens identically across all locales', () => {
    const esMap = new Map(esEntries.map((e) => [e.path, e.value]));
    const ptMap = new Map(ptEntries.map((e) => [e.path, e.value]));

    for (const { path, value } of enEntries) {
      const expectedTokens = extractPlaceholders(value);
      expect(
        extractPlaceholders(esMap.get(path) ?? ''),
        `Placeholder mismatch in es-ES at ${path}`
      ).toEqual(expectedTokens);
      expect(
        extractPlaceholders(ptMap.get(path) ?? ''),
        `Placeholder mismatch in pt-BR at ${path}`
      ).toEqual(expectedTokens);
    }
  });

  it('detects initial locale and interpolates parameters accurately', () => {
    expect(detectInitialLocale('en-US')).toBe('en-US');
    expect(detectInitialLocale('es-ES')).toBe('es-ES');
    expect(detectInitialLocale('es-MX')).toBe('es-ES');
    expect(detectInitialLocale('pt-BR')).toBe('pt-BR');
    expect(detectInitialLocale('pt')).toBe('pt-BR');
    expect(detectInitialLocale('fr-FR')).toBe('en-US');
    expect(detectInitialLocale(undefined)).toBe('en-US');

    expect(interpolate('Question {current} of {total}', { current: 2, total: 10 })).toBe(
      'Question 2 of 10'
    );
    expect(interpolate('No params here')).toBe('No params here');
  });

  it('provides complete localized manual content with matching structure across en-US, es-ES, and pt-BR', () => {
    const en = MANUAL_CONTENT['en-US'];
    const es = MANUAL_CONTENT['es-ES'];
    const pt = MANUAL_CONTENT['pt-BR'];

    for (const [locale, content] of [
      ['en-US', en],
      ['es-ES', es],
      ['pt-BR', pt],
    ] as const) {
      expect(content.title.trim().length, `Missing manual title for ${locale}`).toBeGreaterThan(0);
      expect(
        content.urls.entries.some((u) => u.displayUrl === 'https://brain-arcade-lake.vercel.app'),
        `Missing live home URL in ${locale}`
      ).toBe(true);
      expect(
        content.urls.entries.some((u) => u.displayUrl === 'https://brain-arcade-lake.vercel.app/manual'),
        `Missing live manual URL in ${locale}`
      ).toBe(true);
      expect(content.urls.entries).toHaveLength(en.urls.entries.length);
      expect(content.install.platforms).toHaveLength(en.install.platforms.length);
      expect(content.play.modes).toHaveLength(en.play.modes.length);
      expect(content.host.pacingModes).toHaveLength(en.host.pacingModes.length);
      expect(content.accessibility.items).toHaveLength(en.accessibility.items.length);
      expect(content.shortcuts.keys).toHaveLength(en.shortcuts.keys.length);
      expect(content.faq.items).toHaveLength(en.faq.items.length);
    }
  });
});
