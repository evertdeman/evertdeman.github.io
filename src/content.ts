/**
 * Everything personal lives here. Edit this file and the site updates.
 * Anything in [brackets] is a placeholder.
 */
import type { IconName } from './lib/asciiIcons'
import type { SceneName } from './lib/scenes'

/** One step on the CV, shown as a column with a small ASCII animation above it. */
export type Step = {
  title: string
  /** The small line above the title: dates, or places for a step that spans several. */
  meta: string
  description: string
  icon: IconName
  /** Tools used, shown as small badges. */
  stack?: string[]
  /** An external link shown under the description, e.g. a paper. */
  link?: { label: string; href: string }
}

/** A group of steps under one label, e.g. a period of study or one employer. */
export type Stage = { label: string; period?: string; steps: Step[] }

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
    'Senior full-stack engineer. I like building the whole thing: the architecture, backend and database, the frontend, and the interface design too.',
  /** Status pill above your name. Set to null to hide it. */
  availability: 'open to work' as string | null,
  /** ASCII background on the welcome screen. */
  heroScene: 'flow' as SceneName,
  /** Animation speed multiplier for the ASCII backgrounds. */
  asciiSpeed: 1,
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
  title: 'Experience',
  intro: 'From studying how brains work to building the software that reads their scans.',
  /** Put your CV in /public (e.g. public/cv.pdf) and set this to 'cv.pdf'. null hides the button. */
  file: null as string | null,
  fullCv: { label: 'full cv on linkedin', href: 'https://www.linkedin.com/in/evertdeman' },
  /** Side by side on wide screens, each as wide as its number of steps. The last step is highlighted as the current one. */
  stages: [
    {
      label: 'studies',
      steps: [
        {
          title: 'Studying the brain',
          meta: 'Amsterdam → Berlin',
          description:
            'BSc Psychobiology in Amsterdam, then an MSc in Computational Neuroscience at TU and HU Berlin. My thesis at Charité, predicting alcohol use from adolescent brain MRI, was graded 1.0 and became a paper in eLife.',
          icon: 'brain',
          stack: ['python', 'scikit-learn', 'mri'],
          link: {
            label: 'the eLife paper',
            href: 'https://www.researchgate.net/publication/360893417_Structural_differences_in_adolescent_brains_can_predict_alcohol_misuse',
          },
        },
      ],
    },
    {
      label: 'mediaire, Berlin',
      period: '2021 — now',
      steps: [
        {
          title: 'ML intern → software developer',
          meta: '2021 — 2024',
          description:
            'Started on the deep learning models behind mediaire’s brain MRI products and owned tumour segmentation. Then built containerised services in the core AI pipeline, from DICOM intake to the finished results.',
          icon: 'cnn',
          stack: ['pytorch', 'python', 'docker', 'bash'],
        },
        {
          title: 'Full-stack engineer',
          meta: '2024 — 2026',
          description:
            'React frontends where customers review AI results and send them on to clinical systems such as RIS and PACS, while still working on the pipeline’s backend.',
          icon: 'review',
          stack: ['react', 'typescript', 'python'],
        },
        {
          title: 'Senior software engineer',
          meta: '2026 — now',
          description:
            'Leading the client portal for md-suite cloud from the first decision: the stack, AWS with Terraform, the FastAPI backend, the React frontend and its design.',
          icon: 'cloud',
          stack: ['aws', 'terraform', 'fastapi', 'postgresql', 'react'],
          link: { label: 'md-suite', href: 'https://mediaire.ai/en/md-suite/' },
        },
      ],
    },
  ] satisfies Stage[],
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
  /** The big heading; the last word gets the stronger red and blue split. */
  heading: { text: 'I’m open to', lastWord: 'work.' },
  /**
   * Your email as [name, domain, ending], for name@domain.ending, each piece written
   * backwards. The address never appears whole in the repo or on the page; it's only put
   * together when someone clicks "copy my email".
   */
  emailParts: ['namedtreve', 'liamnotorp', 'moc'],
  /** "All repos" link on the projects section. */
  github: 'https://github.com/evertdeman',
  /** This site's own repo, linked in the footer. */
  source: 'https://github.com/evertdeman/evertdeman.github.io',
  links: [
    { label: 'github', href: 'https://github.com/evertdeman' },
    { label: 'linkedin', href: 'https://www.linkedin.com/in/evertdeman' },
  ] satisfies Link[],
}
