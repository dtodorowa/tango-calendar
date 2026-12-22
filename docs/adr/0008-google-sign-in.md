---
name: adr-0008-google-sign-in
description: Google sign-in is offered as an option next to the email link; Facebook is not
metadata:
  type: reference
---

# ADR-0008: Optional Google sign-in

**Status:** Accepted
**Date:** 2026-12-22

## Context

Organizers sign in with an emailed link. Google sign-in saves them the trip to
their inbox. AGENTS.md requires an ADR before adding a US-based data processor, and
Google may process sign-in data in the USA.

## Decision

Offer Google through Supabase Auth, next to the email link.

- The email link stays, so nobody needs a Google account.
- We request only the basic profile: name, email address, picture and account ID.
- The login page loads nothing from Google. Data goes there only after someone
  presses the button.
- The privacy page describes the exchange.
- `PUBLIC_GOOGLE_LOGIN=true` shows the button. It stays off until the Google client
  and the Supabase provider are set up.

## Alternatives

- **Email link only:** no extra provider, but slower for people who sign in often.
- **Facebook:** needs a Meta developer app and a data deletion process, and accounts
  can lack an email address. Left out until organizers ask for it.

## Consequences

- Supabase links a Google login to an existing account when the verified email
  matches. A different address creates a separate account.
- Someone has to own the Google Cloud project and keep its client secret in Supabase.
