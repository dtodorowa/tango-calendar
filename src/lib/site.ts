// Brand constants. The name is a proper noun and stays the same in every locale.
export const SITE = {
  regionMark: 'SaarLorLux+',
  name: 'Tango Calendar',
  fullName: 'SaarLorLux+ Tango Calendar',
  /** Link preview image in static/, rendered from scripts/social-card/card.html. */
  socialCard: { path: '/social-card.png', width: 1200, height: 630 }
} as const;

/** Published on the privacy page as the person responsible for the data. */
export const SITE_CONTACT = {
  name: 'Daniela Todorova',
  email: 'slay@tangokombinat.de'
} as const;
