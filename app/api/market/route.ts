import { getCatalogProducts } from "@/lib/commerce/catalog";
import { getMarket, india, type ProductPrice } from "@/lib/market";

function browserCountry(languages: string) {
  const preferences = languages.split(",").map((entry) => {
    const [language, quality] = entry.trim().split(";q=");
    return { language, weight: quality === undefined ? 1 : Number(quality) };
  }).filter(({ weight }) => weight > 0 && weight <= 1).sort((a, b) => b.weight - a.weight);

  for (const { language } of preferences) {
    try {
      const region = new Intl.Locale(language).region;
      if (region) return region;
    } catch {
      // Wildcards and malformed preferences have no useful region.
    }
  }
  return "IN";
}

async function loadPriceBook(country: string, currency: string) {
  try {
    const books = JSON.parse(process.env.BLOSSOM_MARKET_PRICE_BOOKS || "{}");
    const source = books?.[country];
    if (!source || typeof source !== "object") return null;
    const digits = new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions().maximumFractionDigits ?? 2;
    const validAmount = (value: unknown): value is number =>
      typeof value === "number" && Number.isFinite(value) && value > 0 && value <= 1e8 && Number(value.toFixed(digits)) === value;

    const prices: Record<string, ProductPrice> = {};
    for (const { slug } of await getCatalogProducts()) {
      const entry = source[slug];
      if (!entry || !validAmount(entry.price)) return null;
      if (entry.mrp !== undefined && (!validAmount(entry.mrp) || entry.mrp <= entry.price)) return null;
      prices[slug] = { price: entry.price, mrp: entry.mrp };
    }
    return prices;
  } catch {
    return null;
  }
}

export async function GET(request: Request) {
  // Only the platform's own edge overwrites its country header; anywhere else a client could set it.
  // The result chooses display prices only; checkout always charges INR server-side.
  const countryHeader = process.env.VERCEL ? "x-vercel-ip-country"
    : process.env.BLOSSOM_TRUSTED_IP_HEADER?.trim().toLowerCase() === "cf-connecting-ip" ? "cf-ipcountry" : null;
  const edgeCountry = (countryHeader && request.headers.get(countryHeader)) || "";
  const country = /^[A-Z]{2}$/.test(edgeCountry) && !["XX", "T1"].includes(edgeCountry)
    ? edgeCountry
    : browserCountry(request.headers.get("accept-language") ?? "");
  const market = getMarket(country);
  const prices = country !== "IN" && market ? await loadPriceBook(country, market.currency) : null;
  return Response.json(
    prices && market ? { ...market, country, prices } : india,
    { headers: { "Cache-Control": "private, no-store", "Vary": "Accept-Language, X-Vercel-IP-Country, CF-IPCountry" } },
  );
}
