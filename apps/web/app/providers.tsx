"use client";

// Client-side analytics/error tracking init, kept out of layout.tsx (a Server
// Component) since both SDKs need the browser. Config stubs only — see
// claude.md Open Questions for the still-unresolved PII scrubbing pass, since
// Clerk user data will flow into both Sentry and PostHog events as-is.
import { useEffect } from "react";
import posthog from "posthog-js";

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
      posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
        // TODO: see claude.md Open Questions — decide what Clerk-derived user
        // properties (if any) should be attached before this goes further than a stub.
      });
    }
  }, []);

  return children;
}
