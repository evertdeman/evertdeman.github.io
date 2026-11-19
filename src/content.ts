/**
 * Everything personal lives here. Edit this file and the site updates.
 * Anything in [brackets] is a placeholder.
 */
import type { SceneName } from './lib/scenes'

export type Experience = {
  period: string
  role: string
  org: string
  description: string
}

export type Project = {
  name: string
  description: string
  tags: string[]
  code?: string
  live?: string
}

export type Link = { label: string; href: string }

export const site = {
  name: 'Evert',
  /** Shown top-left as `<handle>/portfolio` */
  handle: 'evert',
  greeting: "Hi, I'm Evert.",
  intro:
    'Full-stack engineer working in Python and React, with a soft spot for interfaces that feel as good as they work.',
  /** ASCII background on the welcome screen: 'flow' | 'topo' | 'orb' | 'terrain' */
  heroScene: 'flow' as SceneName,
  /** Animation speed multiplier for the ASCII backgrounds. */
  asciiSpeed: 1,
}

export const cv = {
  summary:
    "[Two or three sentences about you: what you build, where you're based, and what you're looking for next.]",
  /** Put your CV in /public (e.g. public/cv.pdf) and set this to 'cv.pdf'. null hides the button. */
  file: null as string | null,
  stack: ['python', 'react', 'typescript', '[framework]', '[database]', '[infra / cloud]', '[tool]'],
  experience: [
    {
      period: '[20XX] — now',
      role: '[Role title]',
      org: '[Company] · [City / remote]',
      description:
        '[What you owned and shipped. One or two lines, ideally with a concrete result: a number, a launch, a problem solved.]',
    },
    {
      period: '[20XX] — [20XX]',
      role: '[Role title]',
      org: '[Company] · [City / remote]',
      description: '[What you owned and shipped. One or two lines with a concrete result.]',
    },
    {
      period: '[20XX] — [20XX]',
      role: '[Role title]',
      org: '[Company] · [City / remote]',
      description: '[What you owned and shipped. One or two lines with a concrete result.]',
    },
  ] satisfies Experience[],
  education: [
    {
      period: '[20XX] — [20XX]',
      role: '[Degree, field]',
      org: '[University]',
      description: '[Thesis, focus or anything worth a mention. Delete if not needed.]',
    },
  ] satisfies Experience[],
}

export const projects: Project[] = [
  { name: '[Project name]', description: '[One line: what it does and what made it interesting to build.]', tags: ['python', 'react'], code: '#', live: '#' },
  { name: '[Project name]', description: '[One line: what it does and what made it interesting to build.]', tags: ['python'], code: '#' },
  { name: '[Project name]', description: '[One line: what it does and what made it interesting to build.]', tags: ['react', 'typescript'], code: '#', live: '#' },
  { name: '[Project name]', description: '[One line: what it does and what made it interesting to build.]', tags: ['python'], code: '#' },
  { name: '[Project name]', description: '[One line: what it does and what made it interesting to build.]', tags: ['react'], code: '#', live: '#' },
  { name: '[Project name]', description: '[One line: what it does and what made it interesting to build.]', tags: ['python', 'react'], code: '#' },
]

export const contact = {
  email: 'you@yourdomain.com',
  /** "All repos" link on the projects section. */
  github: 'https://github.com/[username]',
  links: [
    { label: 'github', href: 'https://github.com/[username]' },
    { label: 'linkedin', href: 'https://www.linkedin.com/in/[username]' },
  ] satisfies Link[],
}
