"use client";

import { useState } from "react";
import { FilterSection } from "./FilterGroup";
import { formatPrice } from "@/lib/data/products";
import { PRICE_BOUNDS } from "@/lib/listing/filtering";

const [LOW, HIGH] = PRICE_BOUNDS;
const pct = (v: number) => ((v - LOW) / (HIGH - LOW)) * 100;
const clamp = (v: number) => Math.min(HIGH, Math.max(LOW, v));

interface PriceGroupProps {
  applied: [number, number];
  onApply: (range: [number, number]) => void;
}

/** Min/max inputs + dual slider. Changes are staged until Apply, as on the original. */
export default function PriceGroup({ applied, onApply }: PriceGroupProps) {
  // Staged (not yet applied) values; cleared whenever the applied range changes.
  const [draft, setDraft] = useState<[number, number] | null>(null);
  const [seen, setSeen] = useState(applied);
  if (seen !== applied) {
    setSeen(applied);
    setDraft(null);
  }
  const [min, max] = draft ?? applied;

  const dirty = draft !== null && (min !== applied[0] || max !== applied[1]);
  const setLow = (v: number) => setDraft([Math.min(clamp(v), max), max]);
  const setHigh = (v: number) => setDraft([min, Math.max(clamp(v), min)]);
  const number = (s: string) => Number(s.replace(/\D/g, "")) || 0;

  return (
    <FilterSection title="Shop By Price">
      <div className="css-1cc9z67">
        <div>
          <div className="css-9key0r">Select Price Range</div>
          <div className="css-1tl1mp7">
            <div className="css-110u7ph">
              <div className="css-xj113m">
                <div className="css-1il9616">
                  <input className="css-bz0elk" inputMode="numeric" name="minAmount" value={min} onChange={(e) => setLow(number(e.target.value))} />
                  <label className="css-1ynminv">Min. Amount</label>
                </div>
              </div>
            </div>
            <div className="css-110u7ph">
              <div className="css-xj113m">
                <div className="css-1il9616">
                  <input className="css-bz0elk" inputMode="numeric" name="maxAmount" value={max} onChange={(e) => setHigh(number(e.target.value))} />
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
            <input type="range" aria-label="Minimum price" min={LOW} max={HIGH} value={min} onChange={(e) => setLow(Number(e.target.value))} className="css-3l8agm" />
            <input type="range" aria-label="Maximum price" min={LOW} max={HIGH} value={max} onChange={(e) => setHigh(Number(e.target.value))} className="css-3l8agm" />
          </div>
          <div className="css-vtv1ol">
            <div className="css-10o7qrz">₹{formatPrice(LOW)}</div>
            <div className="css-10o7qrz">₹{formatPrice(HIGH)}</div>
          </div>
          <button className="css-1wqpzwk" disabled={!dirty} onClick={() => onApply([min, max])}>
            Apply
          </button>
        </div>
      </div>
    </FilterSection>
  );
}
