import type { NextConfig } from "next";

const production = process.env.NODE_ENV === "production";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { qualities: [75, 90] },
  async headers() {
    // Unhashed filenames: rename a font file when it changes, or visitors keep the old one for a year.
    return [{ source: "/fonts/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
      { source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
      { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
      // Browsers ignore HSTS over plain HTTP; sending it only from production keeps local HTTP clean.
      ...(production ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }] : []),
    ] },
      { source: "/api/:path*", headers: [
        { key: "Content-Security-Policy", value: "default-src 'none'; frame-ancestors 'none'; base-uri 'none'" },
        { key: "Referrer-Policy", value: "no-referrer" },
      ] },
      ...["/admin/:path*", "/account/:path*", "/shop/checkout/:path*", "/api/auth/:path*",
        "/api/commerce/admin", "/api/commerce/orders", "/api/operations/:path*", "/api/checkout/:path*"]
        .map(source => ({ source, headers: [
          { key: "Cache-Control", value: "private, no-store" },
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ] })),
    ];
  },
  redirects() {
    return [
      { source: "/about", destination: "/our-story", permanent: true },
      { source: "/favicon.ico", destination: "/icon.svg", permanent: true },
    ];
  },
};

export default nextConfig;
