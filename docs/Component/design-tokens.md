# Design tokens

Theme idea (from 18 Dec): **premium dark showroom**. A quiet, high-end store where the wood glows against a near-black room, with one warm amber accent. It matches the Showroom page.
Tokens become CSS variables in `frontend/src/app/globals.css` and Tailwind theme names, so a change here is a change everywhere (the admin portal included).

## Colour

| Token | Hex | Use |
|---|---|---|
| `--color-bg` | `#0B0C10` | Page background |
| `--color-surface` | `#121419` | Cards, forms, panels |
| `--color-surface-alt` | `#191C23` | Image wells, table rows, inputs on panels |
| `--color-ink` | `#EEECE7` | Headings and body text |
| `--color-ink-muted` | `#9BA1AC` | Secondary text, labels |
| `--color-border` | `#252932` | Hairline dividers, input borders |
| `--color-primary` | `#F2A65A` | Amber: primary buttons, links, active states |
| `--color-primary-hover` | `#F6B878` | Primary button hover |
| `--color-on-primary` | `#0B0C10` | Text on amber |
| `--color-accent` | `#F2A65A` | Focus ring, highlights |
| `--color-sage` | `#A9BD98` | Room chips, Room Helper link |
| `--color-success` | `#5FC68E` | Pincode serviceable, payment success |
| `--color-warning` | `#E6B85C` | Low stock |
| `--color-danger` | `#F07064` | Pincode not served, errors, payment failed |

Contrast: ink on bg is about 17:1, dark text on amber about 9:1, muted on bg about 7:1 (all pass WCAG AA). Product photos and 3D scenes keep their own light room so the furniture reads true to colour.

Motion: pages rise in over 0.55 s, product cards lift with a slow image zoom on hover, the Showroom chair floats and leans to the pointer. Everything respects "reduce motion".

The earlier light theme (linen #FAF7F2, walnut #5B3A29, Fraunces headings) is kept in the backup tag `backup-furniture-portal-2026-12-18`.

## Type

| Token | Value | Use |
|---|---|---|
| `--font-display` | Space Grotesk, fallback system-ui | Logo, page titles, product names, headings |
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
