"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { india, type Market } from "@/lib/market";

const MarketContext = createContext(india);

export default function MarketProvider({ children }: { children: ReactNode }) {
  const [market, setMarket] = useState(india);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BLOSSOM_CATALOGUE_ONLY === "1") return;
    const controller = new AbortController();
    fetch("/api/market", { signal: controller.signal })
      .then((response) => response.ok ? response.json() as Promise<Market> : india)
      .then((selected) => { if (!controller.signal.aborted && selected.country !== "IN") setMarket(selected); })
      .catch(() => { /* The India catalogue remains available. */ });
    return () => controller.abort();
  }, []);

  return <MarketContext.Provider value={market}>{children}</MarketContext.Provider>;
}

export function useMarket() {
  const market = useContext(MarketContext);
  return useMemo(() => {
    const formatter = new Intl.NumberFormat(market.locale, {
      style: "currency",
      currency: market.currency,
      minimumFractionDigits: market.country === "IN" ? 0 : undefined,
    });
    return {
      market,
      money: (amount: number) => formatter.format(amount),
      priceStep: 10 ** -(formatter.resolvedOptions().maximumFractionDigits ?? 2),
      colourLabel: market.country === "US" ? "Color" : "Colour",
    };
  }, [market]);
}
