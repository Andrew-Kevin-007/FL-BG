/** Small global behaviours: in-app navigation for internal links, placeholder links don't
 *  jump to top, wishlist hearts toggle. */
type Navigate = (href: string) => void;

const isModified = (e: MouseEvent) => e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0;

export function initMisc(navigate: Navigate): () => void {
  const onClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target || e.defaultPrevented) return;

    const heart = target.closest<HTMLElement>(".wishlist, [data-at='wishlist-icon']");
    if (heart) {
      e.preventDefault(); // the heart sits inside the product link
      heart.classList.toggle("is-on");
      heart.setAttribute("aria-pressed", String(heart.classList.contains("is-on")));
      return;
    }

    const link = target.closest<HTMLAnchorElement>("a[href]");
    if (link && !isModified(e)) {
      const href = link.getAttribute("href") ?? "";
      if (href === "#") {
        e.preventDefault();
      } else if (href.startsWith("/") && !href.startsWith("//") && link.target !== "_blank") {
        e.preventDefault();
        navigate(href);
      }
    }

  };
  document.addEventListener("click", onClick);
  return () => document.removeEventListener("click", onClick);
}
