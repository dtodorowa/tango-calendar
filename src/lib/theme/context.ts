import { getContext, setContext } from 'svelte';
import type { Theme } from './theme';

const KEY = Symbol('theme');

export interface ThemeContext {
  readonly theme: Theme;
  toggle: () => void;
}

export function setThemeContext(context: ThemeContext): void {
  setContext<ThemeContext>(KEY, context);
}

export function getThemeContext(): ThemeContext {
  return getContext<ThemeContext>(KEY);
}
