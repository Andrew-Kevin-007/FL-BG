/** Hero carousel: autoplay, dots, prev/next, pause, swipe, keyboard. Works on the
 *  existing markup (track = first child, slides = its children). */
const AUTOPLAY_MS = 6000;
const SWIPE_PX = 50;
const PLAY_PATH = "M8 5v14l11-7z";

export function initHero(): () => void {
  const root = document.querySelector<HTMLElement>('[aria-label="Auto-play carousel"]');
  const track = root?.firstElementChild as HTMLElement | null;
  if (!root || !track) return () => {};

  const slides = Array.from(track.children) as HTMLElement[];
  const dots = Array.from(root.querySelectorAll<HTMLElement>('[aria-label^="Slide "]'));
  const prev = root.querySelector<HTMLButtonElement>('button[aria-label="Previous"]');
  const next = root.querySelector<HTMLButtonElement>('button[aria-label="Next"]');
  const pause = root.querySelector<HTMLButtonElement>('button[aria-label*="carousel autoplay"]');
  const pausePath = pause?.querySelector("path") ?? null;
  const pauseD = pausePath?.getAttribute("d") ?? "";

  const activeCls = dots.find((d) => d.getAttribute("aria-current") === "true")?.className ?? "";
  const idleCls = dots.find((d) => d.getAttribute("aria-current") !== "true")?.className ?? "";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // The page ships trailing clone slides for looping; the real count is the dot count.
  const count = dots.length || slides.length;
  let index = 0;
  let playing = !reduced;
  let timer: number | undefined;
  const cleanups: Array<() => void> = [];

  const EASE = "transform 0.6s cubic-bezier(0.22, 0.61, 0.36, 1)";
  const place = (pos: number, animate: boolean) => {
    track.style.transition = animate ? EASE : "none";
    track.style.transform = `translateX(${-pos * 100}%)`;
  };
  const paint = () => {
    slides.forEach((s, i) => s.setAttribute("aria-hidden", String(i % count !== index)));
    dots.forEach((d, i) => {
      d.className = i === index ? activeCls : idleCls;
      d.setAttribute("aria-current", String(i === index));
    });
  };
  // seamless loop: slide onto the trailing clone, then snap back to the real slide
  const go = (target: number) => {
    const hasClone = slides.length > count;
    if (target >= count && hasClone) {
      place(count, true);
      window.setTimeout(() => place(0, false), 650);
    } else if (target < 0 && hasClone) {
      place(count, false);
      void track.offsetWidth; // flush so the jump is not animated
      place(count - 1, true);
    } else {
      place(((target % count) + count) % count, true);
    }
    index = ((target % count) + count) % count;
    paint();
    restart();
  };
  const stop = () => window.clearInterval(timer);
  const restart = () => {
    stop();
    if (playing && !document.hidden) timer = window.setInterval(() => go(index + 1), AUTOPLAY_MS);
  };
  const on = <T extends EventTarget>(el: T | null, ev: string, fn: EventListener) => {
    if (!el) return;
    el.addEventListener(ev, fn);
    cleanups.push(() => el.removeEventListener(ev, fn));
  };

  on(prev, "click", () => go(index - 1));
  on(next, "click", () => go(index + 1));
  dots.forEach((d, i) => {
    d.style.cursor = "pointer";
    d.setAttribute("role", "button");
    on(d, "click", () => go(i));
  });
  on(pause, "click", () => {
    playing = !playing;
    pause?.setAttribute("aria-label", playing ? "Pause carousel autoplay" : "Play carousel autoplay");
    pausePath?.setAttribute("d", playing ? pauseD : PLAY_PATH);
    restart();
  });
  on(document, "visibilitychange", restart);

  // swipe / drag
  let startX: number | null = null;
  on(root, "pointerdown", ((e: PointerEvent) => { startX = e.clientX; }) as EventListener);
  on(root, "pointerup", ((e: PointerEvent) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > SWIPE_PX) go(index + (dx < 0 ? 1 : -1));
  }) as EventListener);
  on(root, "pointercancel", () => { startX = null; });

  // keyboard when the carousel has focus
  root.tabIndex = 0;
  on(root, "keydown", ((e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") go(index - 1);
    if (e.key === "ArrowRight") go(index + 1);
  }) as EventListener);

  place(0, false);
  paint();
  restart();
  return () => { stop(); cleanups.forEach((c) => c()); };
}
