// Runs at the edge, before any page renders — this is the actual "edge-fast"
// piece of the stack (see claude.md, Decision 8). Data access still happens on
// Node inside route handlers/server components, not here.
// Next.js 16 renamed this file convention from "middleware" to "proxy" — same
// behavior, new name (see https://nextjs.org/docs/messages/middleware-to-proxy).
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isPublicRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

export const proxy = clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
});

export const config = {
  matcher: ["/((?!_next|.*\\..*).*)"],
};
