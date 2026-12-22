// The save path shared by "new event" and "edit event".
import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { buildSchedule, readEventForm, type EventFormValues } from '$lib/event-form';
import type { ErrorCode } from '$lib/i18n/dashboard';
import type { EventStatus } from '$lib/types';
import { eventSchema, toFieldErrors, type FieldErrors } from '$lib/validation';
import { requireOrganizer } from './auth';
import { deeplApiKey } from './env';
import { geocode } from './geocode';
import { finishImageChange, prepareImage, readImageChange } from './media';
import { createVenue, getEditableEvent, listVenues, saveEvent, setEventPhoto } from './organizer';
import { textsToStore } from './translate';

export interface EventFormFailure {
  values: EventFormValues;
  errors: FieldErrors;
  formError?: ErrorCode;
}

function failure(
  status: number,
  values: EventFormValues,
  errors: FieldErrors,
  formError?: ErrorCode
) {
  return fail(status, { values, errors, formError } satisfies EventFormFailure);
}

export async function saveEventAction(event: RequestEvent, eventId: string | null) {
  const { client, orgIds, isModerator } = await requireOrganizer(event.locals, event.url);
  const form = await event.request.formData();
  const values = readEventForm(form);

  const parsed = eventSchema.safeParse(values);
  if (!parsed.success) return failure(400, values, toFieldErrors(parsed.error));
  const input = parsed.data;

  let existingRrule: string | null = null;
  let previousPhoto: string | null = null;
  let status: EventStatus = input.publish ? 'published' : 'draft';
  let isModerating = false;
  if (eventId) {
    const existing = await getEditableEvent(client, eventId, { orgIds, isModerator });
    if (!existing) return failure(404, values, {}, 'generic');
    existingRrule = existing.entry.series.rrule;
    isModerating = !orgIds.includes(existing.entry.series.orgId);
    if (isModerating) {
      if (input.orgId !== existing.entry.series.orgId) return failure(403, values, {}, 'generic');
      status = existing.entry.series.status;
    }
    // Moving the event to another org would strand the photo in the old org's folder.
    else if (existing.entry.series.orgId === input.orgId) previousPhoto = existing.heroPhotoKey;
  }

  if (!isModerating && !orgIds.includes(input.orgId)) return failure(403, values, {}, 'generic');

  const scheduled = buildSchedule(input, existingRrule);
  if ('error' in scheduled) return failure(400, values, { [scheduled.field]: scheduled.error });

  let venueId = input.venueId;
  if (input.venueMode === 'new') {
    const found = await geocode(
      `${input.venueAddress}, ${input.venueCity}`,
      event.fetch,
      input.venueCountry
    );
    if (!found) return failure(400, values, { venueAddress: 'addressNotFound' });
    venueId = await createVenue(client, {
      orgId: input.orgId,
      name: input.venueName,
      address: `${input.venueAddress}, ${input.venueCity}`,
      city: input.venueCity,
      country: input.venueCountry,
      lat: found.lat,
      lng: found.lng
    });
  } else {
    const venues = await listVenues(client, [input.orgId]);
    if (!venues.some((venue) => venue.id === venueId)) {
      return failure(400, values, { venueId: 'required' });
    }
  }

  const photoChange = readImageChange(form, 'photo');
  if (isModerating && photoChange.kind === 'replace') return failure(403, values, {}, 'generic');
  // A moderator's removal goes through saveEvent, together with their note.
  const photo = isModerating ? {} : await prepareImage(client, input.orgId, 'events', photoChange);
  if ('error' in photo) return failure(400, values, { photo: photo.error });

  const { texts, failed: translationFailed } = await textsToStore(
    input,
    deeplApiKey ? { apiKey: deeplApiKey, fetchFn: event.fetch } : null
  );

  let savedId: string;
  try {
    savedId = await saveEvent(client, eventId, {
      orgId: input.orgId,
      venueId,
      categories: input.categories,
      tags: input.tags,
      status,
      rrule: scheduled.schedule.rrule,
      dtstartLocal: scheduled.schedule.dtstartLocal,
      durationMinutes: scheduled.schedule.durationMinutes,
      priceKind: input.priceKind,
      priceAmount: input.priceKind === 'fixed' ? input.priceAmount : null,
      sourceLang: input.sourceLang,
      translations: texts,
      removePhoto: isModerating && photoChange.kind === 'remove',
      note: isModerating ? String(form.get('moderationNote') ?? '') : ''
    });
  } catch {
    await finishImageChange(client, 'events', photo, null, false);
    return failure(500, values, {}, 'generic');
  }

  const outcome = new URLSearchParams({ saved: '1' });
  if (translationFailed) outcome.set('translationFailed', '1');

  if (photo.key !== undefined) {
    try {
      await setEventPhoto(client, savedId, photo.key);
      await finishImageChange(client, 'events', photo, previousPhoto, true);
    } catch {
      await finishImageChange(client, 'events', photo, null, false);
      outcome.set('photoFailed', '1');
    }
  }

  redirect(303, `/dashboard/events/${savedId}?${outcome}`);
}
