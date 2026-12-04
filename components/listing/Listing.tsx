"use client";

import { useMemo, useState } from "react";
import FilterSidebar from "./FilterSidebar";
import ListingHeader from "./ListingHeader";
import ProductCard from "./ProductCard";
import { useMarket } from "@/components/shop/MarketProvider";
import { localizedProduct } from "@/lib/market";
import { PRODUCTS, type Product } from "@/lib/data/products";
import { emptyFilters, matches, priceBounds, sortProducts, type FilterState, type SortKey } from "@/lib/listing/filtering";

const COLUMNS = 3;
const PHONE_QUERY = "(max-width: 900px)";

const toRows = (items: Product[]) =>
  Array.from({ length: Math.ceil(items.length / COLUMNS) }, (_, i) => items.slice(i * COLUMNS, (i + 1) * COLUMNS));

/** Collection page: header (count, filter toggle, sort), filter sidebar and 3-column grid. */
export default function Listing({ title }: { title: string }) {
  const { market } = useMarket();
  const products = useMemo(() => PRODUCTS.map((product) => localizedProduct(product, market)), [market]);
  return <Catalogue key={market.country} title={title} products={products} />;
}

function Catalogue({ title, products }: { title: string; products: Product[] }) {
  const bounds = priceBounds(products);
  const [filters, setFilters] = useState<FilterState>(() => emptyFilters(bounds));
  const [sort, setSort] = useState<SortKey>("featured");
  /** null = layout default (open on desktop, closed on phones, decided in CSS); boolean = the shopper's choice. */
  const [filtersChoice, setFiltersChoice] = useState<boolean | null>(null);
  // From the default, the visible state is "open" on desktop and "closed" on phones; flip that.
  const toggleFilters = () => setFiltersChoice((c) => (c === null ? window.matchMedia(PHONE_QUERY).matches : !c));

  const visible = useMemo(() => sortProducts(products.filter((p) => matches(p, filters)), sort), [filters, products, sort]);
  const reset = () => setFilters(emptyFilters(bounds));

  return (
    <main tabIndex={-1} id="mainContent" className="css-gbdqd8">
      <div className="css-3mig4u">
        <div className="css-s0azom">
          <ListingHeader
            title={title}
            count={visible.length}
            filtersChoice={filtersChoice}
            onToggleFilters={toggleFilters}
            sort={sort}
            onSort={setSort}
          />
          <div className="css-1cnvn0h">
            <div className={`css-19ez353${filtersChoice === null ? " filters-default" : ""}`}>
              {filtersChoice !== false && <FilterSidebar filters={filters} bounds={bounds} onChange={setFilters} onReset={reset} />}
              <div className="css-1jumelo">
                <div className="css-1k7lvc4">
                  <div className="css-1ago99h">
                    {visible.length === 0 ? (
                      <div className="listing-empty">
                        <p>No products match these filters.</p>
                        <button className="css-1rbp3h5" onClick={reset}>
                          Reset filters
                        </button>
                      </div>
                    ) : (
                      toRows(visible).map((row) => (
                        <div className="css-h5w17f" key={row[0].slug}>
                          {row.map((p) => (
                            <ProductCard key={p.slug} product={p} />
                          ))}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
