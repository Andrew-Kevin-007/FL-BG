"use client";

import { CheckGroup } from "./FilterGroup";
import PriceGroup from "./PriceGroup";
import SizeGroup from "./SizeGroup";
import { useMarket } from "@/components/shop/MarketProvider";
import { CATEGORIES, COLOURS } from "@/lib/data/products";
import { activeChips, hasActiveFilters, type FilterState } from "@/lib/listing/filtering";

const DISCOUNT_STEPS = [10, 20, 30];
const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

interface FilterSidebarProps {
  filters: FilterState;
  bounds: FilterState["price"];
  onChange: (next: FilterState) => void;
  onReset: () => void;
}

export default function FilterSidebar({ filters, bounds, onChange, onReset }: FilterSidebarProps) {
  const { money, colourLabel } = useMarket();
  const chips = activeChips(filters, bounds, money);
  const set = (patch: Partial<FilterState>) => onChange({ ...filters, ...patch });
  const discountLabel = (n: number) => `${n}% and above`;
  const selectedDiscount = filters.discount === null ? [] : [discountLabel(filters.discount)];

  return (
    <div className="css-wsb7bf">
      <div className="css-18w1vjc">
        <div>
          {chips.length > 0 && (
            <div className="css-2i2frb">
              {chips.map((c) => (
                <div className="css-18t0l4v" key={c}>
                  {c}
                </div>
              ))}
            </div>
          )}
          <div className="css-1gm5z2r">
            <button className="css-1rbp3h5" disabled={!hasActiveFilters(filters, bounds)} onClick={onReset}>
              Reset
            </button>
          </div>
          <div className="css-26gf0b">
            <SizeGroup selected={filters.sizes} onToggle={(s) => set({ sizes: toggle(filters.sizes, s) })} />
            <PriceGroup applied={filters.price} bounds={bounds} onApply={(price) => set({ price })} />
            <CheckGroup
              title="Discount"
              options={DISCOUNT_STEPS.map(discountLabel)}
              selected={selectedDiscount}
              onToggle={(label) => {
                const n = Number.parseInt(label, 10);
                set({ discount: filters.discount === n ? null : n });
              }}
            />
            <CheckGroup title="Product Label" options={["New"]} selected={filters.newOnly ? ["New"] : []} onToggle={() => set({ newOnly: !filters.newOnly })} />
            <CheckGroup title={colourLabel} options={COLOURS} selected={filters.colour} onToggle={(c) => set({ colour: toggle(filters.colour, c) })} />
            <CheckGroup title="Category" options={CATEGORIES} selected={filters.category} onToggle={(c) => set({ category: toggle(filters.category, c) })} />
          </div>
        </div>
      </div>
    </div>
  );
}
