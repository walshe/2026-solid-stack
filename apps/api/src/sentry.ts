// Called first thing in main.ts, before the Nest app boots. Config stub only —
// same open PII-scrubbing question as apps/web (see claude.md Open Questions);
// Clerk userId will land in error context as-is until that's addressed.
import * as Sentry from "@sentry/node";

export function initSentry() {
  if (!process.env.SENTRY_DSN) return;
  Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 1.0 });
}
