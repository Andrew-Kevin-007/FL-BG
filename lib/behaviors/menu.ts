/** Mega-menu (hover / focus / Esc), sticky-header shadow. Panels are the nav's
 *  `.css-1iriafd` blocks, in the same order as the top-level categories. */
const CLOSE_DELAY_MS = 120;

export function initMenu(): () => void {
  const nav = document.querySelector<HTMLElement>("nav.css-zaz9mi");
  const bar = document.querySelector<HTMLElement>(".css-11jy8qo");
  const header = document.querySelector<HTMLElement>(".css-1sqetoh");
  if (!nav || !bar) return () => {};

  const items = Array.from(nav.querySelectorAll<HTMLElement>('[data-at="mega-menu"] .css-1twounz'));
  const panels = Array.from(nav.querySelectorAll<HTMLElement>(".css-1iriafd"));
  const cleanups: Array<() => void> = [];
  let closeTimer: number | undefined;

  const closeAll = () => {
    panels.forEach((p) => p.classList.remove("mm-open"));
    items.forEach((i) => i.classList.remove("mm-active"));
  };
  const open = (i: number) => {
    window.clearTimeout(closeTimer);
    closeAll();
    const panel = panels[i];
    if (!panel) return;
    panel.style.top = `${bar.getBoundingClientRect().bottom}px`;
    panel.classList.add("mm-open");
    items[i]?.classList.add("mm-active");
  };
  const scheduleClose = () => {
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(closeAll, CLOSE_DELAY_MS);
  };
  const on = (el: EventTarget, ev: string, fn: EventListener, opts?: AddEventListenerOptions) => {
    el.addEventListener(ev, fn, opts);
    cleanups.push(() => el.removeEventListener(ev, fn));
  };

  items.forEach((item, i) => {
    on(item, "mouseenter", () => open(i));
    on(item, "focusin", () => open(i));
    on(item, "mouseleave", scheduleClose);
  });
  panels.forEach((panel) => {
    on(panel, "mouseenter", () => window.clearTimeout(closeTimer));
    on(panel, "mouseleave", scheduleClose);
  });
  on(nav, "click", closeAll); // following a link closes the menu
  on(document, "keydown", ((e: KeyboardEvent) => { if (e.key === "Escape") closeAll(); }) as EventListener);
  on(window, "scroll", closeAll, { passive: true });

  if (header) {
    const shadow = () => header.classList.toggle("is-stuck", window.scrollY > 4);
    on(window, "scroll", shadow, { passive: true });
    shadow();
  }
  return () => { window.clearTimeout(closeTimer); closeAll(); cleanups.forEach((c) => c()); };
}
