"use client";

import { useMarket } from "./MarketProvider";

export default function MarketDetails({ className }: { className: string }) {
  const { market } = useMarket();
  return (
    <dl className={className}>
      <div><dt>Language</dt><dd>{market.country === "IN" ? "English" : `English (${market.country === "GB" ? "UK" : market.country})`}</dd></div>
      <div><dt>Country</dt><dd>{market.name} / {market.currency}</dd></div>
    </dl>
  );
}
