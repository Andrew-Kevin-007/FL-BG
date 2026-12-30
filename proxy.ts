import { NextResponse, type NextRequest } from "next/server";

function mediaOrigin(value?: string) {
  const url = URL.parse(value ?? "");
  return url?.protocol === "https:" && !url.username && !url.password ? " " + url.origin : "";
}

// Set the policy on the incoming request too, so Next writes this nonce onto its runtime scripts.
// API authentication and authorization remain in each route handler.
export function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");
  const production = process.env.NODE_ENV === "production";
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${production ? "" : " 'unsafe-eval'"}`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${mediaOrigin(process.env.NEXT_PUBLIC_BLOSSOM_HOME_POSTER)}`,
    `media-src 'self'${mediaOrigin(process.env.NEXT_PUBLIC_BLOSSOM_HOME_FILM)}`,
    "connect-src 'self'",
    "font-src 'self'",
    "frame-src https://calendly.com",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(production ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/((?!api/|_next/|fonts/|campaign/|preview/|favicon.ico|icon.svg|blossom-logo.svg|robots.txt|sitemap.xml).*)"],
};
