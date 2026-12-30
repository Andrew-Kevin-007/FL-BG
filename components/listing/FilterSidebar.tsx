"use client";

import { useState } from "react";
import { useMarket } from "@/components/shop/MarketProvider";
import { COLOURS, SIZES, SWATCHES, type Colour, type Product } from "@/lib/data/products";
import { matchingProducts, priceBounds } from "@/lib/listing/filtering";
import s from "./listing.module.css";

export const FACETS = ["category", "colour", "size", "min", "max", "new", "stock", "discount"] as const;

function Checks({ name, title, values, selected }: { name: string; title: string; values: string[]; selected: string[] }) {
  return (
    <fieldset className={s.checks}>
      <legend>{title}</legend>
      <div>{values.map((value) => (
        <label key={value}><input type="checkbox" name={name} value={value} defaultChecked={selected.includes(value)} />
          {name === "colour" && <span className={s.sample} aria-hidden="true" style={{ backgroundColor: SWATCHES[value as Colour] }} />}
          {value}
        </label>
      ))}</div>
    </fieldset>
  );
}

export default function FilterSidebar({ products, current, onApply }: {
  products: Product[]; current: URLSearchParams; onApply: (next: URLSearchParams) => void;
}) {
  const { money, market, colourLabel } = useMarket();
  const [min, max] = priceBounds(products);
  const categories = [...new Set(products.map((product) => product.category))];
  const [draft, setDraft] = useState<URLSearchParams | null>(null);
  const pending = draft ?? current;
  const count = matchingProducts(products, pending).length;
  const inverted = Boolean(pending.get("max")) && Number(pending.get("min")) > Number(pending.get("max"));
  function selection(data: FormData) {
    const next = new URLSearchParams(current);
    for (const name of FACETS) {
      next.delete(name);
      for (const value of data.getAll(name)) if (typeof value === "string" && value) next.append(name, value);
    }
    return next;
  }
  return (
    <form className={s.filterForm} onReset={event => {
      const minInput = event.currentTarget.elements.namedItem("min") as HTMLInputElement;
      minInput.setCustomValidity("");
      setDraft(null);
    }} onSubmit={(event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const minInput = form.elements.namedItem("min") as HTMLInputElement;
      const high = data.get("max");
      if (high && Number(data.get("min")) > Number(high)) {
        minInput.setCustomValidity("The minimum price cannot exceed the maximum.");
        minInput.reportValidity();
        return;
      }
      onApply(selection(data));
    }} onInput={(event) => {
      const minInput = event.currentTarget.elements.namedItem("min") as HTMLInputElement;
      minInput?.setCustomValidity("");
      setDraft(selection(new FormData(event.currentTarget)));
    }}>
      <Checks name="category" title="Category" values={categories} selected={current.getAll("category")} />
      <Checks name="colour" title={colourLabel} values={COLOURS.filter((colour) => products.some((product) => product.colours.includes(colour)))} selected={current.getAll("colour")} />
      <Checks name="size" title="Size" values={SIZES.filter(size => products.some(product => product.sizes.includes(size)))} selected={current.getAll("size")} />
      <fieldset className={s.checks}>
        <legend>Price in {market.currency}</legend>
        <div className={s.range}>
          <label>From<input type="number" name="min" inputMode="decimal" min="0" step="0.01" defaultValue={current.get("min") ?? ""} placeholder={money(min)} /></label>
          <label>To<input type="number" name="max" inputMode="decimal" min="0" step="0.01" defaultValue={current.get("max") ?? ""} placeholder={money(max)} /></label>
        </div>
      </fieldset>
      <fieldset className={s.checks}>
        <legend>Selection</legend>
        <div>
          <label><input type="checkbox" name="new" value="1" defaultChecked={current.get("new") === "1"} />New arrivals</label>
          <label><input type="checkbox" name="stock" value="1" defaultChecked={current.get("stock") === "1"} />Available now</label>
          <label><input type="checkbox" name="discount" value="1" defaultChecked={Boolean(current.get("discount"))} />Reduced price</label>
        </div>
      </fieldset>
      <div className={s.formFoot}>
        <button className={s.primary} type="submit" disabled={!count && !inverted}><span aria-live="polite">
          {inverted ? "Check price range" : count ? `Show ${count} ${count === 1 ? "piece" : "pieces"}` : "No matches"}
        </span></button>
        <button type="button" onClick={() => onApply(selection(new FormData()))}>Clear filters</button>
      </div>
    </form>
  );
}
