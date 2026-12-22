import { themeCookie, type Theme } from './theme';

export function applyTheme(theme: Theme): void {
  const root = document.documentElement;
  // Colour transitions would make buttons lag behind the page, so pause them.
  root.classList.add('theme-switching');
  root.classList.remove('light', 'dark');
  root.classList.add(theme);
  // Reading layout applies the new colours before transitions come back.
  void root.offsetHeight;
  root.classList.remove('theme-switching');
  document.cookie = themeCookie(theme);
}
