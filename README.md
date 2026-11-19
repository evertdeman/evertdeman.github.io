# portfolio

My personal site: one page of four full-screen sections (welcome, CV, projects, contact) that snap as you scroll, with an animated ASCII background that reacts to the cursor.

Built with React, TypeScript, Vite and Tailwind CSS v4. No UI library, no runtime dependencies beyond React and self-hosted fonts.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # type-check + production build into dist/
pnpm preview      # serve the build locally
```

## Make it yours

Almost everything personal lives in **`src/content.ts`**: name, intro, CV entries, stack, projects, email and links. Anything in `[brackets]` is a placeholder.

- **CV download:** put the PDF in `public/` (e.g. `public/cv.pdf`) and set `cv.file = 'cv.pdf'`. With `null` the button is hidden.
- **Hero animation:** `site.heroScene` picks the ASCII scene: `flow` (default), `topo`, `orb` or `terrain`. `site.asciiSpeed` scales the speed.
- **Colours:** all tokens are CSS variables at the top of `src/index.css`, one block for light and one for dark. Change `--accent` in both to re-theme (the light value is a darker shade so text stays readable).

## How it's put together

```
src/
  content.ts            ← your details
  index.css             ← theme tokens (light + dark), scroll snapping
  App.tsx               ← header, section dots, the four sections
  sections/             ← Hero, CV, Projects, Contact
  components/
    AsciiCanvas.tsx     ← canvas renderer: resize, pointer, ripples, theme, pause off-screen
    AsciiThumb.tsx      ← animated ASCII pattern on project cards
    Header.tsx, SectionDots.tsx, ThemeToggle.tsx, SectionLabel.tsx
  lib/
    scenes.ts           ← the ASCII scenes (add your own here)
    sections.ts         ← section list + active-section hook
    theme.ts            ← light/dark toggle, saved to localStorage
```

Performance notes: the canvas caps the number of character cells (cells get bigger on very large screens), stops drawing when it's off-screen or the tab is hidden, and slows to a crawl for `prefers-reduced-motion`.

### Adding a scene

A scene is an object with a `cell(cell, frame, prep, out)` function in `src/lib/scenes.ts`. For each character cell it sets `out.ci` (glyph index into `GLYPHS`; 0–10 is a density ramp) and `out.lvl` (0 faint … 3 bright, 4 accent). Add it to the `scenes` export and it becomes available as `heroScene`.

## Deploy to GitHub Pages

1. Create a repo on GitHub and push this folder to `main`.
   - Name it `<your-username>.github.io` to serve it at `https://<your-username>.github.io/`.
   - Any other name works too; it's served at `https://<your-username>.github.io/<repo>/`.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push. `.github/workflows/deploy.yml` builds and deploys, and sets the right base path for either repo name.
