# Alcaeus Lucero — Persona 3 / 4 / 5 Developer Portfolio

Interactive developer portfolio built with **React, Vite, TypeScript, Tailwind CSS, Framer Motion, and Lucide React**, featuring live theme switching across **Persona 3 (Dark Hour / Reload)**, **Persona 4 (Midnight Channel / Golden)**, and **Persona 5 (Metaverse / Royal)**.

**Live site:** https://ymii1.github.io/Online-Portfolio/

## Features

- **Velvet Theme Switcher (`P3` / `P4` / `P5`):** Live CSS variable theme switching persisted in `localStorage` with a Framer Motion diagonal wipe transition, plus an optional P4 CRT scanlines toggle and Web Audio API RPG SFX toggle (muted by default).
- **Live Persona HUD:** Real-time local date, day of week, time-of-day indicator (`Morning`, `Afternoon`, `Evening`, `Dark Hour`), and dynamic lunar Moon Phase icon.
- **Keyboard-Navigable Command Menu:** Arrow-key + `Enter` navigation (`STATUS`, `SKILLS`, `MISSIONS`, `SOCIAL LINKS`) with responsive mobile Persona drawer.
- **5-Axis Social Stats Radar:** Interactive SVG radar chart (`Backend`, `Frontend`, `Databases`, `System Design`, `UI/UX`) that morphs per theme with hover/focus tooltips.
- **Skills Compendium:** Filterable RPG skill cards with Lucide icons, category tabs, and animated proficiency gauges.
- **Missions Showcase & Briefing Modal:** Skewed card deck for **PrintPro**, **ISKOnek SIS**, **GrowBit**, **FitFuel**, and **QuickCart** with interactive Mission Briefing modals.
- **Social Links & Dialogue Box Contact Form:** Confidant rank cards paired with an in-game Persona dialogue contact form featuring client-side validation and a typewriter confirmation message.

## Editing Portfolio Content

All copy, stats, skills, projects, and links are centralized in `src/data/`:

- `src/data/profile.ts` — Name, bio, portrait slot, resume path, 5-axis Social Stats, experience/education, and Social Links
- `src/data/skills.ts` — Filterable tech stack compendium
- `src/data/projects.ts` — Mission cards, overviews, features, and GitHub / Live Demo URLs

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## Updating the Resume PDF

1. Edit `public/resume.html`.
2. Open it in Edge/Chrome, press `Ctrl+P`, disable headers/footers, and save over `public/Alcaeus_Lucero_ATS_Resume.pdf`.

## GitHub Pages Deployment

Push to `main` to trigger `.github/workflows/deploy.yml` (set **Settings → Pages → Source** to **GitHub Actions** once).
