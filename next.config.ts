import type { NextConfig } from "next";

const production = process.env.NODE_ENV === "production";

// Homepage film and poster may be direct HTTPS URLs; allow only their origins, not all of https:.
function mediaOrigin(value: string | undefined) {
  try {
    const url = new URL(value?.trim() ?? "");
    return url.protocol === "https:" ? " " + url.origin : "";
  } catch {
    return ""; // Unset or a site-relative path, which 'self' already covers.
  }
}

// Allow-list without nonces: cacheComponents prerenders shells, and a per-request nonce cannot reach them.
// Razorpay is a top-level navigation to rzp.io, which CSP does not restrict.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${production ? "" : " 'unsafe-eval'"}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${mediaOrigin(process.env.NEXT_PUBLIC_BLOSSOM_HOME_POSTER)}`,
  `media-src 'self'${mediaOrigin(process.env.NEXT_PUBLIC_BLOSSOM_HOME_FILM)}`,
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src 'self' https://calendly.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(production ? ["upgrade-insecure-requests"] : []),
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 90] },
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    // Unhashed filenames: rename a font file when it changes, or visitors keep the old one for a year.
    return [{ source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Content-Security-Policy", value: contentSecurityPolicy },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      // Browsers ignore HSTS over plain HTTP; sending it only from production keeps local HTTP clean.
      ...(production ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
    ] }];
  },
  redirects() {
    return [{ source: "/about", destination: "/our-story", permanent: true }];
  },
};

export default nextConfig;
