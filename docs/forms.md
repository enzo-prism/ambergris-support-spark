# Formspree intake forms

## Active forms

| Page | UI | Environment variable | Purpose |
|---|---|---|---|
| `/#contact` | `ContactForm.tsx` | `VITE_FORMSPREE_CONTACT_ID` | General inquiry; a 20–2,000-character inquiry is required |
| `/monthly-investment#membership-form` | `MembershipForm.tsx` | `VITE_FORMSPREE_MEMBERSHIP_ID` | Monthly-giving interest, followed up by the team; no payment or subscription is created |

Both collect trimmed first/last name, valid email, and optional phone. Names are limited to 100 characters, email to 254, phone to 32. Contact and membership have separate Formspree destinations. The visible contact Typeform link is a fallback, not the primary backend.

## Configuration and trust boundaries

Configure both IDs in the Vercel `belize-kids` project, scope `enzo-design-prisms-projects`, for Production and Preview. For local use copy `.env.example` to an ignored `.env.local`. Accepted values are alphanumeric hashes or exact HTTPS `https://formspree.io/f/<hash>` URLs, without credentials, query strings, fragments, or another host.

These are public submission endpoints embedded in the browser bundle, not private API credentials. Private Formspree readback keys must never use a `VITE_` prefix or be committed. Vite substitutes endpoint values during the build, so changing dashboard variables requires a rebuild/deploy. Production Vercel builds fail on missing or invalid configuration. An unconfigured local form displays recovery guidance and will not send a request.

Keep existing verified notification recipients and spam protection intact. Verify ownership and notifications in Formspree; a working public endpoint alone does not prove the correct people receive the inquiry. If provider CAPTCHA requires user interaction, integrate the challenge through the supported provider flow; do not disable spam protection to make a test pass.

## Request and confirmation behavior

The adapters `src/lib/contactForm.ts` and `src/lib/membershipForm.ts` call the shared `src/lib/formspree.ts` client. It posts JSON with `Accept: application/json`, refuses redirects, and aborts after 20 seconds. There are no automatic POST retries: a timeout can occur after the provider accepted a request.

Payloads include names, email/reply-to, optional phone, a stable subject, `form_type`, and a static `source`. Contact sends inquiry text under both `Nature of inquiry` and `message`. Membership includes an explanatory interest-only message. No campaign/query-string data or browser state is copied into the form payload.

Success requires an HTTP success response with the official Formspree AJAX `next` string and no error fields. The returned URL is not followed. A generic 200 HTML document or malformed JSON is not treated as delivery. See [Formspree's response contract](https://github.com/formspree/formspree-js/blob/main/packages/formspree-core/src/submission.ts).

The UI has a synchronous in-flight guard, disabled/busy submission controls, a persistent success panel and focused success heading. Failure preserves input and displays an inline `role=alert` message, allowing a deliberate retry. Rate limits, invalid fields, connection failure, timeout, and unconfirmed responses have distinct feedback. Provider field names are mapped to safe human labels; arbitrary provider text and submitted personal data are not echoed into errors or logged.

Both forms use a hidden `website` honeypot. A filled honeypot returns a neutral confirmation without transmission or conversion tracking. Legitimate transport payloads include the provider's `_gotcha` field. This is supplementary filtering, not a replacement for provider-side protection.

Membership start and accepted submission emit `membership_form_start` and `membership_form_submit`; successful contact emits its corresponding contact events. Both accepted paths emit `generate_lead` with distinct lead types. Failures and honeypot suppression do not. Form contents never enter analytics. Optional analytics must not block delivery or change success into failure.

## Automated verification

Run:

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run build
```

Use Node 24 to match CI/Vercel. Vitest uses a separate configuration and one worker thread. The transport tests mock fetch and timers; UI tests use React Testing Library and jsdom. No automated test contacts Formspree or sends mail.

Coverage includes invalid configuration, endpoint isolation, payload mapping, official success shape, malformed/non-JSON/provider errors, safe field validation, rate limits, network failure, timeout cleanup, required/whitespace and email validation, inquiry boundaries, trimming, success focus, retained values and manual retry, concurrent-submit suppression, honeypot handling, and conversion timing. CI runs type checking and tests alongside lint and build.

## Authorized production end-to-end runbook

1. Record the source commit and verify Vercel production targets it. Confirm both endpoint configurations and provider form identities without exposing private keys or unrelated inquiries.
2. Use a unique `BKQA-<date>-<time>` marker and an authorized test mailbox. Clearly label each record as a website test with no donation commitment. Keep optional phone blank.
3. Open the actual production contact page in a browser. Verify empty/invalid validation, then send one valid labeled test and observe the focused confirmation.
4. Open the monthly-investment page directly. Submit one distinctly labeled membership-interest test and observe its confirmation. Check the flow reached through site navigation too.
5. In Formspree, locate each marker in its correct form and verify expected fields and spam status. Then verify notification receipt/delivery to the existing intended recipient. Check configured rules and recipient activation if notifications are absent.
6. Record only marker, stable record/message ID, timestamp, destination form label, and outcome. Do not copy unrelated inquiries, private addresses, or keys into docs/screenshots. Do not silently delete test records or change recipient/security settings.
7. Distinguish browser acceptance, provider persistence, notification delivery, and analytics ingestion in the release result. A success screen proves only the provider response unless the later stages were also read back.

## Release verification

September 20, 2026: type checking, lint (six existing Fast Refresh warnings), all 44 mocked form tests, and the complete client/SSR/prerender build pass. Both form pages were checked in the local browser, including required-field errors and focus. The browser/server root tree now includes the same AnalyticsBootstrap sibling so React-generated IDs match during hydration.

Local Vite preview serves the homepage fallback for slashless deep routes; use an exact static-route mapping or the trailing-slash route to inspect the generated page. Production Vercel route resolution is checked separately.

Production source commit: `bf437befa9668f9628e67143610ccea819a8c3d2`, pushed to `main` and deployed to `https://www.belizekids.org`. [GitHub CI](https://github.com/enzo-prism/ambergris-support-spark/actions/runs/35557433023) passed; the Vercel production deployment succeeded.

Two labeled browser tests were sent exactly once on September 21 UTC (September 20 Pacific). Both returned HTTP 200 with `{ "next": "/thanks?language=en", "ok": true }`, displayed their confirmation, and focused the success heading. Empty required-field validation blocked transmission. Membership worked through site navigation and direct page load. Both forms fit a 390px mobile viewport without horizontal overflow; mobile membership validation passed. No production-domain console errors were observed during the browser checks.

| Form | Test marker | Formspree record | Provider timestamp (UTC) | Persistence | Notification status |
|---|---|---|---|---|---|
| Belize Kids - Contact | `BKQA-20260921-C` | `156795984` | 2026-09-21 03:25 | Inbox; expected payload verified | `delivered` |
| Belize Kids - Membership | `BKQA-20260921-M` | `156796052` | 2026-09-21 03:26 | Inbox; expected interest-only payload verified | `processed`; delivery not yet confirmed |

Authenticated Formspree readback confirmed both records, with zero submissions in each spam folder. The membership form and submission archive are enabled; its existing email workflow is enabled. No recipient, routing, or spam-protection settings were changed. Test records were retained for traceability. Private recipient addresses and unrelated submissions are excluded from this record.

**Remaining delivery verification:** membership email is processed, which must not be represented as delivered. The existing recipient must confirm receipt, or Formspree must show `delivered`, before both notification paths can be called fully verified. Do not resend merely to change this status. Analytics event behavior is covered by tests; downstream GA4 ingestion was not verified in this release.
