// Public entry point — apps/web, apps/api, and apps/mobile import from here only,
// never reaching into src/* directly, so this file is the package's whole contract.
export * from "./schemas.js";
export type { Database } from "./database.types.js";
