# Design tokens

Theme idea (from 18 Dec): **coffee, chocolate and gold**. A warm, high-end store in deep chocolate browns with burnished gold details, so the walnut, teak and sheesham in the product photos sit in the same palette.
Tokens become CSS variables in `frontend/src/app/globals.css` and Tailwind theme names, so a change here is a change everywhere (the admin portal and Showroom included).

## Colour

| Token | Hex | Use |
|---|---|---|
| `--color-bg` | `#2A1A11` | Page background (dark chocolate), with a soft gold glow top right |
| `--color-surface` | `#352218` | Cards, forms, panels |
| `--color-surface-alt` | `#402A1D` | Image wells, table rows, inputs |
| `--color-ink` | `#F7EDDD` | Headings and body text (ivory) |
| `--color-ink-muted` | `#CFB796` | Secondary text, labels (latte) |
| `--color-border` | `#56392A` | Dividers, input borders |
| `--color-primary` | `#CFA64E` | Gold: buttons (as a burnished gold gradient), links, prices, active states |
| `--color-primary-hover` | `#E2C274` | Hover |
| `--color-on-primary` | `#1C120B` | Text on gold |
| `--color-accent` | `#D9B45F` | Eyebrow labels, hairlines, focus ring |
| `--color-sage` | `#C2B48C` | Room chips |
| `--color-success` | `#93C79C` | Pincode serviceable, payment success |
| `--color-warning` | `#E6B65A` | Low stock |
| `--color-danger` | `#EA8571` | Pincode not served, errors, payment failed |

Contrast: ivory on chocolate is about 13:1, espresso text on gold about 8:1, latte on chocolate about 7:1 (all pass WCAG AA).

Layout (D39): image-led home with a full-width photo hero, photo room tiles and photo-first product cards; slim gold announcement bar.

Details: gold gradient buttons whose sheen slides on hover, gold hairlines under the header and above the footer, letter-spaced gold eyebrow labels, a double gold frame on the home hero, Roman numerals on the room cards.

Motion: pages rise in over 0.7 s; home sections and product cards fade up as they scroll into view (Motion); the Showroom chair follows the scroll through GSAP ScrollTrigger; the gold words in the home heading shimmer slowly. Everything respects "reduce motion".

The earlier light theme (linen #FAF7F2, walnut #5B3A29) is kept in the backup tag `backup-furniture-portal-2026-12-18`.

## Type

| Token | Value | Use |
|---|---|---|
| `--font-display` | Cormorant Garamond (serif, 500 to 700, italic for accents), fallback Georgia | Logo, page titles, product names, headings |
| `--font-body` | Inter, fallback system-ui | Everything else |
| Scale | 12 / 14 / 16 / 18 / 20 / 24 / 30 / 36 / 48 px | `text-xs` to `text-5xl` |
| Line height | 1.5 body, 1.2 headings | |
| Price | Inter 600, tabular numbers, `₹1,24,999` Indian grouping | `Intl.NumberFormat("en-IN")` |

## Spacing, shape, depth

| Token | Value |
|---|---|
| Spacing scale | 4 px base: 4, 8, 12, 16, 24, 32, 48, 64 |
| Page width | max 1200 px, 16 px side padding on mobile, 24 px on desktop |
| `--radius-sm` | 6 px (inputs, chips) |
| `--radius-md` | 12 px (cards, panels) |
| `--radius-full` | 999 px (pills, icon buttons) |
| `--shadow-card` | `0 1px 2px rgb(31 27 22 / 0.06), 0 4px 12px rgb(31 27 22 / 0.04)` |
| `--shadow-pop` | `0 8px 24px rgb(31 27 22 / 0.12)` (menus, toasts) |
| Focus ring | 2 px `--color-accent`, 2 px offset |
| Motion | 150 ms ease-out for hover and toggles; none if `prefers-reduced-motion` |

## Breakpoints

| Name | Min width | Product grid |
|---|---|---|
| base | 0 | 1 column (2 from 420 px) |
| `sm` | 640 px | 2 columns |
| `md` | 768 px | 3 columns, filters in a side panel |
| `lg` | 1024 px | 4 columns |
