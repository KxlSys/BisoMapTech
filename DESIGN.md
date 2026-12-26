---
name: BisoMapTech
description: Dark-mode OKLCH design system for the Congolese tech ecosystem directory and interactive map.
colors:
  primary: "oklch(0.82 0.16 155)"
  primary-foreground: "oklch(0.15 0.03 155)"
  background: "oklch(0.09 0.02 235)"
  foreground: "oklch(0.95 0.01 240)"
  card: "oklch(0.12 0.025 235)"
  card-foreground: "oklch(0.95 0.01 240)"
  popover: "oklch(0.12 0.025 235)"
  popover-foreground: "oklch(0.95 0.01 240)"
  secondary: "oklch(0.18 0.03 235)"
  secondary-foreground: "oklch(0.85 0.01 240)"
  tertiary: "oklch(0.76 0.14 205)"
  map-accent: "oklch(0.78 0.14 162)"
  muted: "oklch(0.18 0.02 235)"
  muted-foreground: "oklch(0.71 0.015 240)"
  accent: "oklch(0.22 0.04 235)"
  accent-foreground: "oklch(0.9 0.01 240)"
  destructive: "oklch(0.65 0.22 25)"
  destructive-foreground: "oklch(0.97 0.01 25)"
  border: "oklch(0.25 0.02 235)"
  input: "oklch(0.2 0.025 235)"
  ring: "oklch(0.82 0.16 155 / 40%)"
  sidebar: "oklch(0.11 0.02 235)"
  sidebar-border: "oklch(0.22 0.02 235)"
  glass-panel: "oklch(0.13 0.02 235 / 92%)"
  chart-1: "oklch(0.82 0.16 155)"
  chart-2: "oklch(0.72 0.18 200)"
  chart-3: "oklch(0.78 0.14 270)"
  chart-4: "oklch(0.75 0.17 30)"
  chart-5: "oklch(0.8 0.15 320)"
typography:
  display:
    fontFamily: "Sora, sans-serif"
    fontWeight: 700
  headline:
    fontFamily: "Sora, sans-serif"
    fontWeight: 600
  title:
    fontFamily: "Sora, sans-serif"
    fontWeight: 600
  body:
    fontFamily: "\"DM Sans\", system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    fontFeature: "\"rlig\" 1, \"calt\" 1"
  label:
    fontFamily: "\"DM Sans\", system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
rounded:
  sm: "calc(0.75rem - 4px)"
  md: "calc(0.75rem - 2px)"
  lg: "0.75rem"
  xl: "calc(0.75rem + 4px)"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "8px 16px"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    height: "36px"
    padding: "8px 16px"
  card-surface:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.lg}"
    padding: "24px 0"
---

# Design System: BisoMapTech

## Overview

**Creative North Star: "Precision Cartographic Directory"**

BisoMapTech uses a deep blue-slate dark theme (`src/index.css`) paired with a single mint-emerald primary accent so geographic markers, contributor cards, and calls to action remain legible without visual noise. Hierarchy relies on crisp 1px borders, tonal surface steps, and restrained typography rather than heavy shadows or glowing decorations.

**Key Characteristics:**
- Dark-first OKLCH color system anchored on cool slate-navy neutrals (`hue 235`) and mint-emerald primary (`hue 155`).
- Two-font pairing: geometric `Sora` for headings and human-readable `DM Sans` for body copy and controls.
- Border-driven elevation with no neon box shadows or decorative glow halos.
- Accessibility-first contrast targets (WCAG AA) and full support for `prefers-reduced-motion`.

## Colors

The palette pairs a single high-visibility mint primary with cool slate neutrals and semantic data colors defined in `src/index.css`.

### Primary
- **Mint Emerald** (`{colors.primary}`): Reserved for primary calls to action, active navigation cues, `accent-color`, `caret-color`, Leaflet attribution links, and text selection tints (24% alpha). Paired with deep forest ink (`{colors.primary-foreground}`) to preserve contrast on bright mint fills.

### Secondary & Tertiary
- **Slate Surface** (`{colors.secondary}`) and **Elevated Accent** (`{colors.accent}`): Used for secondary buttons, hover states, and neutral interactive pills with `{colors.secondary-foreground}` or `{colors.accent-foreground}` text.
- **Cyan Teal Tertiary** (`{colors.tertiary}`): Secondary accent for places (`Lieux`), experience level badges on profiles, and long-term project indicators.
- **Emerald Map Accent** (`{colors.map-accent}`): Dedicated accent for matching compatibility score chips and map status highlights.

### Neutral
- **Deep Slate Canvas** (`{colors.background}`): Page canvas behind all views.
- **Card & Popover Surface** (`{colors.card}` / `{colors.popover}`): Subtle step up in lightness (`0.12` vs `0.09`) for panels, cards, and overlays.
- **Floating Glass Panel** (`{colors.glass-panel}`): Translucent dark surface for map overlays and floating controls, paired with Leaflet attribution background (`oklch(0.10 0.02 235 / 92%)`).
- **Sidebar Surface** (`{colors.sidebar}` / `{colors.sidebar-border}`): Dedicated slightly deeper surface for side drawers and filter panels.
- **Primary Ink** (`{colors.foreground}`): High-contrast off-white for titles and main copy.
- **Muted Ink** (`{colors.muted-foreground}`): Calibrated to lightness `0.71` so secondary text and labels pass WCAG AA contrast against both `background` and `card` surfaces. Leaflet attribution text steps up to `oklch(0.76 0.015 240)` at `11px`.
- **Hairline Border & Input** (`{colors.border}` / `{colors.input}`): Subtle 1px structural dividers and field strokes.
- **Focus Ring** (`{colors.ring}`): 40% opacity mint ring (`3px` spread via `focus-visible`) for keyboard navigation.
- **Destructive & Chart Palette** (`{colors.destructive}`, `{colors.chart-1}` through `{colors.chart-5}`): Coral red for destructive actions and five distinct OKLCH hues (`155`, `200`, `270`, `30`, `320`) for charts and category badges.

**The Single-Mint Rule.** Use Mint Emerald (`--primary`) strictly for primary actions, active states, and key links. Never flood cards or decorative backgrounds with saturated accent fills.

## Typography

**Display Font:** Sora (weights 500, 600, 700, 800, fallback `sans-serif`)
**Body Font:** DM Sans (weights 400, 500, 600, 700, fallback `system-ui, -apple-system, sans-serif`)

**Character:** `Sora` gives headings (`h1` to `h6`) clean geometric authority with `text-wrap: balance`, while `DM Sans` keeps dense directory listings, filter controls, and profile bios crisp with `rlig` and `calt` OpenType features enabled and `text-wrap: pretty` on paragraphs.

### Hierarchy
- **Display / Headline / Title** (`Sora`, weights 600 to 800): Applied to all `h1` through `h6` elements with balanced line wrapping.
- **Body** (`DM Sans`, 400, `0.875rem` default in controls): Main reading copy, card descriptions, and profile details.
- **Label** (`DM Sans`, 500, minimum `12px` / `0.75rem` for badges, filters, and metadata; `11px` floor reserved for compact mobile bottom bar labels and Leaflet map attribution): Metadata, badges, and filter pills. Avoid text smaller than `11px`.

**The Balance-and-Legibility Rule.** Every body text and metadata pair must meet WCAG AA contrast ratios (`4.5:1` for normal text, `3:1` for large text and UI boundaries).

## Layout

Global layout prevents horizontal overflow on both desktop and mobile viewports via `overflow-x: clip` on `html` and `body`. Content relies on Tailwind spacing scales, responsive grids, and subtle custom scrollbars (`.scrollbar-thin` for panels, `.scrollbar-none` for horizontal pill strips).

- **Desktop:** Top navigation bar with brand mark, primary routes, and single primary action; multi-column grids and split map/panel layouts.
- **Mobile:** Single-column stacked cards or full-viewport map with bottom navigation bar, keeping touch targets comfortable and avoiding horizontal overflow.

## Elevation & Depth

BisoMapTech uses **tonal layering and hairline borders** rather than drop shadows. Resting surfaces are distinguished by lightness steps (`0.09` canvas, `0.11` sidebar, `0.12` card/popover, `0.13` glass panel) and `1px solid var(--border)` strokes. Buttons and cards use at most subtle utility shadows (`shadow-xs` on outline buttons, `shadow-sm` on `Card`) with zero neon glow halos.

**The Border-Over-Glow Rule.** Convey depth with `1px` borders and subtle tonal contrast, never with glowing `box-shadow` halos around buttons, logos, or cards.

## Shapes

The system shares a single base radius (`--radius: 0.75rem` / `12px`) derived across four consistent steps:
- **Small (`--radius-sm`):** `calc(0.75rem - 4px)` (`8px`) for compact tags and small controls.
- **Medium (`--radius-md`):** `calc(0.75rem - 2px)` (`10px`) for buttons (`buttonVariants`) and form inputs.
- **Large (`--radius-lg`):** `0.75rem` (`12px`, `rounded-xl`) as the single canonical radius for all content cards (Home, Talents, Lieux, Matching, Contributeurs, Profil) and containers.
- **Extra Large (`--radius-xl`):** `calc(0.75rem + 4px)` (`16px`) for prominent feature containers and modals.

## Components

### Buttons (`src/components/ui/button.tsx`)
- **Shape:** Medium radius (`rounded-md`), inline-flex centered with `gap-2` (`8px`).
- **Primary (`default`):** Mint fill (`--primary`) with deep ink text (`--primary-foreground`), `90%` opacity on hover.
- **Secondary / Outline / Ghost / Destructive / Link:** Tonal slate or transparent fills with clear hover contrast; outline buttons use `--border` and subtle `--input` tint in dark mode.
- **Sizes:** `default` (`36px` height, `px-4`), `sm` (`32px`), `lg` (`40px`), `xs` (`24px`), plus square `icon` variants (`24px` to `40px`).
- **Focus:** Mandatory `focus-visible` treatment: `3px` ring (`--ring` at 50% opacity) on `<Button>`, plus global `:is(a, button, [tabindex]):focus-visible` (`2px` solid `--primary` outline with `2px` offset) in `src/index.css` for all native links, tabs, and clickable cards.

### Cards (`src/components/ui/card.tsx` and feature cards)
- **Corner Style:** Unified `rounded-xl` (`12px`) across every content and profile card, with `1px` `--border` (`border-white/10`) stroke.
- **Background:** `--card` (`oklch(0.12 0.025 235)`) or `.glass-panel` (`oklch(0.13 0.02 235 / 92%)`) with `--card-foreground` text.
- **Internal Padding:** `24px` horizontal padding (`px-6`) and `24px` vertical padding/gap (`py-6`, `gap-6`) on primitive `Card`; `20px` (`p-5`) on dense directory/matching cards.

### Official Brand Icons (`src/components/icons/brand-icons.tsx`)
- **Implementation:** Official Simple Icons SVG paths for `GitHubIcon` and `WhatsAppIcon`, using `fill="currentColor"` and `aria-hidden="true"` so brand marks inherit text contrast cleanly.

### Motion & Accessibility
- **Reduced Motion:** `src/index.css` explicitly disables `.animate-ping` and `.animate-pulse` inside `@media (prefers-reduced-motion: reduce)`.

## Do's and Don'ts

### Do:
- **Do** use OKLCH tokens from `src/index.css` (`--background`, `--card`, `--primary`, `--muted-foreground`, `--border`) for all surfaces and text.
- **Do** verify WCAG AA contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text and interactive boundaries) across every dark surface.
- **Do** use full `1px` borders with rounded corners (`10px` to `12px`) for callouts, alerts, and message boxes.
- **Do** use the official brand marks from `src/components/icons/brand-icons.tsx` instead of hand-drawn approximations or deprecated icon placeholders.
- **Do** preserve keyboard `focus-visible` rings and `prefers-reduced-motion` support on interactive components.

### Don't:
- **Don't** add AI-slop side-tab accent bars (`border-left: 4px solid ...`) on rounded boxes.
- **Don't** add neon glow halos (`box-shadow` with bright colored blur) on buttons, badges, or cards.
- **Don't** introduce unrequested multi-stop gradients, decorative pulse animations, or sub-`11px` micro-text.
- **Don't** hardcode hex colors in UI components when semantic CSS variables from `src/index.css` exist.
- **Don't** use em-dashes (`--` / typographic long dashes) in copy or documentation where plain punctuation or colons are clearer.
