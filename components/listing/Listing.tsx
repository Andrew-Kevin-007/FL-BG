"use client";

import { Suspense, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import FilterSidebar, { FACETS } from "./FilterSidebar";
import ProductCard from "./ProductCard";
import { useMarket } from "@/components/shop/MarketProvider";
import { localizedProduct } from "@/lib/market";
import type { Product } from "@/lib/data/products";
import { matchingProducts, preferredColour, SORT_OPTIONS } from "@/lib/listing/filtering";
import s from "./listing.module.css";

export default function Listing({ products }: { products: Product[] }) {
  return <Suspense fallback={<Collection products={products} query="" />}>
    <FilteredCollection products={products} />
  </Suspense>;
}

function FilteredCollection({ products }: { products: Product[] }) {
  const params = useSearchParams();
  return <Collection products={products} query={params.toString()} />;
}

function Collection({ products: inventory, query }: { products: Product[]; query: string }) {
  const { market, money } = useMarket();
  const products = useMemo(() => inventory.map((product) => localizedProduct(product, market)), [inventory, market]);
  const current = new URLSearchParams(query);
  const selected = matchingProducts(products, current);
  const colours = current.getAll("colour");
  const sizes = current.getAll("size");
  const modal = useRef<HTMLDialogElement>(null);
  const filters = FACETS.flatMap(name => [...new Set(current.getAll(name))].map(value => ({ name, value })));
  const question = current.get("q")?.trim();
  const category = current.getAll("category");
  const heading = category.length === 1 && products.some(p => p.category === category[0]) ? category[0] : "The collection";
  const preview = inventory.some((product) => product.preview);
  const roomy = current.get("view") === "roomy";
  function update(next: URLSearchParams) {
    const query = next.toString();
    window.history.pushState(null, "", query ? `?${query}` : window.location.pathname);
  }
  function set(name: string, value: string) {
    const next = new URLSearchParams(current);
    if (value) next.set(name, value);
    else next.delete(name);
    update(next);
  }
  function chipLabel(name: string, value: string) {
    if (name === "min") return `From ${money(Number(value))}`;
    if (name === "max") return `Up to ${money(Number(value))}`;
    const labels: Record<string, string> = { new: "New arrivals", stock: "Available now", discount: "Reduced price" };
    return labels[name] ?? value;
  }
  return (
    <main id="mainContent" tabIndex={-1} className={s.page}>
      <div className={s.heading}>
        <div className={s.title}>
          <h1>{question ? "Search the collection" : heading}</h1>
          <span className={s.count} role="status">{selected.length} {selected.length === 1 ? "piece" : "pieces"}</span>
        </div>
        {(question || heading === "The collection") && <p>{question ? `Results for “${question}”` : "Shirts, sportswear and workwear from our Dindigul workshop."}</p>}
        {preview && <small>Collection preview · Sample styles and prices</small>}
      </div>
      <div className={s.toolbar}>
        <button type="button" aria-haspopup="dialog" onClick={() => modal.current?.showModal()}>Filter{filters.length ? ` (${filters.length})` : ""}</button>
        <label className={s.sort}><span>Sort</span> <select aria-label="Sort pieces" value={current.get("sort") || "featured"} onChange={(event) => set("sort", event.target.value === "featured" ? "" : event.target.value)}>
          {SORT_OPTIONS.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}
        </select></label>
        <button type="button" className={s.view} onClick={() => set("view", roomy ? "" : "roomy")}>{roomy ? "Grid view" : "Larger view"}</button>
      </div>
      {(filters.length > 0 || question) && <div className={s.chips}>
        {question && <button type="button" onClick={() => set("q", "")} aria-label={`Remove search ${question}`}>{question} ×</button>}
        {filters.map(({ name, value }) => <button key={name + value} type="button" onClick={() => {
          const next = new URLSearchParams(current); next.delete(name, value); update(next);
        }} aria-label={`Remove ${chipLabel(name, value)} filter`}>{chipLabel(name, value)} ×</button>)}
        {filters.length > 1 && <button type="button" onClick={() => {
          const next = new URLSearchParams(current);
          for (const name of FACETS) next.delete(name);
          update(next);
        }}>Clear filters</button>}
      </div>}
      {selected.length > 0 ? (
        <div className={`${s.grid} ${roomy ? s.roomy : ""}`}>{selected.map(product => {
          const colour = preferredColour(product, colours, sizes);
          return <ProductCard key={product.slug + ":" + colour} product={product} roomy={roomy} initialColour={colour} />;
        })}</div>
      ) : (
        <div className={s.empty}><h2>{products.length ? "No pieces in this selection" : "The collection is being prepared"}</h2>
          {products.length ? <button type="button" onClick={() => update(new URLSearchParams())}>View all pieces</button> : <Link href="/journal">Read the Journal</Link>}
        </div>
      )}
      <dialog ref={modal} className={s.dialog} aria-labelledby="collection-filters" onClose={() => modal.current?.querySelector("form")?.reset()}>
        <div className={s.dialogHeader}><h2 id="collection-filters">Refine the collection</h2>
          <button type="button" aria-label="Close filters" onClick={() => modal.current?.close()}>Close</button></div>
        <FilterSidebar key={current.toString()} products={products} current={current} onApply={next => {
          update(next); modal.current?.close();
        }} />
      </dialog>
    </main>
  );
}
