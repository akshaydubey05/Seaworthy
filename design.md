# Design: Seaworthy

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.

## System
- Genre: modern-minimal
- Shape of the first page: Counter (the scan console is the hero), then ruled index rows
- Theme: brand (Seaworthy) wearing Vantage's material: blue-black ground, corner-tick instrument frames, measured figures, one lime signal
- Axes: dark/grotesk-sans/chromatic-lime · posture: restrained
- Hero by route: Counter (/), Banner (/sign-in, /sign-up), Document (/privacy, /security, /terms), Receipt (/report/[id]), Workbench (/dashboard)

## Tokens
`tokens.css` is the source of truth. The roles:
```css
:root {
  --color-paper: oklch(14.5% 0.012 235);  --color-paper-2: oklch(18% 0.014 235);  --color-paper-3: oklch(22% 0.016 235);
  --color-ink: oklch(96% 0.005 230);  --color-ink-2: oklch(84% 0.01 230);  --color-muted: oklch(69% 0.014 230);  --color-rule: oklch(28% 0.014 235);  --color-rule-2: oklch(36% 0.016 235);
  --color-accent: oklch(90% 0.19 124);  --color-accent-ink: oklch(21% 0.06 125);  --color-focus: oklch(90% 0.19 124);
  --font-display: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;  --font-body: "Bricolage Grotesque", ui-sans-serif, system-ui, sans-serif;  --font-outlier: "DM Mono", ui-monospace, monospace;
  --radius-card: 4px;  --radius-pill: 999px;  --rule-hair: 1px;  --shadow-card: none;  --tick: 12px;
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `tokens.css`.

## Controls
- Primary: lime fill, accent-ink label · pill · 52px marketing, 44px app
- Secondary: hairline outline in `--color-rule-2` · same radius and height
- Inputs: `--color-paper-2` well, 1px `--color-muted` edge, 4px radius, 52px
- Labels: body face, sentence case, untracked. Mono only for IDs, scores and measured figures.

## Surfaces
- Paper and paper-2 only. Hairline rules part content; corner-tick frames mark an instrument panel.
- No cards in cards, no glow, no gradient wash, no accent headings. Lime marks the primary action, the score, and what a scan found.

## Motion
- Character: still; no reveals, no scroll choreography. Only state feedback (hover, press, loading) on transform, opacity and colour.

## Exports
`tokens.css` in this project. Tailwind, DTCG or shadcn blocks are added here on request, per `export-formats.md`.
