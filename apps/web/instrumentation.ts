// Sentry init for the server/edge runtimes — Next.js calls register() once on boot.
// Config stub only: no PII scrubbing (beforeSend) configured yet, and Clerk user
// data will flow into error events by default — see claude.md Open Questions
// before shipping this to production.
export async function register() {
  if (!process.env.SENTRY_DSN) return;

  if (process.env.NEXT_RUNTIME === "nodejs") {
    const Sentry = await import("@sentry/nextjs");
    Sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 1.0 });
  }
}
