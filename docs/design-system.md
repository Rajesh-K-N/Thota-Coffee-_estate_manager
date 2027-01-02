# Coffee Estate Manager Design System

## Direction

The product uses deep leaf green, coffee brown, and a warm off-white foundation. The palette is restrained and field-ready, with clear hierarchy and semantic shadcn/ui colours.

## Tailwind CSS v4

- `@import "tailwindcss"` is first.
- Raw palette values live in `@theme`.
- Light semantic values live in `:root`.
- Dark semantic values live in `.dark`.
- shadcn/ui semantic utilities are mapped in `@theme inline`.
- Application code uses semantic utilities only.

## Raw palette

| Token | Value |
|---|---|
| `--color-leaf-50` | `#f7f3e8` |
| `--color-leaf-100` | `#eef1e8` |
| `--color-leaf-200` | `#d9e2d4` |
| `--color-leaf-300` | `#a9bda9` |
| `--color-leaf-400` | `#6f9274` |
| `--color-leaf-500` | `#467252` |
| `--color-leaf-600` | `#315f42` |
| `--color-leaf-700` | `#245237` |
| `--color-leaf-800` | `#1f472f` |
| `--color-leaf-900` | `#173724` |
| `--color-leaf-950` | `#10261a` |
| `--color-coffee-100` | `#f1e7dc` |
| `--color-coffee-500` | `#9a6544` |
| `--color-coffee-700` | `#6f4426` |
| `--color-coffee-900` | `#432819` |

## Semantic colours

| Semantic token | Light | Dark |
|---|---|---|
| `--background` | `#f7f3e8` | `#10261a` |
| `--foreground` | `#20251f` | `#fffdf7` |
| `--card` | `#fffdf7` | `#173724` |
| `--primary` | `#245237` | `#a9bda9` |
| `--primary-foreground` | `#ffffff` | `#10261a` |
| `--accent` | `#6f4426` | `#c89a72` |
| `--accent-foreground` | `#ffffff` | `#10261a` |
| `--muted-foreground` | `#51473d` | `#eef1e8` |
| `--border` / `--input` | `#8b7968` | `#a9bda9` |
| `--ring` | `#245237` | `#c89a72` |

Use `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`, `bg-accent`, and `text-accent-foreground`. Do not use raw leaf, coffee, orange, slate, gray, or zinc colour utilities in application code.

## Typography

Space Grotesk and IBM Plex Sans are loaded through `next/font/google` in [layout.tsx](../app/layout.tsx).

- Space Grotesk: headings and display text
- IBM Plex Sans: labels, body copy, forms, and controls
- IBM Plex Mono: code and numeric values

The generated font variables are applied to the root HTML element and consumed by Tailwind semantic font tokens.

## Layout and components

- Mobile-first layouts
- 48px minimum control height and width
- 4px button/input radius
- 12px card radius
- 2px keyboard focus outline with 3px offset
- Reduced-motion support
- No shadows
- Desktop uses a compact role-aware side dock; phone layouts use a bottom bar and overflow panel.
- Dashboard cards use soft rounded surfaces, restrained hover lift, and semantic status colours.
- Charts use CSS/SVG only; no chart or animation library is required.
- Tables use search and filter tabs, and detail panels slide in from the right.
- Money and chart values are owner-only and use INR formatting.

The landing page is centred and contains only the product name, one plain sentence, Sign In, and Sign Up.

## WCAG AA

Text and interactive states use contrast ratios of at least 4.5:1. Primary, accent, muted text, destructive text, and dark-mode text pairs are selected to meet or exceed this requirement. Component borders and inputs use 3:1 or stronger contrast.

All small labels, links, helper text, error text, and button text use semantic foreground colours with verified contrast.
