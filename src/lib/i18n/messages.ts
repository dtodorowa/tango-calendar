// UI chrome copy, one entry per locale. Event content (titles, descriptions)
// is data and lives with the events, not here. No em dashes in any string.

import type { DateRange } from '$lib/date-range';
import type { Category, Locale, Tag } from '$lib/types';

export interface Messages {
  siteDescription: string;
  searchPlaceholder: string;
  searchLabel: string;
  views: { list: string; calendar: string; map: string };
  viewSwitcherLabel: string;
  today: string;
  previousMonth: string;
  nextMonth: string;
  chooseMonth: string;
  previousYear: string;
  nextYear: string;
  filters: string;
  whatToDo: string;
  categories: Record<Category, string>;
  categoryLegendOther: string;
  organizers: string;
  allOrganizers: string;
  byOrganizer: (name: string) => string;
  where: string;
  allCities: string;
  price: string;
  free: string;
  donation: string;
  priceUpTo: (max: number) => string;
  moreFilters: string;
  tags: Record<Tag, string>;
  resetFilters: string;
  removeFilter: (label: string) => string;
  searchedUntil: (date: string) => string;
  showEvents: (count: number) => string;
  eventCount: (count: number) => string;
  noEvents: string;
  noEventsHint: string;
  alsoOn: string;
  viewDetails: string;
  close: string;
  openFilters: string;
  language: string;
  darkMode: string;
  backToCalendar: string;
  upcomingDates: string;
  noUpcomingDates: string;
  upcomingEvents: string;
  noUpcomingEvents: string;
  organizerDescription: (name: string) => string;
  addToCalendar: string;
  subscribe: string;
  organizer: string;
  venue: string;
  contactEmail: string;
  contactPhone: string;
  contactWebsite: string;
  openInMap: string;
  mapLabel: string;
  selectDay: (day: string) => string;
  eventsOnDay: (day: string) => string;
  allDays: string;
  dayStripLabel: string;
  dateRangeLabel: string;
  dateRanges: Record<DateRange, string>;
  seeMonth: (month: string) => string;
  moreEvents: (count: number) => string;
  footerNote: string;
  forOrganizers: string;
  privacy: string;
}

const de: Messages = {
  siteDescription:
    'Milongas, Prácticas, Workshops und Festivals in Saarland, Lothringen, Luxemburg und Umgebung.',
  searchPlaceholder: 'Events, Orte suchen…',
  searchLabel: 'Suche',
  views: { list: 'Liste', calendar: 'Kalender', map: 'Karte' },
  viewSwitcherLabel: 'Ansicht',
  today: 'Heute',
  previousMonth: 'Vorheriger Monat',
  nextMonth: 'Nächster Monat',
  chooseMonth: 'Monat wählen',
  previousYear: 'Vorheriges Jahr',
  nextYear: 'Nächstes Jahr',
  filters: 'Filter',
  whatToDo: 'Was möchtest du machen?',
  categories: {
    milonga: 'Milonga',
    practica: 'Práctica',
    workshop: 'Kurs / Workshop',
    festival: 'Festival',
    show: 'Show',
    cafe: 'Café',
    hangout: 'Treff',
    encuentro: 'Encuentro / Marathon'
  },
  categoryLegendOther: 'Sonstiges',
  organizers: 'Veranstalter',
  allOrganizers: 'Alle Veranstalter',
  byOrganizer: (name) => `von ${name}`,
  where: 'Wo?',
  allCities: 'Alle Orte',
  price: 'Preis',
  free: 'Frei',
  donation: 'Spende',
  priceUpTo: (max) => (max === 0 ? 'Frei / Spende' : `Bis ${max} €`),
  moreFilters: 'Weitere Filter',
  tags: {
    'open-air': 'Open Air',
    'beginner-friendly': 'Einsteigerfreundlich',
    'live-music': 'Live-Musik',
    'with-workshop': 'Mit Workshop'
  },
  resetFilters: 'Filter zurücksetzen',
  removeFilter: (label) => `Filter „${label}“ entfernen`,
  searchedUntil: (date) => `in der Suche bis ${date}`,
  showEvents: (count) => (count === 1 ? '1 Event anzeigen' : `${count} Events anzeigen`),
  eventCount: (count) => (count === 1 ? '1 Event' : `${count} Events`),
  noEvents: 'Keine Events gefunden',
  noEventsHint: 'Probier einen anderen Monat oder weniger Filter.',
  alsoOn: 'Auch am',
  viewDetails: 'Details ansehen',
  close: 'Schließen',
  openFilters: 'Filter öffnen',
  language: 'Sprache',
  darkMode: 'Dunkles Design',
  backToCalendar: 'Zurück zum Kalender',
  upcomingDates: 'Nächste Termine',
  noUpcomingDates: 'Keine weiteren Termine in den nächsten Wochen.',
  upcomingEvents: 'Kommende Events',
  noUpcomingEvents: 'Gerade sind keine Events geplant. Schau bald wieder vorbei.',
  organizerDescription: (name) => `Tango-Events von ${name}: Milongas, Kurse und mehr.`,
  addToCalendar: 'Zum Kalender hinzufügen',
  subscribe: 'Kalender abonnieren',
  organizer: 'Veranstalter',
  venue: 'Ort',
  contactEmail: 'E-Mail',
  contactPhone: 'Telefon',
  contactWebsite: 'Website',
  openInMap: 'In Google Maps öffnen',
  mapLabel: 'Karte der Veranstaltungsorte',
  selectDay: (day) => `${day} auswählen`,
  eventsOnDay: (day) => `Events am ${day}`,
  allDays: 'Alle Tage',
  dayStripLabel: 'Tag wählen',
  dateRangeLabel: 'Zeitraum',
  dateRanges: { today: 'Heute', weekend: 'Dieses Wochenende', week: 'Nächste 7 Tage' },
  seeMonth: (month) => `Weiter zu ${month}`,
  moreEvents: (count) => `+${count} weitere`,
  footerNote: 'Ein Community-Kalender für die Tangoszene in der Großregion.',
  forOrganizers: 'Für Veranstalter',
  privacy: 'Datenschutz'
};

const en: Messages = {
  siteDescription:
    'Milongas, prácticas, workshops and festivals across Saarland, Lorraine, Luxembourg and around.',
  searchPlaceholder: 'Search events, venues, cities…',
  searchLabel: 'Search',
  views: { list: 'List', calendar: 'Calendar', map: 'Map' },
  viewSwitcherLabel: 'View',
  today: 'Today',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  chooseMonth: 'Choose month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  filters: 'Filters',
  whatToDo: 'What do you want to do?',
  categories: {
    milonga: 'Milonga',
    practica: 'Práctica',
    workshop: 'Class / Workshop',
    festival: 'Festival',
    show: 'Show',
    cafe: 'Café',
    hangout: 'Hangout',
    encuentro: 'Encuentro / Marathon'
  },
  categoryLegendOther: 'Other',
  organizers: 'Organizers',
  allOrganizers: 'All organizers',
  byOrganizer: (name) => `by ${name}`,
  where: 'Where?',
  allCities: 'All cities',
  price: 'Price',
  free: 'Free',
  donation: 'Donation',
  priceUpTo: (max) => (max === 0 ? 'Free / donation' : `Up to €${max}`),
  moreFilters: 'More filters',
  tags: {
    'open-air': 'Open air',
    'beginner-friendly': 'Beginner friendly',
    'live-music': 'Live music',
    'with-workshop': 'With workshop'
  },
  resetFilters: 'Reset filters',
  removeFilter: (label) => `Remove filter: ${label}`,
  searchedUntil: (date) => `found up to ${date}`,
  showEvents: (count) => (count === 1 ? 'Show 1 event' : `Show ${count} events`),
  eventCount: (count) => (count === 1 ? '1 event' : `${count} events`),
  noEvents: 'No events found',
  noEventsHint: 'Try another month or fewer filters.',
  alsoOn: 'Also on',
  viewDetails: 'View event details',
  close: 'Close',
  openFilters: 'Open filters',
  language: 'Language',
  darkMode: 'Dark mode',
  backToCalendar: 'Back to calendar',
  upcomingDates: 'Upcoming dates',
  noUpcomingDates: 'No more dates in the coming weeks.',
  upcomingEvents: 'Upcoming events',
  noUpcomingEvents: 'Nothing scheduled right now. Check back soon.',
  organizerDescription: (name) => `Tango events by ${name}: milongas, classes and more.`,
  addToCalendar: 'Add to calendar',
  subscribe: 'Subscribe to calendar',
  organizer: 'Organizer',
  venue: 'Venue',
  contactEmail: 'Email',
  contactPhone: 'Phone',
  contactWebsite: 'Website',
  openInMap: 'Open in Google Maps',
  mapLabel: 'Map of venues',
  selectDay: (day) => `Select ${day}`,
  eventsOnDay: (day) => `Events on ${day}`,
  allDays: 'All days',
  dayStripLabel: 'Choose a day',
  dateRangeLabel: 'Date range',
  dateRanges: { today: 'Today', weekend: 'This weekend', week: 'Next 7 days' },
  seeMonth: (month) => `See ${month}`,
  moreEvents: (count) => `+${count} more`,
  footerNote: 'A community calendar for the tango scene in the Greater Region.',
  forOrganizers: 'For organizers',
  privacy: 'Privacy'
};

const fr: Messages = {
  siteDescription:
    'Milongas, prácticas, ateliers et festivals en Sarre, Lorraine, au Luxembourg et alentours.',
  searchPlaceholder: 'Événements, lieux…',
  searchLabel: 'Recherche',
  views: { list: 'Liste', calendar: 'Calendrier', map: 'Carte' },
  viewSwitcherLabel: 'Affichage',
  today: 'Aujourd’hui',
  previousMonth: 'Mois précédent',
  nextMonth: 'Mois suivant',
  chooseMonth: 'Choisir un mois',
  previousYear: 'Année précédente',
  nextYear: 'Année suivante',
  filters: 'Filtres',
  whatToDo: 'Qu’as-tu envie de faire ?',
  categories: {
    milonga: 'Milonga',
    practica: 'Práctica',
    workshop: 'Cours / Atelier',
    festival: 'Festival',
    show: 'Spectacle',
    cafe: 'Café',
    hangout: 'Rencontre',
    encuentro: 'Encuentro / Marathon'
  },
  categoryLegendOther: 'Autre',
  organizers: 'Organisateurs',
  allOrganizers: 'Tous les organisateurs',
  byOrganizer: (name) => `par ${name}`,
  where: 'Où ?',
  allCities: 'Toutes les villes',
  price: 'Prix',
  free: 'Gratuit',
  donation: 'Au chapeau',
  priceUpTo: (max) => (max === 0 ? 'Gratuit / au chapeau' : `Jusqu’à ${max} €`),
  moreFilters: 'Plus de filtres',
  tags: {
    'open-air': 'En plein air',
    'beginner-friendly': 'Débutants bienvenus',
    'live-music': 'Musique live',
    'with-workshop': 'Avec atelier'
  },
  resetFilters: 'Réinitialiser les filtres',
  removeFilter: (label) => `Retirer le filtre : ${label}`,
  searchedUntil: (date) => `trouvés jusqu’au ${date}`,
  showEvents: (count) => (count === 1 ? 'Afficher 1 événement' : `Afficher ${count} événements`),
  eventCount: (count) => (count === 1 ? '1 événement' : `${count} événements`),
  noEvents: 'Aucun événement trouvé',
  noEventsHint: 'Essaie un autre mois ou moins de filtres.',
  alsoOn: 'Aussi le',
  viewDetails: 'Voir les détails',
  close: 'Fermer',
  openFilters: 'Ouvrir les filtres',
  language: 'Langue',
  darkMode: 'Mode sombre',
  backToCalendar: 'Retour au calendrier',
  upcomingDates: 'Prochaines dates',
  noUpcomingDates: 'Pas d’autres dates dans les semaines à venir.',
  upcomingEvents: 'Événements à venir',
  noUpcomingEvents: 'Rien de prévu pour le moment. Revenez bientôt.',
  organizerDescription: (name) => `Événements de tango par ${name} : milongas, cours et plus.`,
  addToCalendar: 'Ajouter au calendrier',
  subscribe: 'S’abonner au calendrier',
  organizer: 'Organisateur',
  venue: 'Lieu',
  contactEmail: 'E-mail',
  contactPhone: 'Téléphone',
  contactWebsite: 'Site web',
  openInMap: 'Ouvrir dans Google Maps',
  mapLabel: 'Carte des lieux',
  selectDay: (day) => `Choisir le ${day}`,
  eventsOnDay: (day) => `Événements du ${day}`,
  allDays: 'Tous les jours',
  dayStripLabel: 'Choisir un jour',
  dateRangeLabel: 'Période',
  dateRanges: { today: 'Aujourd’hui', weekend: 'Ce week-end', week: '7 prochains jours' },
  seeMonth: (month) => `Voir ${month}`,
  moreEvents: (count) => `+${count} autres`,
  footerNote: 'Un calendrier communautaire pour la scène tango de la Grande Région.',
  forOrganizers: 'Organisateurs',
  privacy: 'Confidentialité'
};

export const messages: Record<Locale, Messages> = { de, en, fr };

export const LOCALE_NAMES: Record<Locale, string> = {
  de: 'Deutsch',
  en: 'English',
  fr: 'Français'
};
