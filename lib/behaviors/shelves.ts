/** Horizontal product shelves: arrow buttons, drag-to-scroll, trackpad/touch scroll,
 *  arrows that hide at either end. */
const STEP = 0.9; // fraction of the visible width per arrow click
const DRAG_PX = 6;

const SCROLLER = ".disable-scrollbars, .css-1ragp37";

function enhance(scroller: HTMLElement, host: HTMLElement): () => void {
  const cleanups: Array<() => void> = [];
  const nextBtn = host.querySelector<HTMLElement>(".css-1ojspo7");
  const prevBtn = host.querySelector<HTMLElement>(".css-33o18z");

  const mark = (el: HTMLElement | null, label: string) => {
    if (!el) return;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", label);
    el.tabIndex = 0;
  };
  mark(prevBtn, "Scroll left");
  mark(nextBtn, "Scroll right");

  const by = (dir: number) =>
    scroller.scrollBy({ left: dir * scroller.clientWidth * STEP, behavior: "smooth" });
  const bind = (el: HTMLElement | null, dir: number) => {
    if (!el) return;
    const click = () => by(dir);
    const key = (e: Event) => {
      const k = (e as KeyboardEvent).key;
      if (k === "Enter" || k === " ") { e.preventDefault(); by(dir); }
    };
    el.addEventListener("click", click);
    el.addEventListener("keydown", key);
    cleanups.push(() => { el.removeEventListener("click", click); el.removeEventListener("keydown", key); });
  };
  bind(prevBtn, -1);
  bind(nextBtn, 1);

  const sync = () => {
    const max = scroller.scrollWidth - scroller.clientWidth - 2;
    const hide = (el: HTMLElement | null, h: boolean) => {
      if (!el) return;
      const box = el.closest<HTMLElement>(".css-1mi6w3, .css-16ajtdd") ?? el;
      box.style.opacity = h ? "0" : "1";
      box.style.pointerEvents = h ? "none" : "auto";
    };
    hide(prevBtn, scroller.scrollLeft <= 2);
    hide(nextBtn, scroller.scrollLeft >= max);
  };
  scroller.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync);
  cleanups.push(() => { scroller.removeEventListener("scroll", sync); window.removeEventListener("resize", sync); });
  sync();

  // mouse drag to scroll (touch/trackpad already scroll natively)
  let down = false, moved = false, startX = 0, startLeft = 0;
  const pd = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    down = true; moved = false; startX = e.clientX; startLeft = scroller.scrollLeft;
  };
  const pm = (e: PointerEvent) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > DRAG_PX) { moved = true; scroller.classList.add("is-dragging"); }
    if (moved) scroller.scrollLeft = startLeft - dx;
  };
  const pu = () => { down = false; scroller.classList.remove("is-dragging"); };
  const swallow = (e: Event) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } };
  scroller.addEventListener("pointerdown", pd);
  window.addEventListener("pointermove", pm);
  window.addEventListener("pointerup", pu);
  scroller.addEventListener("click", swallow, true);
  cleanups.push(() => {
    scroller.removeEventListener("pointerdown", pd);
    window.removeEventListener("pointermove", pm);
    window.removeEventListener("pointerup", pu);
    scroller.removeEventListener("click", swallow, true);
  });
  return () => cleanups.forEach((c) => c());
}

export function initShelves(): () => void {
  const cleanups: Array<() => void> = [];
  document.querySelectorAll<HTMLElement>(SCROLLER).forEach((scroller) => {
    const host = scroller.parentElement?.closest<HTMLElement>("div[style]") ?? scroller.parentElement;
    if (host) cleanups.push(enhance(scroller, host));
  });
  return () => cleanups.forEach((c) => c());
}
