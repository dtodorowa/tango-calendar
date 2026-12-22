import type { EventSummary } from '$lib/types';
import type { DashboardEvent } from './organizer';

/** What the event lists in the organizer area and on the moderation page show. */
export function toEventSummary({ entry, isHidden }: DashboardEvent): EventSummary {
  return {
    id: entry.series.id,
    status: isHidden ? 'hidden' : entry.series.status,
    title: entry.series.title,
    rrule: entry.series.rrule,
    firstDateKey: entry.series.dtstartLocal.slice(0, 10),
    categories: entry.series.categories,
    venue: `${entry.venue.name}, ${entry.venue.city}`,
    orgName: entry.org.name
  };
}
