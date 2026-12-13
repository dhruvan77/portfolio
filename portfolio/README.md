# The Infinite Universe — Dhruvan S S

An interactive 3D developer portfolio built with React, TypeScript, Vite, Three.js, React Three Fiber, GSAP, Lenis, Tailwind CSS, and self-hosted `@fontsource` typography (`Instrument Serif`, `Inter Tight`, `JetBrains Mono`), paired with a complete semantic HTML **Index Mode** sharing the exact same typed data modules.

## Architecture Overview

- **Six Explorable Chambers + Central Armillary Hub**:
  - **Hub**: Colossal rotating armillary sphere with six distinct procedural gates (`About`, `Projects`, `Skills`, `The Lab`, `Archive`, `Contact`).
  - **Chamber 01 — About**: Architectural eclipse observatory, engineering profile, focus areas, and Résumé access.
  - **Chamber 02 — Projects**: Five unique procedural exhibits (`Kestrel` 10-node gyroscopic chronometer, `Room in the Box` glass orchestration cube, `Little Things Studio` keepsake gift box, `FinWise AI` forecast ribbon & branches, `Green AI` complexity-routing prism), animated FinWise-to-Kestrel lineage filament, and accessible HTML detail panels with Honest Status blocks.
  - **Chamber 03 — Skills**: Interactive 3D technology constellation with three proficiency shells (`Working experience`, `Project experience`, `Familiar with`, `"No expert level claimed"`) and bidirectional project-to-skill illumination.
  - **Chamber 04 — The Lab**: Three Google Stitch design systems with colour swatches, typography specimens, eight concept screens labelled `"Design concept · placeholder data"`, and six framed technical architecture schematics.
  - **Chamber 05 — Archive**: Independent project & hackathon experience (with persistent non-employment banner) and Coursera certifications (three featured + grouped by issuer, title & issuer only).
  - **Chamber 06 — Contact**: Communication beacon, email copy action, GitHub, LinkedIn, Résumé, and a truthful `mailto:` draft composer.
- **Shared Motion Architecture**:
  - `src/animation/TransitionDirector.ts`: Single GSAP master timeline driving the skippable 1.85s particle dissolve/reform transition (200ms crossfade under `prefers-reduced-motion`).
  - `src/animation/useCameraRig.ts`: Shared exponential-damped camera choreography with subtle mouse parallax (`~3°` max) and touch drag on Lite tier.
  - `src/animation/ParticleDissolveField.tsx`: Shared GLSL particle field powering ambient depth and transition dissolve/reform surges.
- **Deep Links (Hash Routing)**:
  - `#/`, `#/about`, `#/projects`, `#/projects/kestrel`, `#/skills`, `#/lab`, `#/archive`, `#/contact`.

## Local Setup

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Build & Typecheck

```bash
npx tsc --noEmit
npm run build
```

### Unit Tests

```bash
npx tsx --test src/utils/routing.test.ts
```

## Optimising Source Visual Assets (`DHRUVAN-Portfolio`)

When the `DHRUVAN-Portfolio` source folder is placed in the project root, run the asset optimisation pipeline to convert PNG screenshots, architecture diagrams, and Google Stitch `screen.png` files into WebP (max 1600px wide, quality 82), copy PDFs unchanged into `public/assets/`, and regenerate `src/data/assetManifest.ts`:

```bash
npm install -D sharp
node scripts/optimise-assets.mjs ./DHRUVAN-Portfolio
```

Notes:
- Green AI timestamps (`Screenshot 2026-12-10 011527.png` / `011600.png`) are automatically renamed to `green-ai-landing.webp` and `green-ai-playground.webp`.
- `02-sign-in.png` (FinWise sign-in) is skipped by default to protect private information.
- `Architecture-Diagrams/source/` and UI/UX `code.html` files are ignored.

## Editing Content

All portfolio copy is strongly typed under `src/data/`:

- **Edit Profile / Copy**: Update `src/data/profile.ts` and `src/data/links.ts`.
- **Add or Edit a Project**:
  1. Add a slug to `ProjectSlug` in `src/data/types.ts`.
  2. Append a typed entry in `src/data/projects.ts` including its `honestStatus` and verified `links`.
  3. Add its 3D pedestal coordinates to `PROJECT_EXHIBIT_POSITIONS` in `src/animation/useCameraRig.ts`.
- **Replace a 3D Project Exhibit**:
  - Create or edit the exhibit component under `src/scenes/Projects/exhibits/` and mount it inside `src/scenes/Projects/ProjectsScene.tsx`.
- **Edit Skills, Experience, Certifications, or Design Lab**:
  - Modify `src/data/skills.ts`, `src/data/experience.ts`, `src/data/certifications.ts`, or `src/data/designLab.ts`. Both 3D Mode and Index Mode update automatically.

## Deploying to Vercel

1. Push this repository to GitHub.
2. Import the repository in Vercel.
3. Keep the default Vite settings:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Deploy — hash routes (`#/projects/kestrel`) and static assets work out of the box with no custom server rewrites required.
