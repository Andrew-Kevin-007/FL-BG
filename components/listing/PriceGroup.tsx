"use client";

import { useState } from "react";
import { FilterSection } from "./FilterGroup";
import { useMarket } from "@/components/shop/MarketProvider";

interface PriceGroupProps {
  applied: [number, number];
  bounds: [number, number];
  onApply: (range: [number, number]) => void;
}

/** Min/max inputs + dual slider. Changes are staged until Apply, as on the original. */
export default function PriceGroup({ applied, bounds: [low, high], onApply }: PriceGroupProps) {
  const { money, priceStep, market } = useMarket();
  const step = market.country === "IN" ? 1 : priceStep;
  const scale = 1 / step;
  const pct = (value: number) => high === low ? 0 : ((value - low) / (high - low)) * 100;
  const clamp = (value: number) => Math.min(high, Math.max(low, Number.isFinite(value) ? value : low));
  // Staged (not yet applied) values; cleared whenever the applied range changes.
  const [draft, setDraft] = useState<[number, number] | null>(null);
  const [input, setInput] = useState<{ edge: "min" | "max"; value: string } | null>(null);
  const [seen, setSeen] = useState(applied);
  if (seen !== applied) {
    setSeen(applied);
    setDraft(null);
    setInput(null);
  }
  const [min, max] = draft ?? applied;

  const dirty = draft !== null && (min !== applied[0] || max !== applied[1]);
  const setLow = (v: number) => setDraft([Math.min(clamp(v), max), max]);
  const setHigh = (v: number) => setDraft([min, Math.max(clamp(v), min)]);
  const updateInput = (edge: "min" | "max", value: string) => {
    if (!/^\d*[.,]?\d*$/.test(value)) return;
    setInput({ edge, value });
    const amount = Number(value.replace(",", "."));
    if (Number.isFinite(amount)) {
      const rounded = Math.round(amount * scale) / scale;
      if (edge === "min") setLow(rounded);
      else setHigh(rounded);
    }
  };

  return (
    <FilterSection title="Shop By Price">
      <div className="css-1cc9z67">
        <div>
          <div className="css-9key0r">Select Price Range</div>
          <div className="css-1tl1mp7">
            <div className="css-110u7ph">
              <div className="css-xj113m">
                <div className="css-1il9616">
                  <input className="css-bz0elk" inputMode="decimal" name="minAmount" aria-label="Minimum amount" value={input?.edge === "min" ? input.value : min} onBlur={() => setInput(null)} onChange={(e) => updateInput("min", e.target.value)} />
                  <label className="css-1ynminv">Min. Amount</label>
                </div>
              </div>
            </div>
            <div className="css-110u7ph">
              <div className="css-xj113m">
                <div className="css-1il9616">
                  <input className="css-bz0elk" inputMode="decimal" name="maxAmount" aria-label="Maximum amount" value={input?.edge === "max" ? input.value : max} onBlur={() => setInput(null)} onChange={(e) => updateInput("max", e.target.value)} />
                  <label className="css-1ynminv">Max. Amount</label>
                </div>
              </div>
            </div>
          </div>
          <p className="css-1juo9d9" />
          <div className="css-iac54a">
            <div className="css-ml0fzh">
              <div className="css-19dh5l8" style={{ left: `${pct(min)}%`, right: `${100 - pct(max)}%` }} />
            </div>
            <input type="range" aria-label="Minimum price" min={low} max={high} step={step} value={min} onChange={(e) => setLow(Number(e.target.value))} className="css-3l8agm" />
            <input type="range" aria-label="Maximum price" min={low} max={high} step={step} value={max} onChange={(e) => setHigh(Number(e.target.value))} className="css-3l8agm" />
          </div>
          <div className="css-vtv1ol">
            <div className="css-10o7qrz">{money(low)}</div>
            <div className="css-10o7qrz">{money(high)}</div>
          </div>
          <button className="css-1wqpzwk" disabled={!dirty} onClick={() => onApply([min, max])}>
            Apply
          </button>
        </div>
      </div>
    </FilterSection>
  );
}
