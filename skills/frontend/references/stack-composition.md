# Frontend Stack Composition & Impeccable Reference

Load this reference for the full Impeccable verb table, craft-floor guardrails,
conflict resolution between `vd:` frontend skills, or CI/hook setup.

---

## 1. Upstream Impeccable 24-Verb Reference

Upstream repo: `https://github.com/pbakaus/impeccable` (Apache-2.0).

| Group | Commands | When to use |
|---|---|---|
| **Setup & System** | `init`, `document`, `extract`, `shape` | Capture `PRODUCT.md`, generate `DESIGN.md` from code, pull repeated patterns into tokens/components, plan UX before coding |
| **Review** | `critique`, `audit` | Scored heuristic UX review (`critique`); P0-P3 technical audit across a11y, perf, theming, responsive (`audit`) |
| **Steer** | `bolder`, `quieter`, `distill`, `colorize`, `typeset`, `layout`, `animate`, `delight`, `overdrive` | Named directional moves on a specific component or section (`bolder` lifts timid UI, `quieter` calms loud UI, `distill` cuts clutter, `overdrive` pushes shaders/scroll/springs) |
| **Finish** | `polish`, `harden`, `clarify`, `adapt`, `optimize`, `onboard` | Final pre-ship pass, error/i18n/overflow resilience, UX copy cleanup, responsive/device adaptation, rendering perf, first-run/empty states |
| **Live Browser** | `live`, `generate` | Pick an element on a running dev server (`live`) or generate N variants of a named element (`generate`) and hot-swap via HMR |

`craft` is a deprecated alias for ordinary new-work builds.

---

## 2. Precedence & Conflict Matrix

When multiple frontend skills apply to the same edit:

| Topic | Winner | Why |
|---|---|---|
| Native HTML/CSS/JS capability choice | `vd:modern-web-guidance` | Prevents obsolete JS widgets when native `<dialog>`, popover, anchor positioning, container queries, or view transitions apply |
| Concentric radius (`outer = inner + padding`), layered surface shadows, optical alignment, `0.96` press scale, icon cross-fade | `vd:better-ui` | Exact calibrated numbers beat qualitative guidance |
| Whether motion should exist, keyboard-action zero-motion rule, easing/spring curves, popover origin, drag dismissal | `vd:design-eng` | Strict motion restraint prevents over-animated SaaS UI |
| React / Next.js / TanStack / Tailwind / shadcn/ui / Three.js implementation patterns | `vd:uiuxdesign` | Framework and testing idioms |
| Surface mode, anti-slop craft floor, heuristic critique, steering verbs, live HMR variants, deterministic slop detector | Upstream `impeccable` | Purpose-built steering vocabulary and mechanical slop detection |
| Visual reference capture into live code | `vd:extract-taste` (when installed) | Produces measured `taste/<slug>/index.html` canvas |
| Single-file HTML prototypes, decks, banners | `vd:opendesign` | Self-contained static HTML catalog |

---

## 3. Craft Floor Quick-List (Common AI Slop to Refuse)

Defaults to reject unless explicitly earned by the brief:
- Nested cards inside cards, or uniform icon+heading+text card grids as the entire page scaffold.
- Eyebrow/kicker labels above headings, or decorative `01 / 02 / 03` section numbers.
- Gradient text, decorative glass/blur, or one-sided accent bars down the side of rounded boxes.
- Gray secondary text on colored backgrounds (tint from the surface hue instead; contrast >= 4.5:1 body, >= 3:1 large text).
- Declaring elevation twice (both a `1px` border and a wide soft shadow on the same card).
- Emoji/Unicode glyphs standing in for real library icons or consistent-stroke SVGs.
- Missing states: always ship hover, disabled, loading, error, empty, keyboard focus, and real copy checked at desktop + mobile widths.

---

## 4. Hooks & CI Integration

### Automatic Design Hook (Local Dev)
Install via `npx -y impeccable@latest install` (accept the hook prompt) or toggle
per project with `impeccable hooks on|off|status`. In Codex, approve once in
`/hooks`. The hook scans edited UI files (`.tsx`, `.jsx`, `.html`, `.vue`,
`.svelte`, `.astro`, `.css`, `.scss`) automatically and runs a deep pass on
turn end.

### CI Slop Gate (GitHub Actions + SARIF)
Exit codes from `impeccable detect`: `0` = clean, `2` = findings, `1` = scan
error. Check stale inline waivers with `--report-unused-ignores`.

```yaml
- run: npx -y impeccable@latest detect --sarif src/ > impeccable.sarif || test $? -eq 2
- uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: impeccable.sarif
    category: impeccable
```
