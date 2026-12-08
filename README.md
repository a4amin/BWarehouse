# Bakhtar Online Warehouse

A responsive community donation warehouse for Bakhtar Community Organisation, designed around its navy, red and white branding. Built with Next.js App Router, React, TypeScript and a private PostgreSQL schema in Supabase. Hosted on Vercel.

## Account types

- **Receivers:** browse, filter, save items, request collection, view requests and cancel uncompleted requests.
- **Donors:** upload item photos, create or edit donations, confirm collection details and mark items collected.
- **SuperAdmin:** approve or return listings for changes, archive listings, view collection requests and receiver/donor accounts, and suspend or restore accounts.

Sign-in uses six-digit email codes delivered over Hostinger SMTP. SuperAdmin assignment is server-controlled by `SUPERADMIN_EMAILS`; it cannot be requested by public registration. Existing accounts keep their role on subsequent sign-ins. The configured first SuperAdmin is `bakhtar@zlink.com.au`.

**All listings are donations.** A request reserves an item, cancellation makes it available again, and completion marks it collected. The donor and receiver can see each other’s email after a request so they can coordinate collection.

## Development

Requires Node.js 22 and npm.

```sh
npm ci
cp .env.example .env.local
# Fill in local secrets without committing the file.
npm run db:migrate
npm run dev
```

Open `http://localhost:3000`. The homepage links to `/donate` for offering an item and `/receive` for browsing approved donations. `/receive?preview=1` is an explicitly labelled visual preview using sample items; sample records are never stored and cannot be requested or saved.

## Database

Use the Supabase **transaction pooler** connection string (port 6543), with `prepare: false`. Direct Supabase addresses can be IPv6-only. Connections verify the TLS certificate and hostname. Supply Supabase's official CA certificate through `DATABASE_CA` when needed; never disable certificate verification.

The numbered SQL files in `database/` create and update the isolated `warehouse` schema. Migrations preserve existing records and can be reapplied. Legacy listings with a price stay out of public browsing until the donor resubmits them as donations. It also creates/promotes the explicitly configured SuperAdmin emails. Changes to that allowlist do not automatically revoke an existing admin role; role removal must be performed deliberately in the database.

All data access is through server routes. The schema is not exposed through Supabase's Data API. RLS is enabled and `PUBLIC` schema/table privileges are revoked. The configured server database role must own this private schema or have the required privileges; no database key or connection string is sent to the browser.

Uploaded JPG/PNG/WebP images are decoded, rotated, resized and converted to WebP, stripping original metadata. Up to five photos per listing, each upload under 3 MB. Images are stored durably in PostgreSQL (not Vercel's ephemeral filesystem). For large inventories, migrate image bytes to object storage while preserving ownership checks. Unattached uploads older than a day are cleaned by the notification cron.

## Vercel

Connect GitHub repository `a4amin/BWarehouse` to the `bakhtar-warehouse` project. Production branch: `main`. Framework: Next.js. Node: 22.x. Build: `npm run build`. The repository has no tracked credentials.

Required production environment variables:

| Variable            | Purpose                                               |
| ------------------- | ----------------------------------------------------- |
| `DATABASE_URL`      | Supabase PostgreSQL pooler URL; secret                |
| `DATABASE_CA`       | Trusted PEM CA certificate, where required            |
| `AUTH_SECRET`       | Random secret of at least 32 characters; OTP HMAC     |
| `CRON_SECRET`       | Random secret for the notification retry endpoint     |
| `SMTP_HOST`         | `smtp.hostinger.com`                                  |
| `SMTP_PORT`         | `465`                                                 |
| `SMTP_USER`         | Sender mailbox                                        |
| `SMTP_PASSWORD`     | Mailbox password; secret                              |
| `SMTP_FROM`         | Sender display name and mailbox                       |
| `SUPERADMIN_EMAILS` | Comma-separated approved administrator emails; secret |
| `APP_URL`           | Canonical HTTPS production URL                        |

`npm run deploy:env` reads `.env.local` and saves only the explicit allowlist above to Vercel **production**. Sensitive values go over stdin, not command-line arguments or logs. It requires a signed-in Vercel CLI and a linked project. Preview environments intentionally do not inherit production database credentials; use a separate database and mailbox if enabling full preview functionality.

Run database migrations before deploying code that requires schema changes. `vercel.json` retries pending email notifications daily at 22:00 UTC, within the Hobby cron schedule. Normal transaction notifications send immediately through `next/server`'s `after()`; failures remain in the outbox and retry on the next transaction or daily cron, up to eight attempts. Monitor unsent notifications (`emailed_at is null`) when operating the site.

To add a Bakhtar subdomain, add the chosen hostname in Vercel Domains, apply the exact DNS records Vercel supplies, then update `APP_URL` and redeploy. The existing WordPress site at `bakhtar.org.au` is unchanged; link its Virtual Warehouse navigation item to the new app. Hosting the app under a WordPress path requires a reverse proxy and is not configured by this repository.

## Validation

```sh
npm run typecheck
npm test
npm run build
npm run check:services
# Optional full API exercise against the configured DB:
npm run test:integration
```

Unit/database tests use an isolated in-memory PostgreSQL instance (PGlite). They verify input validation, registration roles, OTP hashing, purchase transitions, reservation constraints, transaction rollback and database privacy.

The integration script launches a separate production server on port 3001, creates exact disposable test records, checks API authorisation, upload ownership, moderation, concurrent reservations, donation collection transitions, suspension, origin validation and OTP replay/attempt limits, then removes its own records. SMTP is redirected to a closed local port so test email is never delivered. Run this on a staging database where practical. It requires a successful production build and `.env.local`.

The GitHub Actions workflow runs type checking, isolated tests and a production build without production secrets. Vercel manages automatic deployment on pushes; the CI workflow itself does not apply migrations or gate Vercel deployments.

## Assets and operating notes

- Logo/icon: Bakhtar's existing website.
- Fonts: self-hosted DM Sans and Manrope from Google Fonts, with their open font licences in `public/fonts`.
- Editorial hero and explicitly labelled examples: Unsplash image URLs; real listings use only seller uploads.
- Account and collection request information is private to its owner/participants and SuperAdmin. Public listings display the donor’s supplied name, state, suburb and postcode. Collection addresses are private to request participants and SuperAdmin.
- Administrators should manage backups/retention in Supabase and periodically review delivery failures and database storage. Collection views return the most recent 200 records; account management returns the first 1,000 accounts. Add server-side pagination before exceeding those operational limits.
