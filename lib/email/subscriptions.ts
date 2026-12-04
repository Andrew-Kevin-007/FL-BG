import { getProduct, SIZES, type Product } from "@/lib/data/products";

const UPDATES = "updates";

function positiveId(value: unknown) {
  const id = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
  return Number.isSafeInteger(id) && id > 0 ? id : undefined;
}

function configuredLists() {
  const lists = new Map<string, number>();
  const updates = positiveId(process.env.BREVO_NEWSLETTER_LIST_ID);
  if (updates) lists.set(UPDATES, updates);
  try {
    const stock = JSON.parse(process.env.BREVO_STOCK_LISTS || "{}");
    if (stock && typeof stock === "object" && !Array.isArray(stock)) {
      for (const [topic, value] of Object.entries(stock)) {
        const id = positiveId(value);
        if (id && topic.includes(":")) lists.set(topic, id);
      }
    }
  } catch {
    // An invalid restock mapping does not interrupt seasonal subscriptions.
  }
  // A shared list would grant consent to both topics, so disable ambiguous mappings.
  const counts = new Map<number, number>();
  for (const id of lists.values()) counts.set(id, (counts.get(id) || 0) + 1);
  for (const [topic, id] of lists) if (counts.get(id)! > 1) lists.delete(topic);
  return lists;
}

function provider() {
  const key = process.env.BREVO_API_KEY?.trim();
  const template = positiveId(process.env.BREVO_DOI_TEMPLATE_ID);
  let origin: URL;
  try {
    origin = new URL(process.env.BLOSSOM_PUBLIC_URL || "");
  } catch {
    return null;
  }
  if (!key || !template || origin.protocol !== "https:") return null;
  return { key, template, origin: origin.origin, lists: configuredLists() };
}

export function signupOptions(product?: Product) {
  const settings = provider();
  if (!product) return settings?.lists.has(UPDATES) ? [{ topic: UPDATES, label: "Blossom updates" }] : [];
  return SIZES.filter((size) => !product.sizes.includes(size))
    .map((size) => ({ topic: `${product.slug}:${size}`, label: size }))
    .filter(({ topic }) => settings?.lists.has(topic));
}

export async function requestConfirmation(email: string, topic: string) {
  const settings = provider();
  const listId = settings?.lists.get(topic);
  if (!settings || !listId) return false;

  let path = "/shop";
  if (topic !== UPDATES) {
    const [slug, size] = topic.split(":");
    const product = getProduct(slug);
    const variant = SIZES.find((candidate) => candidate === size);
    if (!product || !variant || topic !== `${slug}:${variant}` || product.sizes.includes(variant)) return false;
    path = `/shop/product/${product.slug}`;
  }

  const response = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
    method: "POST",
    headers: { "Content-Type": "application/json", "api-key": settings.key },
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    body: JSON.stringify({
      email,
      includeListIds: [listId],
      templateId: settings.template,
      redirectionUrl: new URL(path, settings.origin).href,
      contactPixelTrackingConsent: false,
    }),
  });
  return response.ok;
}
