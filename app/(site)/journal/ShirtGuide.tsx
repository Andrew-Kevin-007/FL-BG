import Link from "next/link";
import Arrow from "@/components/ui/Arrow";
import styles from "./journal.module.css";

const measurements = [
  {
    id: "chest", label: "Chest",
    instruction: "Measure straight across the shirt from one underarm seam to the other. Double that width for the full chest measurement.",
    line: "M110 129H270", ends: "M110 122v14m160-14v14",
  },
  {
    id: "length", label: "Length",
    instruction: "Start at the top of the shoulder, just beside the collar. Run the tape straight down the front to the bottom hem.",
    line: "M157 26V261", ends: "M150 26h14m-14 235h14",
  },
  {
    id: "sleeve", label: "Sleeve",
    instruction: "Straighten the sleeve. Follow the outside edge from the shoulder seam all the way to the end of the cuff.",
    line: "M268 41Q292 49 306 92L357 220", ends: "M265 48l6-14m79 189 14-6",
  },
];

/** The radio group works without hydration and prints all three instructions. */
export default function ShirtGuide() {
  return (
    <section id="material-care" aria-labelledby="fit-title" className={styles.guide}>
      <header>
        <h2 id="fit-title">How to measure a shirt</h2>
        <p>Pick the shirt that fits you best. Button it up, lay it flat and smooth out any creases.</p>
      </header>
      <fieldset className={styles.measurements}>
        <legend className="visually-hidden">Choose a shirt measurement</legend>
        <svg viewBox="0 0 380 286" fill="none" stroke="currentColor" strokeLinejoin="round"
          className={styles.diagram} aria-hidden="true" focusable="false">
          <path fill="#fdfcf8" strokeWidth="1.35" d="M163 24 112 41Q88 49 74 92L23 220 59 235 110 129Q115 193 108 242Q190 286 272 242Q265 193 270 129L321 235 357 220 306 92Q292 49 268 41L217 24Z" />
          <g strokeWidth="1.1">
            <path d="M112 41Q94 81 110 129M268 41Q286 81 270 129M31 200l38 15M349 200l-38 15M185 53v211M195 53v211" />
            <path fill="#e6e3da" d="M163 24Q190 16 217 24L210 44 190 53 170 44Z" />
            <path fill="#fcfbf6" d="M162 24Q171 41 189 53L162 69 153 41ZM218 24Q209 41 191 53L218 69 227 41Z" />
            <path d="M217 24Q190 11 163 24M166 33Q190 26 214 33M110 85h-6M270 85h6M217 86h34v27l-17 5-17-5ZM217 91h34" />
          </g>
          <g strokeWidth=".8" strokeDasharray="2 2.3" opacity=".62">
            <path d="M108 237Q190 281 272 237M116 40Q98 80 114 129M264 40Q282 80 266 129M32 197l38 15M348 197l-38 15M187 54v210" />
            <path d="m156 42 8 22 22-13m38-9-8 22-22-13" />
          </g>
          {[57, 88, 119, 150, 181, 212, 243].map(y => <circle key={y} cx="190" cy={y} r="2" />)}
          {measurements.map(({ id, line, ends }) => (
            <g key={id} className={styles[id]} stroke="#91442c" strokeWidth="2.6">
              <path d={line} pathLength="1" />
              <path d={ends} />
            </g>
          ))}
        </svg>
        <div className={styles.choices}>
          {measurements.map(({ id, label }, index) => (
            <label key={id}>
              <input type="radio" name="measure" value={id} className="visually-hidden"
                defaultChecked={index === 0} aria-describedby={id + "-direction"} />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {measurements.map(({ id, label, instruction }) => (
          <p key={id} id={id + "-direction"} className={styles[id]}>
            <strong>{label}</strong>{instruction}
          </p>
        ))}
      </fieldset>
      <div className={styles.tip}>
        <p>Compare these numbers with the garment measurements on the product page when available. A shirt needs a little more room than your body does.</p>
        <Link href="/shop/all?category=Shirts">Browse shirts <Arrow /></Link>
      </div>
    </section>
  );
}
