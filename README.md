# Alcaeus Lucero — Freelance Full-Stack & Web Systems Portfolio

Interactive developer portfolio built with **React, Vite, TypeScript, Tailwind CSS v4, Framer Motion, and Lucide React**. Defaults to a calm, client-friendly **Clean Studio** layout (Light & Dark) with an optional **UI Lab · Persona** mode showcasing a live CSS-token design system across **Persona 3 (Reload)**, **Persona 4 (Golden)**, and **Persona 5 (Royal)**.

**Live Site:** https://ymii1.github.io/Online-Portfolio/

## Featured Live Projects

- **PrintPro — B2B Commercial Print Order Management System** · [Live Demo](http://printproshop.onlinewebshop.net) · [GitHub](https://github.com/ymii1/PrintPro)
- **QuickCart — Online Grocery Storefront & Delivery App** · [Live Demo](https://quickcartapp.vercel.app/)
- **FitFuel — Nutrition & Meal Tracking App** · [Live Demo](https://ymii1.github.io/FitFuel/) · [GitHub](https://github.com/ymii1/FitFuel)
- **ISKOnek SIS — Student Information System** · [GitHub](https://github.com/riyakko/Iskonek)
- **GrowBit — Gamified Habit Tracker** · [GitHub](https://github.com/shawnlauren/GrowBit)

## Key Features

- **Calm Clean Mode (Light & Dark):** Low-fatigue editorial portfolio with a generative 3D dot-wave canvas backdrop, draggable 3D tech cube, 3D tilt-glare project cards, WebP-optimized thumbnails, and a 4-step **How We Work Together** freelance workflow.
- **Interactive UI Engineering Lab (`UI Lab · Persona`):** Opt-in live theme engine switching between **P3**, **P4**, and **P5** via CSS custom properties (`data-theme`), eye-comfort scrims, custom pointer-tracked reticles, Major Arcana 3D Tarot flip cards, a Calling Card resume modal with one-click pitch copy, and synthesized Web Audio UI SFX (muted by default, toggleable in both Clean and Persona modes).
- **Tutong & Shadow Companions:** Dual roaming, carryable pixel-art void cats with 19 animation frames (blinking, tail swishes, breathing naps, pre-pounce wiggles, hops, belly-up flops, stretches, and grooming), plus era-specific P3/P4/P5 pixel accessories and hidden Easter eggs.
- **Verified Credential & ATS Resume:** Displays **PMI Project Management Ready®** with direct Credly verification plus a crisp 1-page ATS PDF resume (`public/Alcaeus_Lucero_ATS_Resume.pdf`).
- **Performance Optimized:** Zero-rerender DOM transforms for 60fps animations, lazy-loaded Persona chunks, vendor bundle splitting, and preloaded WebP project screenshots.

## Editing Portfolio Content

All copy, stats, skills, certifications, workflow steps, social links, and projects are centralized in `src/data/`:

- `src/data/profile.ts` — Name, bio, availability, 5-axis Core Parameters, skills, PMI certification, 4-step client workflow, and contact/social links
- `src/data/projects.ts` — Featured projects, tech stacks, objectives, WebP screenshots, and GitHub / Live Demo URLs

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

Pushing to `main` automatically builds and deploys via `.github/workflows/deploy.yml`.
