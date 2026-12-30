/** Draw the stem and head together so mobile fonts cannot substitute an emoji. */
export default function Arrow({ diagonal = false, className }: { diagonal?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={className}
      width={diagonal ? 18 : 24}
      height="18"
      viewBox={diagonal ? "0 0 18 18" : "0 0 24 18"}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="square"
      strokeLinejoin="miter"
    >
      <path d={diagonal ? "M3 15 15 3M4 3h11v11" : "M1 9h21m-6-6 6 6-6 6"} />
    </svg>
  );
}
