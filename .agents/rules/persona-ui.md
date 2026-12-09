# Persona 3 / 4 / 5 Portfolio — UI/UX & Engineering Rules

All future edits to this repository MUST adhere strictly to these theme tokens, geometric rules, typography constraints, and accessibility guardrails.

---

## 1. Strict CSS Custom Properties (Zero Hardcoded Theme Hex in JSX)

Theme styling is driven exclusively by CSS custom properties scoped to `[data-theme="p3"]`, `[data-theme="p4"]`, and `[data-theme="p5"]` on `document.documentElement`, persisted in `localStorage`. Never hardcode theme hex colors directly inside React/TSX components or inline SVG attributes.

| Token | P3 (Dark Hour) | P4 (Midnight Channel) | P5 (Metaverse) |
| :--- | :--- | :--- | :--- |
| `--bg-base` | `#050B18` | `#FFE600` | `#0D0D0D` |
| `--bg-surface` | `#0B172E` | `#FFFFFF` | `#1A1A1A` |
| `--accent-primary` | `#00D8FF` | `#111111` | `#E60012` |
| `--accent-secondary` | `#1E6BFF` | `#FF6B00` | `#FFFFFF` |
| `--text-primary` | `#F4F9FF` | `#111111` | `#FFFFFF` |
| `--text-muted` | `#8FA8C8` | `#404040` | `#B8B8B8` |
| `--border-sharp` | `#00D8FF` | `#111111` | `#E60012` |

---

## 2. Anti-Generic Geometry & Shape Rules

- **Ban Soft Rounded Containers:** Never use `rounded-xl` or `rounded-2xl` on primary cards, panels, modals, or buttons. Use sharp corners (`rounded-none`) and skewed containers (`-skew-x-6` or `-skew-x-12` with counter-skewed inner text so readable text remains legible).
- **P3 (Dark Hour / Reload):**
  - Translucent glass panels (`backdrop-blur-md`), crisp `1px` electric cyan borders, and clean 45-degree corner slices:
    `clip-path: polygon(0 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%);`
- **P4 (Midnight Channel / Golden):**
  - Thick black borders (`border-4 border-black`), hard offset shadows (`shadow-[6px_6px_0px_#111111]`), diagonal pop-art stripes, and subtle toggleable CRT scanlines (`opacity: 0.04`).
- **P5 (Metaverse / Royal):**
  - Jagged asymmetric cutouts:
    `clip-path: polygon(2% 0, 100% 4%, 98% 100%, 0 96%);`
  - Rotated highlight badges (`-rotate-2`) and crisp white/crimson double borders on active states.

---

## 3. Typography Rules

- **Display / Headings / Menus:** `Anton` (uppercase, tight tracking, subtle skew on headings and command menus).
- **Body / Paragraphs / Inputs:** `Space Grotesk` (strictly upright — never skewed — for maximum readability).
- **HUD / Metadata / Ranks / Stats:** `JetBrains Mono` with `font-variant-numeric: tabular-nums`.

---

## 4. Accessibility & WCAG AA Contrast (4.5:1 Minimum)

- **P4 Mode:** Never place white or light-gray text on `#FFE600` yellow. Always use `#111111` black text on yellow, or white/yellow text strictly inside solid `#111111` badges/buttons.
- **P5 Mode:** Avoid red text (`#E60012`) on dark backgrounds (`#0D0D0D`/`#1A1A1A`) for small copy. Use `#FFFFFF` or `#B8B8B8` on dark surfaces, or `#FFFFFF` inside solid `#E60012` badges/buttons.
- **Reduced Motion:** Always respect `@media (prefers-reduced-motion: reduce)` across all screen wipes, canvas particles, parallax shards, CRT scanlines, typewriter streams, and hover skews (fallback to clean opacity fades).
- **Overflow Protection:** Apply `overflow-x-clip` on top-level layout wrappers so skewed/rotated elements never trigger horizontal scrollbars on desktop or mobile.
- **Centralized Content:** Keep all portfolio copy, social stats, skills, social links, and project missions inside `src/data/` (`profile.ts` and `projects.ts`). Never hardcode portfolio content inside JSX components.
