/** Preview deployments may use the real catalogue, but only the public site should be indexed. */
function configuredOrigin() {
  try {
    const url = new URL(process.env.BLOSSOM_PUBLIC_URL ?? "");
    if (url.protocol !== "https:" || url.username || url.password || url.pathname !== "/" || url.search || url.hash) return null;
    if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") return null;
    return url.origin;
  } catch {
    return null;
  }
}

export const publicOrigin = configuredOrigin();
