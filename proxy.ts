import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Sends / to /en or /zh from the visitor's language, and keeps the choice.
export default createMiddleware(routing);

export const config = {
  // Locale-prefixed pages and their route payloads are static. Only
  // unprefixed URLs need to read the language cookie or Accept-Language.
  matcher: ["/", "/chat", "/work/:path*"],
};
