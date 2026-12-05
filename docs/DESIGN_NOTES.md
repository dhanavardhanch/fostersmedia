# Fosters Media — Design Research & Layout Rhythm Notes

> Note: Chrome remote debugging (`DevToolsActivePort`) was not active on the local host during the automated run, so reference analysis combined structured architectural teardowns of 5 benchmark agencies with live Playwright Chromium visual inspection of our built desktop (`1440×900`) and mobile (`390×844`) layouts.

## Benchmark Agencies Studied (Layout Rhythm & Pacing Only — Zero Copying)

1. **Instrument (`instrument.com`)**
   - **What works**: High-contrast vertical pacing alternating between quiet typographic statements and full-bleed dark editorial canvases; restrained navigation bar keeping attention on the hero headline.
   - **Taken for Fosters Media**: Full-bleed ink-black (`#0E0C0B`) hero transitioning abruptly across a crisp hairline into a light cream (`#F7F3EC`) numbers strip, giving immediate cadence without decorative dividers.

2. **Red Antler (`redantler.com`)**
   - **What works**: Print-magazine breathing room, serif display headlines paired with clean neo-grotesque body copy, generous vertical padding (`py-24` to `py-32`), and unhurried narrative sections.
   - **Taken for Fosters Media**: `Fraunces` optical serif for large display statements (`clamp` scaling, `-0.03em` tracking) paired with `DM Sans` and `IBM Plex Mono` metadata tags (`11px`, uppercase, `0.16em` tracking).

3. **BASIC/DEPT (`basicagency.com`)**
   - **What works**: Exposed 1px hairline grid rules, modular asymmetric cards, crisp interactive list rows for capabilities/services, and sharp rectangular geometry (`0–4px` max corners) instead of soft SaaS shadows.
   - **Taken for Fosters Media**: Numbered editorial service index (`01`–`05`) separated by 1px `#DFD7CA` borders, and dense-yet-airy hairline card tables inside the `/admin` workspace.

4. **Pentagram (`pentagram.com`)**
   - **What works**: Monograph-style case studies where metadata (client, city, discipline, year) reads like an art catalogue caption, and asymmetric 2-column selected-work ratios prevent visual monotony.
   - **Taken for Fosters Media**: Asymmetric `7:5` / `5:7` Selected Work grid on dark cocoa (`#3B2418`), with a floating desktop hover cursor pill (`View Case →`) and concrete INR/reach metrics.

5. **Day One Agency (`dayoneagency.com`)**
   - **What works**: Concrete, punchy agency copywriting free of corporate fluff, alternating density between bold 1-line claims and proof-oriented deliverables, and clear brand/creator calls to action.
   - **Taken for Fosters Media**: Direct, concrete claims ("We put your product in the hands of people their audience already trusts"), transparent 4-step operating model emphasizing 3-proof visit audits, and a dedicated "Join as a creator" conversion funnel.

## Palette & Discipline Rules Enforced
- **Ink Black** `#0E0C0B` — dark sections, primary buttons, editorial text
- **Dark Cocoa** `#3B2418` — alternating warm dark showcase bands (Selected Work, Closing CTA)
- **Caramel Brown** `#8A5A3C` — single focal accent, used at most once per screen for the primary CTA
- **Cream** `#F7F3EC` & **White** `#FFFFFF` — light alternating bands, hairline borders in `#DFD7CA`
- **Terracotta Prohibition**: Appears *only* inside `/public/brand/logo.png`; never used in UI surfaces, icons, borders, or derived SVGs.
