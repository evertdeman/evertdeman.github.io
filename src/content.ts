/**
 * Everything personal lives here. Edit this file and the site updates.
 * Anything in [brackets] is a placeholder.
 */
import type { SceneName } from './lib/scenes'

export type Role = {
  title: string
  period: string
  description?: string
  /** Tools used in this role, shown as small tags under the description. */
  stack?: string[]
  /** An external link shown under the description, e.g. a paper. */
  link?: { label: string; href: string }
}

/** One organization on the CV timeline, with one or more roles (newest first). */
export type Experience = {
  org: string
  /** Left out where the organization's name already says it, e.g. TU Berlin. */
  place?: string
  period: string
  roles: Role[]
}

export type SkillGroup = { label: string; items: string[] }

export type Project = {
  name: string
  description: string
  tags: string[]
  code?: string
  live?: string
  /** Screenshot in /public, shown on the featured card instead of the ASCII pattern. 16:10 works best. */
  image?: { src: string; alt: string }
  /** A custom animation instead of the generic ASCII pattern. */
  animation?: 'anonymize'
}

export type Link = { label: string; href: string }

export const site = {
  name: 'Evert',
  /** Used in the page title: "<name> — <role>" */
  role: 'Senior full-stack engineer',
  greeting: "Hi, I'm Evert.",
  intro:
    'Senior full-stack engineer who designs as well as builds: from UX and interface design to React frontends and the Python backends behind them.',
  /** Status pill above your name. Set to null to hide it. */
  availability: 'open to work' as string | null,
  /** ASCII background on the welcome screen. */
  heroScene: 'flow' as SceneName,
  /** Animation speed multiplier for the ASCII backgrounds. */
  asciiSpeed: 1,
  /** Seconds for one full chromatic aberration cycle on the welcome screen: half → max → black and white → half. */
  chromaPeriod: 60,
  /** Opened from the "i" button top-left. */
  about: {
    title: 'About the design',
    /** Plain strings, plus { text, href } for inline links. */
    body: [
      'Two ideas meet here. ',
      { text: 'ASCII art', href: 'https://en.wikipedia.org/wiki/ASCII_art' },
      ' turns an image into characters, with dots, dashes and hashes standing in for light and dark. ',
      { text: 'Chromatic aberration', href: 'https://en.wikipedia.org/wiki/Chromatic_aberration' },
      ' is what a lens does when it can’t bring every colour into focus, so red and blue edges slip apart.',
    ] as (string | { text: string; href: string })[],
  },
}

export const cv = {
  summary: "[Two or three sentences about you: what you build, where you're based, and what you're looking for next.]",
  /** Put your CV in /public (e.g. public/cv.pdf) and set this to 'cv.pdf'. null hides the button. */
  file: null as string | null,
  /** The skills card on the CV page, one row per group. */
  skills: [
    { label: 'frontend', items: ['ui/ux design', 'react', 'typescript'] },
    { label: 'backend', items: ['python', 'fastapi', 'flask', 'postgresql'] },
    { label: 'ml', items: ['computer vision'] },
    { label: 'infra', items: ['aws', 'terraform', 'linux', 'bash'] },
    { label: 'workflow', items: ['ci/cd', 'gitlab', 'github', 'playwright', 'ai-native programming'] },
    { label: 'domain', items: ['medical data', 'regulated environments'] },
  ] satisfies SkillGroup[],
  experience: [
    {
      org: 'mediaire',
      place: 'Berlin',
      period: '2021 — now',
      roles: [
        {
          title: 'Senior Software Engineer',
          period: '2026 — now',
          description:
            'Led the client portal for md-suite cloud, the new cloud version of mediaire’s main product, from the first decisions to internal testing. Chose the stack, designed the AWS architecture and set it up with Terraform, and built the FastAPI backend and React frontend, UI/UX design included. Also contribute to md-suite itself and maintain our CI/CD.',
          stack: ['aws', 'terraform', 'fastapi', 'react'],
          link: { label: 'md-suite', href: 'https://mediaire.ai/en/md-suite/' },
        },
        {
          title: 'Full-Stack Engineer',
          period: '2024 — 2026',
          description: '[What you built across frontend and backend, ideally with a result.]',
        },
        {
          title: 'Software Developer',
          period: '2022 — 2024',
          description: '[What you worked on after the internship.]',
        },
        {
          title: 'Machine Learning Intern',
          period: '2021',
          description:
            'Improved and validated the deep learning models behind mediaire’s brain MRI products. Soon became product owner of tumour segmentation in mdbrain, owning the model’s training, its code and the contact with stakeholders.',
          stack: ['pytorch', 'scikit-learn', 'pandas'],
        },
      ],
    },
  ] satisfies Experience[],
  education: [
    {
      org: 'TU Berlin & HU Berlin · joint programme',
      period: '2017 — 2021',
      roles: [
        {
          title: 'MSc Computational Neuroscience',
          period: '2017 — 2021',
          description:
            'Machine learning thesis on adolescent brain MRI at Charité, graded 1.0. It became the basis for a paper in eLife, on which I am second author.',
          link: {
            label: 'Structural differences in adolescent brains can predict alcohol misuse',
            href: 'https://www.researchgate.net/publication/360893417_Structural_differences_in_adolescent_brains_can_predict_alcohol_misuse',
          },
        },
      ],
    },
    {
      org: 'University of Amsterdam',
      place: 'Amsterdam',
      period: '2013 — 2016',
      roles: [
        {
          title: 'BSc Psychobiology',
          period: '2013 — 2016',
          description: 'Neuroscience track. Thesis on the limits of convolutional neural networks, graded 8.5/10.',
        },
      ],
    },
  ] satisfies Experience[],
}

/** The first project is shown large, as the featured one. Two or three more fit best below it. */
export const projects: Project[] = [
  {
    name: 'Kontrast',
    description:
      'A DICOM viewer that runs entirely in the browser. Scroll through CT, MR and X-ray series, search every header tag and anonymise a study before you share it, without patient data ever leaving your machine.',
    tags: ['dicom', 'medical imaging', 'privacy'],
    code: 'https://github.com/evertdeman/kontrast',
    live: 'https://evertdeman.github.io/kontrast/',
    image: {
      src: 'projects/kontrast.webp',
      alt: 'Kontrast showing an axial brain MRI slice, with the series list and DICOM header panel',
    },
  },
  {
    name: 'anondcm',
    description:
      'A small open-source CLI and Python library for anonymising DICOM data, configurable to match your own de-identification rules.',
    tags: ['python', 'cli', 'dicom'],
    code: 'https://github.com/evertdeman/anondcm',
    animation: 'anonymize',
  },
]

export type Photo = {
  /** Name used by scripts/prepare_photos.py, which writes the image files and aspect ratio. */
  slug: string
  alt: string
  /** Shown in the photo's corner and in the enlarged view: place, camera and lens, then exposure. */
  place: string
  camera: string
  settings: string
}

export const photography = {
  intro: 'Away from the screen I’m usually out with a camera. A few photos I’m happy with:',
  gear: ['Fujifilm X-T2', 'XC 35mm f/2', 'XF 16mm f/2.8 R WR', 'iPhone 11'],
  /** Shown in this order over two rows, split so both rows are about equally tall. */
  photos: [
    {
      slug: 'summit',
      place: 'Zugspitze',
      alt: 'People on a steel viewing platform on the rocky Zugspitze summit, under a pink and blue evening sky',
      camera: 'X-T2 · XC 35mm',
      settings: 'f/5.6 · 1/100s · ISO 1250',
    },
    {
      slug: 'cyclists',
      place: 'Berlin',
      alt: 'An adult and a child cycling past three lit garage doors at dusk, over wet cobblestones',
      camera: 'X-T2 · XC 35mm',
      settings: 'f/2.2 · 1/100s · ISO 1600',
    },
    {
      slug: 'atrium',
      place: 'Prague',
      alt: 'Black and white photo of a man leaning on a railing in a tall atrium with stacked balconies',
      camera: 'iPhone 11 · ultra wide',
      settings: 'f/2.4 · 1/120s · ISO 100',
    },
    {
      slug: 'u-bahn',
      place: 'Berlin',
      alt: 'Two yellow Berlin U-Bahn trains side by side under a station roof, a passenger stepping between them',
      camera: 'X-T2 · XF 16mm',
      settings: 'f/4 · 1/100s · ISO 2500',
    },
    {
      slug: 'night-cafe',
      place: 'Bangkok',
      alt: 'A small street café in Bangkok lit up at night under striped awnings, bicycles parked out front',
      camera: 'X-T2 · XC 35mm',
      settings: 'f/2 · 1/40s · ISO 3200',
    },
    {
      slug: 'street-food',
      place: '[Place]',
      alt: 'People eating on wooden benches at a row of street food stalls under hand-painted signs',
      camera: '[Camera · lens]',
      settings: '[Settings]',
    },
    {
      slug: 'puddle',
      place: '[Place]',
      alt: 'A blue corner newsagent reflected in a large puddle on a wet street, a passer-by blurred in the foreground',
      camera: '[Camera · lens]',
      settings: '[Settings]',
    },
  ] satisfies Photo[],
}

export const contact = {
  email: 'you@yourdomain.com',
  /** "All repos" link on the projects section. */
  github: 'https://github.com/evertdeman',
  links: [
    { label: 'github', href: 'https://github.com/evertdeman' },
    { label: 'linkedin', href: 'https://www.linkedin.com/in/evertdeman' },
  ] satisfies Link[],
}
