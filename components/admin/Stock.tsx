import { useState } from "react";
import { COLOURS, SIZES, type Colour, type Size } from "@/lib/data/products";
import type { AdminVariant } from "@/lib/commerce/types";
import s from "./inventory.module.css";

export default function Stock({ variants, onChange, initialColour }: {
  initialColour?: Colour;
  variants: AdminVariant[]; onChange: (rows: AdminVariant[]) => void;
}) {
  const [colour, setColour] = useState<Colour>(initialColour ?? variants[0]?.colour ?? "White");
  const colours = [...new Set([...variants.map(v => v.colour), colour])];
  const rows = variants.filter(v => v.colour === colour);
  const unused = COLOURS.filter(c => !colours.includes(c));

  function setQuantity(size: Size, input: string) {
    const other = variants.filter(v => v.colour !== colour || v.size !== size);
    const reserved = rows.find(v => v.size === size)?.reserved ?? 0;
    onChange(input === "" && !reserved ? other : [
      ...other, { size, colour, reserved, onHand: input === "" ? NaN : Number(input) },
    ]);
  }

  return <fieldset className={s.stock}>
    <legend>Stock by size</legend>
    <div className={s.fields}>
      <label>Colour
        <select value={colour} onChange={e => setColour(e.target.value as Colour)}>
          {colours.map(c => <option key={c}>{c}</option>)}
          {!!unused.length && <optgroup label="Add a colour">{unused.map(c => <option key={c}>{c}</option>)}</optgroup>}
        </select>
      </label>
      <p>{variants.reduce((sum, v) => sum + (v.onHand || 0) - v.reserved, 0)} available across all colours</p>
    </div>
    <p>Enter total stock. Leave unoffered sizes blank. Use 0 for sold out.</p>
    <div className={s.sizes}>
      {SIZES.map(size => {
        const row = rows.find(v => v.size === size);
        return <label key={size}>{size}
          <input type="number" aria-label={colour + " " + size} inputMode="numeric" min={row?.reserved ?? 0}
            max={100000} required={!!row?.reserved} placeholder="—" value={row && Number.isFinite(row.onHand) ? row.onHand : ""}
            onChange={e => setQuantity(size, e.target.value)} />
          {!!row?.reserved && <small>{row.reserved} held</small>}
        </label>;
      })}
    </div>
    {colours.length > 1 && <div className={s.colours}>
      {colours.map(c => <button type="button" key={c} aria-pressed={colour === c} onClick={() => setColour(c)}>
        {c} · {variants.filter(v => v.colour === c).reduce((sum, v) => sum + (v.onHand || 0), 0)}
      </button>)}
    </div>}
  </fieldset>;
}
