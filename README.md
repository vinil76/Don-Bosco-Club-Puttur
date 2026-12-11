# Don Bosco Club Puttur (Regd.) — website

Next.js 16 site with a built-in admin panel (traffic dashboard, visitor export, magazines, gallery albums, audios).

## Run with Docker

1. Copy `.env.example` to `.env` and set:
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters) — used to sign in at `/admin`
   - `AUTH_SECRET` — a long random string (32+ characters)
   - `COOKIE_SECURE=true` once the site is served over HTTPS
2. `docker compose up -d --build web`
3. Website: http://localhost:8080 · Admin: http://localhost:8080/admin

Uploads and visitor statistics are stored in the `donbosco-data` Docker volume (`/app/data`), so they
survive rebuilds — back this volume up on the server.

Development with hot reload: `docker compose --profile dev up dev` (http://localhost:3000).

## Notes

- `legacy-static/` is the first static HTML prototype, kept for reference.
- The Mai De Deus Church photo in the hero comes from a third-party website — get permission or replace it
  with a parish photo before going live.
- Phone number and contact email in `lib/content.ts` are placeholders to confirm with the club.
