# evertdeman.github.io

My personal site, live at <https://evertdeman.github.io>: one page of five full-screen sections (welcome, CV, projects, photos, contact) that snap as you scroll, with an animated ASCII background that reacts to the cursor.

Built with React, TypeScript, Vite and Tailwind CSS v4. No UI library, no runtime dependencies beyond React and self-hosted fonts.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm build        # type-check + production build into dist/
pnpm preview      # serve the build locally
pnpm lint         # ESLint (also runs before every deploy)
pnpm format       # Prettier
```

## Make it yours

Almost everything personal lives in **`src/content.ts`**: name, intro, CV entries, stack, projects, email and links. Anything in `[brackets]` is a placeholder.

- **CV:** `cv.stages` groups the steps, e.g. studies and then one per employer; on wide screens they sit side by side and the last step is highlighted as the current one. Each step picks a small ASCII animation from `src/lib/asciiIcons.ts`: `brain`, `cnn`, `review` or `cloud`.
- **CV download:** put the PDF in `public/` (e.g. `public/cv.pdf`) and set `cv.file = 'cv.pdf'`. With `null` the button is hidden.
- **Contact:** `contact.eyebrow` is the small line above the heading; phones show only its `place`. The portrait is `public/portrait-480.webp` and `portrait-960.webp`, cropped to 4:5; it shows in black and white and turns to colour on hover. The wave at the bottom rises toward the pointer.
- **Hero animation:** `site.heroScene` picks the ASCII scene: `flow` (default), `topo`, `orb`, `terrain` or `wave`. `site.asciiSpeed` scales the speed.
- **Chromatic aberration:** the only colour on the site, at a steady medium strength everywhere. On the ASCII backgrounds it widens briefly while the pointer moves. The UI utilities are `ca-text`, `ca-box` and `ca-line` in `src/index.css`.
- **Colours:** all tokens are CSS variables at the top of `src/index.css`, one block for light and one for dark. The palette is deliberately greyscale; `--ca-r` and `--ca-b` are the two aberration colours.
- **Title, description and share preview:** filled into `index.html` at build time from `site.fullName`, `site.role`, `site.intro` and `site.url`. The preview image for social media is `public/og.jpg` (1200×630); the tab icon is `public/favicon.svg`, with `public/apple-touch-icon.png` for iOS home screens.

## How it's put together

```
src/
  content.ts            ← your details
  index.css             ← theme tokens (light + dark), scroll snapping
  App.tsx               ← header, section dots, the five sections
  sections/             ← Hero, CV, Projects, Photos, Contact
  components/
    AsciiCanvas.tsx     ← canvas renderer: glyph atlas, pointer pull, click sweep, aberration, theme
    AsciiThumb.tsx      ← animated ASCII pattern on project cards
    AsciiIcon.tsx       ← the small animations on the CV
    Header.tsx, SectionDots.tsx, ThemeToggle.tsx
  lib/
    scenes.ts           ← the ASCII scenes (add your own here)
    asciiIcons.ts       ← frames for the CV animations
    sections.ts         ← section list + active-section hook
    theme.ts            ← light/dark toggle, saved to localStorage
```

Performance notes: the canvas caps the number of character cells (cells get bigger on very large screens), draws glyphs from a pre-rendered atlas instead of calling `fillText` per character, stops drawing when it's off-screen or the tab is hidden, and slows to a crawl for `prefers-reduced-motion`.

### Adding a scene

A scene is `scene({ prepare?, cell })` in `src/lib/scenes.ts`. `prepare(frame)` runs once per frame and its result is passed to every `cell(cell, frame, prep, out)` call. For each character cell, `cell` sets `out.ci` (glyph index into `GLYPHS`; 0–10 is a density ramp) and `out.lvl` (0 faint … 4 brightest). The pointer pull and click sweep are applied for you by moving the cell; `frame.mx`, `frame.my` and `frame.me` are there if a scene wants to react to the pointer itself. Add it to the `scenes` export and it becomes available as `heroScene`.

## Deploy to GitHub Pages

1. Create a repo on GitHub and push this folder to `main`.
   - Name it `<your-username>.github.io` to serve it at `https://<your-username>.github.io/`.
   - Any other name works too; it's served at `https://<your-username>.github.io/<repo>/`.
2. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` builds and deploys, and sets the right base path for either repo name. You can also run it by hand from the Actions tab.
