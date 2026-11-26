"use client";

import { FilterSection } from "./FilterGroup";
import { SIZES } from "@/lib/data/products";

const ROW_LENGTH = 3;
const rows = Array.from({ length: Math.ceil(SIZES.length / ROW_LENGTH) }, (_, i) =>
  SIZES.slice(i * ROW_LENGTH, (i + 1) * ROW_LENGTH),
);

/** Size chips, three to a row, like the original. */
export default function SizeGroup({ selected, onToggle }: { selected: string[]; onToggle: (size: string) => void }) {
  return (
    <FilterSection title="Size">
      <div className="css-qzuxc3">
        <div className="css-yw8ssz">
          {rows.map((row) => (
            <div className="css-uf1ume" key={row.join()}>
              {row.map((size) => (
                <div
                  key={size}
                  className={`css-ftywds${selected.includes(size) ? " is-selected" : ""}`}
                  role="button"
                  tabIndex={0}
                  aria-pressed={selected.includes(size)}
                  onClick={() => onToggle(size)}
                  onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onToggle(size))}
                >
                  {size}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </FilterSection>
  );
}
