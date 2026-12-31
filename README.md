# NOteex
Text-first social platform foundation.

## Included
- Next.js application and responsive interface.
- Registration/login APIs with bcrypt password hashing and signed HTTP-only sessions.
- Neon PostgreSQL schema and connection helper.
- Real post feed and publishing API.
- Member search by username/display name.
- Text Story API with user-selected expiry (1, 6, 12, 24, 48 or 72 hours); expired stories remain queryable by their owner for archive use.
- Private My Text Book create/read API.

## Setup
1. Create a Neon PostgreSQL database and run `db/schema.sql`.
2. Copy `.env.example` to `.env.local`; set `DATABASE_URL` and a random `AUTH_SECRET` of at least 32 characters.
3. Run `npm install`, then `npm run dev`.

## Not yet complete
Story and notebook screens, profile editing, reactions/comments, real-time messenger, offline message queue/sync, and Google Drive backup are not complete. No demo accounts or seeded posts are included. Database environment variables are required for live data. Do not commit production secrets.