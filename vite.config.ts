import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { site } from './src/content.ts'

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Fills the page title, description and share links in index.html from src/content.ts. */
const siteMeta = (): Plugin => ({
  name: 'site-meta',
  transformIndexHtml: (html) =>
    html
      .replaceAll('%SITE_TITLE%', escapeHtml(`${site.fullName} — ${site.role}`))
      .replaceAll('%SITE_URL%', escapeHtml(site.url))
      .replaceAll('%SITE_DESCRIPTION%', escapeHtml(site.intro)),
})

// BASE_PATH is set by the GitHub Pages workflow:
// "/" for a <user>.github.io repo, "/<repo>/" for any other repo.
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react(), tailwindcss(), siteMeta()],
})
