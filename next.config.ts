import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  redirects() {
    return [{ source: "/about", destination: "/our-story", permanent: true }];
  },
};

export default nextConfig;
