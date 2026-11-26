"use client";

import { useEffect, useRef, useState } from "react";
import Chevron from "@/components/ui/Chevron";
import { SORT_OPTIONS, type SortKey } from "@/lib/listing/filtering";

interface ListingHeaderProps {
  title: string;
  count: number;
  /** null = layout default: open on desktop, closed on phones. */
  filtersChoice: boolean | null;
  onToggleFilters: () => void;
  sort: SortKey;
  onSort: (key: SortKey) => void;
}

const SLIDERS = ["M21 8.25H10m-5.25 0H3", "M7.5 6v0a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z", "M3 15.75h10.75m5 0H21", "M16.5 13.5v0a2.25 2.25 0 100 4.5 2.25 2.25 0 000-4.5z"];

export default function ListingHeader({ title, count, filtersChoice, onToggleFilters, sort, onSort }: ListingHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const away = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [menuOpen]);

  const current = SORT_OPTIONS.find((o) => o.key === sort);

  return (
    <div className="css-xkuc06">
      <div className="css-13ifhf1">
        <h1 className="css-15h9yvv">{title}</h1>
        <span aria-label={`${count} products`} className="css-86sm2i">
          ({count})
        </span>
      </div>
      <div className="css-1sg2lsz">
        <button className="css-19w2zr2" onClick={onToggleFilters}>
          {filtersChoice === null ? (
            <>
              <span className="filters-label-desktop">Hide Filters</span>
              <span className="filters-label-phone">Filter</span>
            </>
          ) : filtersChoice ? (
            "Hide Filters"
          ) : (
            "Show Filters"
          )}
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            {SLIDERS.map((d) => (
              <path key={d} stroke="#111111" strokeWidth="1.5" d={d} />
            ))}
          </svg>
        </button>
        <div className="css-1rrwb4e">
          <div className="css-1178uj1" ref={menuRef}>
            <button className="css-6kptoe" aria-haspopup="listbox" aria-expanded={menuOpen} onClick={() => setMenuOpen((o) => !o)}>
              <div className="css-168lhr5">
                <div className="css-1o36kex">Sort By</div>
                <div className="css-qqo5an">{sort === "featured" ? "" : `: ${current?.label}`}</div>
              </div>
              <Chevron className="css-lsckv" />
            </button>
            {menuOpen && (
              <ul className="sort-menu" role="listbox" aria-label="Sort by">
                {SORT_OPTIONS.map((o) => (
                  <li
                    key={o.key}
                    role="option"
                    aria-selected={o.key === sort}
                    tabIndex={0}
                    onClick={() => (onSort(o.key), setMenuOpen(false))}
                    onKeyDown={(e) => e.key === "Enter" && (onSort(o.key), setMenuOpen(false))}
                  >
                    {o.label}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
