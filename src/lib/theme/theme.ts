export type Theme = 'light' | 'dark';

export const THEME_COOKIE = 'theme';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

/** The embed stays light: it must look the same on every host page. */
export function resolveTheme(cookieTheme: string | undefined, pathname: string): Theme {
  const isEmbed = pathname === '/embed' || pathname.startsWith('/embed/');
  return cookieTheme === 'dark' && !isEmbed ? 'dark' : 'light';
}

export function themeCookie(theme: Theme): string {
  return `${THEME_COOKIE}=${theme}; path=/; max-age=${ONE_YEAR_SECONDS}; samesite=lax`;
}
