import Image from "next/image";
import { useState } from "react";
import type { Colour, Photo } from "@/lib/data/products";
import { preparePhoto } from "@/lib/commerce/prepare-photo";
import s from "./inventory.module.css";

export default function Photos({ photos, colours, onChange, onProcessing }: {
  photos: Photo[]; colours: Colour[]; onChange: (photos: Photo[]) => void; onProcessing: (value: boolean) => void;
}) {
  const [hanger, setHanger] = useState(false);
  const [notice, setNotice] = useState("");
  async function add(files: File[]) {
    if (!files.length) return;
    if (files.length + photos.length > 6) return setNotice("Choose up to six photos in total.");
    onProcessing(true);
    setNotice("Preparing photos…");
    try {
      const next = [...photos];
      for (const file of files) {
        const src = await preparePhoto(file, hanger);
        if (!next.some(p => p.src === src)) next.push({ src });
      }
      onChange(next);
      setNotice("Check the crop and colour before saving.");
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Choose another photo.");
    } finally {
      onProcessing(false);
    }
  }
  function preview(src: string) {
    return src.startsWith("/api/") ? src + "?owner=1" : src;
  }
  return <fieldset>
    <legend>Photos</legend>
    <label>Photo treatment
      <select value={hanger ? "hang" : "original"} onChange={e => { setHanger(e.target.value === "hang"); setNotice(""); }}>
        <option value="original">Original photo</option>
        <option value="hang">Shirt on a hanger</option>
      </select>
    </label>
    <p>{hanger ? "Lay one shirt flat on a plain, contrasting surface. Leave a border around the whole shirt. Check the edges and collar before saving."
      : "Include the entire garment. Photos are centred in a 4:5 frame."}</p>
    {photos.length > 0 && <p>The first photo appears in the collection. Tap a photo to download a copy.</p>}
    <div className={s.photos}>{photos.map((photo, i) => <div key={photo.src.slice(-80) + i}>
      <a href={preview(photo.src)} download={"blossom-" + (i + 1) + (photo.src.startsWith("data:") ? ".jpg" : ".webp")} aria-label="Download photo to check details"><Image alt={"Photo " + (i + 1)} width={160} height={200} unoptimized src={preview(photo.src)} /></a>
      <label>Show for<select value={photo.colour ?? ""} onChange={e => {
        const colour = e.target.value as Colour | "";
        onChange(photos.map(p => p === photo ? { ...p, colour: colour || undefined } : p));
      }}>
        <option value="">All colours</option>
        {[...new Set(photo.colour ? [...colours, photo.colour] : colours)].map(c => <option key={c}>{c}</option>)}
      </select></label>
      {i > 0 && <button type="button" onClick={() => onChange([photo, ...photos.filter(p => p !== photo)])}>Use as cover</button>}
      <button type="button" onClick={() => onChange(photos.filter(p => p !== photo))}>Remove photo</button>
    </div>)}</div>
    {photos.length < 6 && <label>Add photos<input type="file" multiple accept="image/jpeg,image/png,image/webp"
      onChange={event => { void add(Array.from(event.target.files ?? [])); event.target.value = ""; }} /></label>}
    <p role="status">{notice}</p>
  </fieldset>;
}
