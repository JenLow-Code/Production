# JenLow Production — marketing milestone, 3 December 2026

React Native / Expo web and native application shell. Six navigation sections plus secondary À propos. Purple and warm gold; original animated musical line on Accueil. Empty states only: no fictional transactions or live commercial workflows.

## Local verification
```sh
cd frontend
npm install
npm run typecheck
npm run build
npm run web
# separately, from repository root
node --test api/production/worker.test.mjs
```

Versions follow Network's existing Expo stack; generate and commit the npm lockfile after dependency resolution. No test claim is made by this documentation.

## Authentication and deployment
Reuse the existing Supabase project (public client key only) and Core D1, through **ProductionSecurity**. No schema migration or second identity store. Supabase alone is insufficient: exchange the verified bearer, then validate the active Production identity/profile. No demo bypass. Core controls roles and server session inactivity. Production gateway only allows identity/exchange/activity/revoke. Never expose the private security worker or commit secrets.

Deploy gateway separately with its named service binding after tests. Canonical domain: api-production.jenlow.net. Frontend: production.jenlow.net (Cloudflare Pages, frontend root, npm run build, dist output). Add the exact web and native callback URLs to the existing Supabase allowlist without removing Network/Tools entries: https://production.jenlow.net/auth/callback and jenlowproduction://auth/callback; allow Pages preview callback only if needed. Google/email confirmation must be verified with a real test account; no user credentials in GitHub or logs.

Marketing acceptance: email login, server/profile verification, invalid credentials rejected, anonymous and wrong-product tokens rejected, six navigation entries, desktop/mobile layout, logout and refresh, Google callback if configured, reduced motion. Password reset and complete business functionality are deferred. No payment or commercial activation. The existing Network handwritten brand font is reused; the Production wordmark is purple. Visual acceptance remains separate from build checks.
