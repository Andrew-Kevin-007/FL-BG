import { resolve } from "node:path";

const config = {
  output: "export",
  images: { unoptimized: true },
  experimental: { cpus: 4 },
  turbopack: { root: resolve(process.cwd(), "../..") },
};

export default config;
