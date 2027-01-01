# Verification record — Thaimora

## 2026-12-25 · PhuketLens preview

The static [Thaimora preview](https://thaimora-preview.vercel.app/) uses deployment `dpl_EBNPW8LUrjcUgvfJGt84rBuebHy2`, built from working changes based on `a885c23`. An isolated npm ci installed Next 16.4.6. The build ID is `N6ochfg4B1LGjH3Lr19A5`. The export contains 87 noindex HTML files. All inventory is illustrative.

Unit tests passed 100 cases, integration passed 47, Deno passed 26 and Playwright passed 58/58 on the final build. A mobile admin timeout occurred during earlier concurrent checks. The public URL passed ten HTTP checks and 18 Chrome views. The content policy blocks Vercel's optional feedback widget. The property detail link goes straight to the exported document and the zone buttons wait for URL restoration.

Inquiries, delivery, public membership and billing remain closed. Require a verified recipient bound to consent, a reviewed catalog and permissions, real staging and restore testing before live. Browser devices were emulated. Local evidence is in `C:/docs/superpowers/release-1225/thaimora` under `staged4`, `extended4`, `strict4`, `public4` and `manifest.json`. Rollback is documented in the parent folder.

## Earlier checks

Verified on **2026-10-03**. This project has a working local preview, static export, admin interface, database migrations, Edge APIs and operating scripts. No production site was deployed. Preview listings are synthetic and destination photos are illustrative; they do not fulfill the 500-real-listing launch requirement.

## Executed checks

| Check | Observed result | Preserved archive IDs |
| --- | --- | --- |
| TypeScript, ESLint, unit tests, static export | Passed; 38 unit tests; 76 routes and 75 HTML locale checks | `ffc0343d4cc98171` |
| Final TypeScript after export-scanner fix | Passed | `421c0967bd8e35d2` |
| Browser checks | 16 preview + 7 mocked-live contract + 8 material behavior tests passed across their respective runs | `ffc0343d4cc98171`, `800d3ec15740719d` |
| Backend helper/integration tests | 17 passed; the two export-scanner regressions were rerun and passed after the last JSON/JWT correction | `7b008be1edc04591`, `3e092b2cbeadf9ab` |
| Deno entrypoints | API final check passed; email worker check passed during the earlier backend run | `29697133c833d66e`, `7b008be1edc04591`, [earlier backend log](evidence/backend-verification.txt) |
| PostgreSQL/PostGIS | All migrations through 011, database checks, 500-record pagination and review regressions passed on disposable local Postgres | `29697133c833d66e` |
| Encrypted dump and actual restore | 81,689 encrypted bytes; restored permissions/private rows/inquiry-outbox idempotency checked on synthetic data | [earlier backend log](evidence/backend-verification.txt) |
| Final visual captures | Seven valid captures, no reported overflow/browser errors; correct EN/TH locale | `2313e1cc5c89969b` |
| Source reviews | Specification PASS; bounded code review APPROVED; four visual fixes resolved | [source review](reviews/source-review-final.md), [visual review](reviews/finish-review.md) |

These are local checks. The mocked-live browser tests exercise API contracts with test transports, not hosted Auth, real email delivery or actual map/geocoding credentials. PostgreSQL tests bootstrap synthetic auth roles; they are not a successful full Supabase stack deployment. The encrypted restore drill preceded final review migrations; the latest migrations were tested separately. A fresh hosted restore drill is required before launch.

The 500 pagination records and 2,000 clustering records are synthetic test fixtures. Actual OSM extraction produced 1,868 licensed Phuket records; a balanced subset is used for the preview. No physical POI survey or hosted source import is claimed. Commons photo attribution and OSM source evidence are in [open-data](open-data.md) and [asset provenance](assets-provenance.json).

## Reproduce local checks

Use Node 24+, Docker and the existing CLI tooling. From this repository:

```powershell
npm ci
npm run typecheck
npm run lint
npm run test:unit
npm run test:backend
npx deno check --config supabase/functions/deno.json supabase/functions/api/index.ts supabase/functions/deliver-email/index.ts
powershell -NoProfile -File scripts/test-database.ps1
npm run build
npm run test:e2e
npm run test:e2e:live
npm run test:e2e:material
```

The PowerShell SQL harness waits for TCP readiness and removes only its own labelled disposable container. The Bash/GitHub workflow is provided but was not executed in GitHub. Browser checks use cached Playwright Chromium; install the required test browser on a new machine. Preview serves at [localhost:4100](http://127.0.0.1:4100/); restart instructions are in [README](../README.md).

Full raw tool output is preserved locally by lean-ctx. An archive `abcdefgh...` resolves to `C:/Users/menum/.local/share/lean-ctx/archives/ab/abcdefgh....txt`. An archive can include a corrected earlier failure as well as later checks; the ledger above identifies successful final runs.

## Observed failures and remaining dependency finding

- Full local Supabase startup timed out on image downloads; the retry raced startup. Disposable PostgreSQL was used for SQL evidence.
- Initial test-container readiness used a temporary Unix socket and raced shutdown. TCP readiness fixed it: initial archives `6e094226b58f5c6c` and `02d338388133156c`; final SQL run passed.
- New publication protections correctly rejected old demo-labelled SQL fixtures. They were changed to explicitly synthetic non-demo fixture rows inside rollback-only tests; archive `1ad0f2058cafcd40`.
- An optional Zod transform inferred required frontend fields; corrected with the outer optional schema, final type/build passed. Failure archive `5700ed2c2aa758b4`.
- A mocked-live selector was initially ambiguous; the corrected seven-test run passed in `800d3ec15740719d`.
- Full dependency audit: **five high development-package findings** from the braces stack-exhaustion chain, advisory GHSA-vfj7-8cjw-p6xm; archive `dd8beafb20ff791b`. Production-only audit reported zero. npm proposed an eslint-config-next major downgrade; it was not applied. Build-tool dependency remediation remains open.
- Invalid screenshot attempts were repaired before the final valid round, including archive `6cf45f781d5c2f49`. No blank/wrong-page captures count toward the visual verdict.

## Repository handover checks

Staged-file checks passed: generated build/dependency folders, real env files, private catalog output and backup artifacts were excluded. The credential-pattern scan returned zero matches for private-key, AGE secret-key and common live-key patterns; this is a bounded pattern scan, not a security certification. Local Markdown document links resolved. `git diff --cached --check` passed after removing Markdown hard-break trailing spaces and one workflow command trailing space. Repository text is normalized to LF by `.gitattributes`.

Both static preview URLs returned HTTP 200 during the final handover check. OpenWolf final anatomy scans completed (archive `b0436d0fdd637cae`); file counts are filesystem indexes, not provider usage. No Git remote or push was configured.

## Demo-readiness gates (2026-10-23)

Scope: preview mode with synthetic demo data. The broker dashboard now shows a labelled demo view (sample listings and inquiries saved on this device), and the inquiry confirmation keeps its Done button on one line. No account, payment, publication or email is connected, so these results are not live acceptance evidence.

| Check | Command | Observed result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | exit 0 |
| ESLint | `npm run lint` | exit 0 |
| Unit | `npm run test:unit` | 12 files, 80 of 80 passed |
| Backend | `npm run test:backend` | 10 files, 39 of 39 passed |
| Production build | `npm run build` | exit 0; 79 exported HTML files passed the document-language check |
| Preview e2e | `npm run test:e2e` | exit 0; 22 of 22 passed on chromium and mobile, including 6 new demo and Done-button tests |
| Negative Done check | selector renamed in `tests/e2e/inquiry-result.spec.ts` run | failed at 63px height; restored, then passed under 50px |
| Material behaviour | `npm run test:e2e:material` | exit 0; 8 of 8 passed |
| Mocked live broker contract | `npx playwright test --config tests/frontend/broker.playwright.config.ts` | exit 0; 11 of 11 passed |

The Done-button check guards the one-line layout at 1024px. The demo listings come from the synthetic `src/lib/demo.ts` set. The gates in the next section are unchanged.

## Required before live acceptance

| Gate | Current state / required evidence |
| --- | --- |
| Client inventory | 500 real Phuket properties with ownership, source and gallery rights evidence; bilingual content; approved coordinates and expiry |
| Hosted accounts | Client-owned Supabase/Cloudflare/domain; actual free-tier and shared GitHub/account budgets verified; no card or automatic upgrade |
| API and admin | Hosted JWT/roles/RLS, geocoding/map keys, public-safe snapshot, source sync, atomic admin save/import, audit and stats tested end to end |
| Enquiry | Turnstile hostname/action, database save, email outbox retry and actual Resend delivery; approved LINE/WhatsApp contacts |
| Privacy and legal | Client-approved EN/TH legal content; private point/evidence cannot be read publicly; exact-public consent revocation; EXIF-stripped image upload |
| Recovery | Final hosted dump/restore including Auth ownership plus separate Storage image recovery; private daily encrypted workflow and retention verified |
| Devices/accessibility | Actual latest two browser versions and physical iOS/Android; 360/1024px core flows, keyboard/screen reader and WCAG 2.1 AA acceptance |
| Performance | Measure mobile 4G LCP target <=2.5s; current result **unmeasured** |
| Production export | Real sanitized snapshot, legal JSON, reviewed launch evidence and `npm run build:production` pass; approved DNS/domain and UAT |

Do not turn a local preview/test pass into a live acceptance claim. Scope and the complete UAT checklist remain in the [implementation plan](superpowers/plans/2026-10-03-thaimora-implementation-plan.md).

## 2026-12-25 PhuketLens preview

Local checkout based on `a885c23`. Local preview `http://127.0.0.1:4313/`, build `N0FIfsgpRUk98cAOt38EQ`. The registry timed out during `npm ci`. These results use copied local dependencies with Next 16.4.6. The lockfile specifies 16.4.2.

- Before the fix, live mode with a missing snapshot returned 30 fixtures. The new regression rejects this input. Preview ignores production snapshots.
- The static export passed the three-site `release.py` checks. All 87 HTML pages had noindex and no canonical. All 60 EN/TH sample property pages had no inquiry form, no availability claim and no listing JSON-LD. Neither of the two illustrative files had GPS EXIF. A subsequent change keeps the map loading message visible while the renderer starts.
- Local checks passed for lint, typecheck, build, 99 unit tests, 47 integration tests, 6 deployment tests, 4 hosting tests and 6 rebuild tests. Deno 2.9.6 passed 26 synthetic billing/contact tests and checked the API and both delivery workers.
- Preview production preflight rejected non-live mode. Live release remains blocked. No verified listing or photo rights, hosted Auth setting, assignment-bound consent transaction, approved staging inboxes, Stripe test accounts, database migration, restore drill, field performance or real-device UAT were established here.
- Inquiry submissions and both delivery workers fail closed. Existing queued work stays untouched. Registration and checkout are closed. Apply and verify the Supabase Auth signup policy separately before any hosted release.

Raw local checks are in `C:/docs/superpowers/release-1225/thaimora`. The current local changes supersede the earlier preview inquiry and recruitment expectations.

## 2026-12-25 assignment consent follow-up

Local checkout `a885c23` with uncommitted changes. Build `qpm0cLgKwbwpZ4XPbDuJa` used Next 16.4.6 and exported 87 HTML pages. Local lint, typecheck, unit (100), integration (47), deployment (6), hosting (4) and rebuild (6) checks passed. Chrome at `http://127.0.0.1:3104` passed five targeted cases using an intercepted API and a fake Turnstile widget. They covered withdrawn inventory, pricing, missing recipients, broker queue confirmation and stale owner consent. The preview at `http://127.0.0.1:4338` used synthetic listings. Evidence is under `C:/docs/superpowers/live-closeout/thaimora`.

The preview and registration remain closed to submissions. Live home, explorer and detail pages wait for current API results. Live static property routes contain an identifier and slug, generic metadata and no listing JSON-LD. Refresh the sitemap and invalidate older cached deployments after withdrawal. A page already open can display its last successful response until it refreshes.

All 14 targeted preview cases passed in Chrome on desktop and a simulated mobile viewport. Deno passed 29 synthetic relay and billing tests and checked the API plus both delivery workers with `--node-modules-dir=none --no-lock`.

The review follow-up moved the export and launch gate onto the same public projection. The gate compares properties, POIs, events and zones by ID and all exported fields. It ignores row order and generation time. The unit suite passed 102 tests, including changed photo URLs, Thai POI names, event licenses and duplicate zone IDs. Both historical submission signatures are optional in the migration. The service role loses access to the legacy claim, delivery and submission functions.

Preview build `57TDETaf-Kzxvni4KGYXI` passed the 87-page export, typecheck and lint. The mock-live HTML regression failed before the change. All seven targeted Chrome checks passed afterward, including inspection of serialized EN/TH home, search and detail responses. See `shell-red.log`, `shell-green.log` and `review-*.log` in the same evidence directory.

The forward migration `20261225000100_inquiry_recipient_revision.sql` passed ten local SQL suites in in-memory PGlite with PostGIS, including the rollback-only broker-contact assertions and service, anonymous and authenticated role checks. The test used synthetic Auth, Storage, Vault, Cron and network interfaces. See `C:/docs/superpowers/live-closeout/pg-local/verify.mjs` and `thaimora/pg5.txt`. No hosted migration ran. Before release, compare the staging schema and grants against the hosted inbox and availability migrations and test the Supabase workers on a staging clone. Verify exact property rights, recipient approval, current email or linked LINE opt-in, consent version, and scheduler configuration. The new path chooses email first, then LINE when email is unavailable. Only one destination receives each queued inquiry. A provider can still accept a request already in flight when consent changes.

The deployment preflight shares its channel check with the Edge worker. Bootstrap provisions a contact signing key only. Verify worker flags and channel credentials separately on Edge. Existing public deployments must be replaced and purged before enabling the new flow. A user who already has a listing open can retain earlier content until refresh. The final offline checks cover 102 unit, 52 integration, seven deployment, four hosting, six rebuild, 29 Deno, 58 preview browser and seven simulated live browser cases.

Leave `INQUIRY_CONSENT_MODE` unset until staging is approved. The v2 route requires `assignment-v2`, `CONTACT_DELIVERY_ENABLED=true`, a signed worker secret, rate-limit salt, Turnstile site and secret keys, allowed hostnames and origins, the Supabase service configuration, and either a verified Resend sender and key or a LINE access token. Use controlled inboxes for both roles. Verify rejection after reassignment, opt-out and withdrawal, duplicate handling, retries, actual delivery, and the absence of team mailbox copies. Keep the legacy email worker disabled. Hosted signup controls, Stripe test accounts and signed event checks require separate authorization.
## 2026-12-27 public neighbourhood preview

`NEXT_PUBLIC_DATA_MODE=preview npm run build` exported the guide in English and Thai at the home, explore and guide URLs. No account or property routes appeared in the Next build. The existing live branch retains its original route set. No database access or deployment was part of this check.

`npm run typecheck`, `npm run lint`, `npm run test:unit` (102 tests) and `npm run test:integration` (52 tests) passed. Vitest reported the pre-existing config loader warning.

Served `out/` locally on port 38472. Both projects passed `PREVIEW_URL=http://127.0.0.1:38472 PLAYWRIGHT_CHANNEL=chrome npx playwright test tests/e2e/area-guide.spec.ts`. Chrome desktop and mobile emulation at 360 × 800 exercised category and Thai text search, saving and removing a place, language changes, reset across reload, rental and map link targets, and selecting a marker. Physical devices remain untested.

The per-place credits, licence versions and guide URLs live in `src/lib/phuket-guide.ts`. The six CC BY-SA photographs were resized where needed and encoded as WebP. FazWaz links lead to third-party rental search by subdistrict. Rental inventory, prices and availability remain with the publisher.

## 2027-01-01 live guide launch scope

Local only, with synthetic address, legal text and approvals in temporary files. Nothing was deployed and no launch evidence flag was changed.

The `guide` build exported home, explore, guide, privacy and terms in both languages, plus robots and sitemap. `tests/guide` ran in Chrome against Wrangler: 13 of 14 passed. The Thai Pixel 7 case failed because page data for nested Thai pages returned 404. `scripts/fix-export-locale.mjs` now writes those files under the requested name. The footer spacing on phones was also corrected. The guide has not been rebuilt or tested in a browser since those two changes.

`npm run test:deployment` passed 17 tests after the changes, and the listing sheet tests passed 12. The full unit and integration suites, `test:hosting` and a new preview build were not run in this session.
