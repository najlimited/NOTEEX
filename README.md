# NOteex

A text-first social platform by NAJIC. No demo accounts or seeded fake posts are included.

## Implemented in the current foundation

- Next.js application with a responsive member interface.
- Registration, password hashing, signed HTTP-only sessions and logout.
- Email verification flow using six-digit codes, resend cooldown and expiry.
- Forgot-password and single-use password-reset links.
- Login throttling after repeated incorrect credentials.
- Authenticator-based 2FA with one-time recovery codes.
- Neon PostgreSQL integration.
- Text posts, member search, follow/unfollow API, likes and comments API.
- Text stories with publisher-selected expiry and personal Story Archive.
- Private notebook entries and saved-post Text Books.
- One-to-one text messaging with delivery/read timestamps and block enforcement.
- Notifications, admin broadcasts, reports and audit logs.
- Profile editing and public/private visibility.
- Founder/admin logo upload; logo remains blank until the founder uploads the real asset.

## Required deployment configuration

Set these as Vercel environment variables (never commit values):
- `DATABASE_URL`
- `AUTH_SECRET` (at least 32 characters)
- `ADMIN_EMAILS`
- `RESEND_API_KEY`
- `RESEND_FROM_EMAIL` (must use a verified sender/domain in Resend)
- `APP_URL` (the canonical production URL)

## Database migration

The current `db/schema.sql` includes the initial schema and later additions for email verification, password reset, login throttling, 2FA recovery codes and founder-managed branding. If the initial schema was already applied, run the new additions at the end of the file in Neon SQL Editor before deploying the matching application to production.

## Still pending before public launch

- Apply and verify the latest schema additions in Neon.
- Add the Resend key and verified sender address, then test registration, verification, resend and password reset end to end.
- Upload the founder-provided real logo (no substitute logo is bundled).
- Complete end-to-end tests for every member and admin workflow, permissions and mobile layouts.
- Improve messenger beyond the current request/refresh flow: realtime delivery and offline queue/sync.
- Profile photo/media upload and push notifications.
- Group chat, voice/video calls, monetization/ads and the Android application are later phases.

A successful Vercel build alone does not mean these workflows have passed production testing.
