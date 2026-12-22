import { describe, it, expect } from 'vitest';
import { resolveTheme, themeCookie } from './theme';

describe('resolveTheme', () => {
  it('uses the cookie and falls back to light', () => {
    expect(resolveTheme('dark', '/')).toBe('dark');
    expect(resolveTheme('light', '/')).toBe('light');
    expect(resolveTheme(undefined, '/')).toBe('light');
    expect(resolveTheme('purple', '/')).toBe('light');
  });

  it('keeps the embed light', () => {
    expect(resolveTheme('dark', '/embed')).toBe('light');
    expect(resolveTheme('dark', '/embedded-events')).toBe('dark');
  });
});

describe('themeCookie', () => {
  it('applies to the whole site for a year', () => {
    expect(themeCookie('dark')).toBe('theme=dark; path=/; max-age=31536000; samesite=lax');
  });
});
