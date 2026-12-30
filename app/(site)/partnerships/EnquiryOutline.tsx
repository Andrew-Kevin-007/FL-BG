"use client";

import { useState } from "react";
import styles from "./partnerships.module.css";

const outline = [
  "Garments and colours",
  "Quantity and size range",
  "What to keep or change from the current uniform",
  "Fitting date",
  "Delivery date and location",
].map(field => field + " — ").join("\n\n");

export default function EnquiryOutline() {
  const [result, setResult] = useState<"ready" | "copied" | "manual">("ready");
  async function copy() {
    try {
      await navigator.clipboard.writeText(outline);
      setResult("copied");
    } catch {
      setResult("manual");
    }
  }
  return (
    <div className={styles.outline}>
      <button type="button" onClick={copy}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.45">
          {result === "copied" ? <path d="m2 10 5 5L18 4" /> : <path d="M7 6h10v12H7ZM13 4V2H3v12h2" />}
        </svg>
        Copy enquiry outline
      </button>
      <p role="status">{result === "copied" ? "Copied. Paste it into your notes or email and fill in the details." :
        result === "manual" ? "Select the outline below to copy it into your notes." : ""}</p>
      {result === "manual" && <pre tabIndex={0}>{outline}</pre>}
    </div>
  );
}
