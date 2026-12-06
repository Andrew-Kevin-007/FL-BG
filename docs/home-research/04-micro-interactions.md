# 04 Micro-interactions and product presentation: spec for the Blossom homepage rebuild

Status: research spec, read-only. Target stack: Next.js 16, React 19, CSS modules, no animation library.

Evidence tags used below:
- **[E]** evidence: a stated research finding (Baymard, NN/g, WCAG, MDN). Source given.
- **[T]** taste: a design convention with no direct study behind it.
- **[I]** inferred: my own derivation or a value I chose. Verify before relying on it.

Access note: most Baymard product-list and apparel guidance is paywalled. The free pages give headline numbers only. Figures below are the ones the free pages state.

---

## 1. Homepage hero and carousels

| Interaction | Behaviour | Timing | Mobile equivalent | Reduced-motion fallback | Tag |
|---|---|---|---|---|---|
| Hero carousel | Prefer a static hero or static stacked sections. Baymard found static sections performed as well as well-built carousels and were simpler to get right. | n/a | Same | n/a | [E] |
| If a carousel is kept (desktop only) | Auto-rotate. Pause on hover. Stop permanently after the first manual slide change. Controls visible on both sides, high contrast. | 5 to 7 s per slide; up to 10 s for text-heavy slides | Do not auto-rotate. Swipe plus visible dots and prev/next buttons | Never auto-advance under reduce; manual only | [E] Baymard |
| Slide count | Keep to 5 or fewer frames | n/a | Same | Same | [E] NN/g |
| Key content placement | Anything vital must also appear elsewhere on the homepage, because most users never see slide 2 onward | n/a | Same | Same | [E] Baymard |
| Slide text | Real HTML text, not text baked into the image. Mobile crops must be re-art-directed | n/a | Same | Same | [E] Baymard |
| Hero load | Content slower than about 1 s frustrated users; avoid heavy animated hero media | target under 1 s to first hero paint | Same | Poster image, no autoplay video | [E] Baymard (1 s), [I] threshold use |

Recommendation for Blossom: static hero plus static "shop by use" tiles (shirts, sportswear, workwear, uniforms). Skip the carousel. This matches the Baymard evidence and the no-animation-library constraint.

## 2. Product card

### 2.1 Hover image swap (second image)
- **Trigger:** `:hover` on the card, and `:focus-visible` on the card link so keyboard users get the same view.
- **Behaviour:** Crossfade to a second image, which should show the garment worn or in use. Baymard found that a thumbnail showing the product in use was among the best-performing hover content for apparel.
- **Mechanics:** Stack two `<img>` elements. Animate only `opacity` (no layout properties). Preload the second image on `pointerenter` or on card mount with `loading="lazy"` after the first render.
- **Timing [I]:** 200 to 250 ms, `cubic-bezier(0.2, 0, 0, 1)`.
- **Mobile equivalent:** No hover exists. Show the second image as a swipe within the card, with visible dots below it. Baymard: indicators must be visible by default on mobile, and REI and Kate Spade used swipe or large dots.
- **Reduced-motion fallback:** Keep the swap; it is a fade (opacity), not motion. Under reduce, set duration to 0 ms so the change is instant.
- **Evidence:** [E] Baymard: showing extra thumbnails on hover helps users judge items. 70% vs 76% figure conflict: the figure does not appear in the free article I fetched, so do not quote it. Hover-only extra imagery with no visible cue is a failure: "never give no indication that extra thumbnails exist" [E].
- **Thumbnail count for apparel [E]:** Baymard says apparel needs more than the general minimum, 5 to 15 thumbnails across the product page. The card itself needs only the hover pair.

### 2.2 Colour swatches
- **Trigger:** Always visible on the card (not hover-only).
- **Behaviour:** Up to 4 swatch dots, then "+N". Click or tap a swatch to change the card image to that colourway. Do not make swatches hover-only.
- **Timing [I]:** Swatch ring transition 150 ms ease-out.
- **Mobile:** Same, tap target at least 24 px, see section 8.
- **Reduced motion:** Ring change instant.
- **Evidence:** [E] Baymard: 57% of sites do not make all colour swatches available in mobile list items for visually driven products. So show all swatches on mobile too.

### 2.3 Quick-add with size
- **Trigger:** Card hover (desktop) shows a size row across the bottom of the image. Mobile: a visible "Add" button with a size sheet.
- **Behaviour:** Sizes as buttons. Unavailable sizes are struck through and not hidden. Selecting a size adds to bag and shows a confirmation.
- **Timing [I]:** Size row slides up 200 ms, opacity and translate only.
- **Mobile:** Always visible "Add". Opens a bottom sheet (section 4) with size buttons.
- **Reduced motion:** No slide; opacity fade only, or instant.
- **Evidence:** [E] Baymard's apparel sizing finding (from earlier article): size selection is critical to finding suitable products. [T] that quick-add on card is a good pattern; no study isolates it for apparel.

### 2.4 "New" label
- **Behaviour:** Small text badge, top-left of the image, static. No pulse, no animation.
- **Evidence:** [T]. Keep static; motion on badges reads as ads.

### 2.5 Price display
- **Behaviour:** Show price on the card always, with the compare-at price struck through when on sale. Show the price in the same line as the name, not hidden on hover.
- **Evidence:** [E] Baymard found that 67% of sites do not show unit prices for variable quantities. This is a related but not identical point, so apply it only where pack sizes vary (for example, multi-pack socks, not shirts).

## 3. Product details without a separate page

| Pattern | Evidence | Verdict for Blossom |
|---|---|---|
| Quick view modal | Baymard: quick views suit visually driven apparel (the larger image is often enough). They add friction for spec-driven products (uniform fabric specs, workwear durability). No failure rate given. Quick views were also accidentally clicked, blocking the path to the product page. | Use for apparel. Make the card title a real link so a mis-tap still reaches the product page. |
| Inline expand (accordion under card) | No specific study found. | Taste. Avoid: it breaks the grid. |
| Drawer / slide-over | No direct study found. Used for cart. | Use for the bag and the size sheet, not product detail. |
| Baymard on order of work | Improve the core list first (list view, item info, comparison), then add quick view for mixed catalogs. | Build the product page to be good before adding quick view. |

Recommendation: product page remains the detail surface. Quick view is an optional add-on for the shirt and sportswear grids, not for uniforms or workwear, where the spec matters. [I]

## 4. Header behaviour on scroll

- **Trigger:** Scroll direction, with a threshold of a few pixels so the header does not flicker.
- **Behaviour:** Hide on scroll down past the hero; reveal on any upward scroll. Keep the logo, bag and menu button always reachable.
- **Timing:** 300 to 400 ms slide, per NN/g's Page Laubheimer as relayed by a Smashing summary (secondary source; check NN/g's article before quoting). Easing `cubic-bezier(0.2, 0, 0, 1)`.
- **Mobile:** Hide-on-scroll-down is recommended to give reading space (Adobe XD guide). Keep bag count visible when hidden is a [T] choice.
- **Accessibility [E]:** NN/g and Smashing note sticky menus need care for zoom, keyboard navigation and anchor jumps. When the header hides, focus must not land in a hidden element; use `inert` or `visibility: hidden` after the transition.
- **Reduced motion:** Header snaps (no slide) but still hides and reveals.

## 5. Link, button and underline hover

- **Underline draw (links):** `background-size` 0 to 100% left-to-right, 250 ms ease-out, on hover and focus-visible. Remove on leave by sliding out to the right. [T] (timing is inferred).
- **Button:** Background or text colour change, 150 to 200 ms. Do not scale buttons on hover (layout jank and a motion trigger).
- **Reduced motion:** Underline appears instantly; colour change allowed.
- **Focus state:** Always a visible outline, separate from the hover effect. Do not rely on the underline alone for focus.

Durations in this section are my values [I], not measured.

## 6. Image loading

- **Blur-up:** Tiny base64 or 20 px JPEG placeholder, blurred, swapped for the full image on load with a 300 ms opacity fade. Use `next/image` `placeholder="blur"` if the image is a static import, or a generated blurDataURL.
- **Fade-in:** Image opacity 0 to 1 over 300 ms on `load`. Keep the card aspect ratio fixed (CSS `aspect-ratio`) so nothing shifts. This is what protects CLS.
- **Evidence:** [E] Baymard: slow loads frustrate users past about 1 s. [T] blur-up itself.
- **Reduced motion:** Fade disabled, image appears at once.

## 7. Scroll reveal

- **Restraint:** Reveal each product row once, with a 12 to 16 px translate and opacity 0 to 1, 400 ms, `IntersectionObserver` with `threshold: 0.15`. No reveal on the hero, no reveal on text-heavy sections.
- **Never hide content that is needed** if JavaScript fails: render visible by default and add the reveal class only after hydration.
- **Reduced motion:** No translate; no reveal at all.
- **Evidence:** [T] for the values. Restraint is the consensus view, not a measured result.

## 8. Mobile navigation and thumb zone

- **Primary nav:** Do not hide the main categories behind a hamburger alone. NN/g's quantitative study found hidden navigation less discoverable than visible or partially visible navigation. Use a visible category row (horizontal, scrollable) plus a labelled "Menu" button.
- **Thumb zone:** Place the most-used actions (search, bag, filter, size sheet trigger) in the bottom third. Source: thumb-zone research via Smashing and Toptal, citing Steven Hoober's finding that about 75% of users use one thumb. [E] for the one-thumb finding (secondary); the zone diagram itself is an illustration, not a measured boundary.
- **Bottom sheet:** For size and filter. Opens 250 ms ease-out, closes on drag or tap of scrim. Escape key and a close button always present.
- **Reduced motion:** Sheet appears instantly.

## 9. Accessibility

- **Reduced motion [E, MDN]:** Use `@media (prefers-reduced-motion: reduce)`. Remove scale and pan (vestibular triggers). Opacity changes are the acceptable substitute. Put the override after the base rule or raise specificity.
  ```css
  @media (prefers-reduced-motion: reduce) {
    .card-media { transition-duration: 0ms; }
  }
  ```
  [I] Also set `scroll-behavior: auto` on reduce.
- **Touch targets [E, WCAG 2.2]:** SC 2.5.8 (AA) requires at least 24 by 24 CSS px, with spacing exceptions. SC 2.5.5 (enhanced, AAA in WCAG 2.1) is 44 by 44 px. [I] Recommend 44 px for every primary control (bag, add, size, swatch) on mobile, since the AA floor is easy to miss and 44 px is the common practical target. The 44 px figure is not verified by the NN/g search; the number comes from WCAG 2.5.5.
- **Focus:** WCAG 2.4.13 (Focus Appearance) was not verified by my fetch, because the page did not cover it. Use a visible 2 px outline with at least 3:1 contrast against adjacent colours as a working rule. [I] Confirm against the 2.4.13 page before shipping.
- **Hover-only content:** Never. Every hover reveal (second image, size row) needs a focus and a tap equivalent. Baymard and the Shopify forum threads show the mobile gap is a repeat failure.
- **Carousel controls:** Named buttons with accessible names, not icons alone.

## 10. Premium brand references (not verified)

I did not verify the interaction behaviour of Aesop, COS, Arket or Jacquemus. My searches returned no case study for them. Inspect their live sites in dev tools before citing any of them as a model.

Awwwards: a fashion filter lists 2026 Site of the Day winners (one example seen: Lacoste Ace Breaker, August 2026). I did not check whether any uses a product-card hover. Treat the Awwwards winners as unverified leads, not evidence.

## 11. Summary: what the evidence supports

Supported by a stated finding:
- Static homepage over a carousel (Baymard).
- If carousel: 5 to 7 s rotation, pause on hover, stop after manual change, no mobile auto-rotate (Baymard).
- 5 or fewer frames (NN/g).
- Show all colour swatches on mobile (Baymard).
- Hover-revealed second image for apparel, with a visible cue and a mobile swipe (Baymard).
- Quick view for apparel, not for spec-driven products (Baymard).
- Visible navigation over hidden hamburger (NN/g).
- 24 px AA and 44 px enhanced target size (WCAG).
- Reduced-motion: remove scale and pan, keep opacity (MDN).

Taste or inferred (no study behind the values):
- All durations and easings in sections 2 to 8 (200 to 400 ms, cubic-bezier(0.2, 0, 0, 1)).
- Underline draw style, bottom sheets, scroll reveal values, blur-up.
- "New" badge treatment, inline expand avoidance, header behaviour details beyond the 300 to 400 ms figure.

## 12. Open items before build

1. Check NN/g's sticky header article directly for the 300 to 400 ms figure.
2. Check WCAG 2.4.13 Focus Appearance for the exact focus rule.
3. Inspect two or three live fashion sites in dev tools to test any duration value here against real behaviour.
4. Decide quick-view scope with real Blossom catalogue data (which SKUs are apparel vs uniforms).
