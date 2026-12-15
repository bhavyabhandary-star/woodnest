# Design tokens

Theme idea: **warm wood and linen**. A calm, light store where the furniture is the colour.
Tokens become CSS variables in `frontend/src/app/globals.css` and Tailwind theme names, so a change here is a change everywhere.

## Colour

| Token | Hex | Use |
|---|---|---|
| `--color-bg` | `#FAF7F2` | Page background (linen) |
| `--color-surface` | `#FFFFFF` | Cards, forms, panels |
| `--color-surface-alt` | `#F3EDE4` | Image wells, table stripes, filter bar |
| `--color-ink` | `#1F1B16` | Headings and body text |
| `--color-ink-muted` | `#6B6259` | Secondary text, labels |
| `--color-border` | `#E7DFD4` | Dividers, input borders |
| `--color-primary` | `#5B3A29` | Walnut: primary buttons, links, active filters |
| `--color-primary-hover` | `#472D20` | Primary button hover |
| `--color-on-primary` | `#FFFFFF` | Text on walnut |
| `--color-accent` | `#C8A27A` | Oak: price highlights, badges, focus ring |
| `--color-sage` | `#7A8B6F` | Secondary accent: "Assembly available", room chips |
| `--color-success` | `#2F7D4F` | Pincode serviceable, payment success |
| `--color-warning` | `#B7791F` | Low stock |
| `--color-danger` | `#B3261E` | Pincode not served, errors, payment failed |

Contrast: ink on bg is 15:1, white on walnut is 10:1, muted on bg is 5.6:1 (all pass WCAG AA).

## Type

| Token | Value | Use |
|---|---|---|
| `--font-display` | Fraunces (serif), fallback Georgia | Logo, page titles, product names on the product page |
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
