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
  /** Used in the page title and the copyright line in the footer. */
  fullName: 'Evert de Man',
  /** The live address, with a trailing slash; share previews need absolute links. */
  url: 'https://evertdeman.github.io/',
  /** Used in the page title: "<fullName> — <role>" */
  role: 'Senior full-stack engineer',
  greeting: 'Hi, I’m Evert.',
  intro:
    'Senior full-stack engineer with 5+ years in medical device software. I build products from the first commit to the last pixel, and I usually end up designing them too.',
  /** Status pill above your name. Set to null to hide it. */
  availability: 'open to work in the Netherlands' as string | null,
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
          title: 'Neuroscience',
          meta: 'Amsterdam → Berlin',
          description:
            'I studied psychobiology in Amsterdam and then computational neuroscience in Berlin. For my thesis at Charité I trained a model to spot alcohol use in teenagers’ brain scans. It got the highest possible grade and grew into a paper in eLife.',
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
          // non-breaking space keeps the arrow on the same line as "software"
          title: 'Machine learning →\u00a0software',
          meta: '2021 — 2024',
          description:
            'I joined as an ML intern and soon owned tumour segmentation, from training the model to talking to everyone who had an opinion about it. Then I built the services that carry DICOM scans through our AI pipeline.',
          icon: 'cnn',
          stack: ['pytorch', 'python', 'docker', 'bash'],
        },
        {
          title: 'Full-stack',
          meta: '2024 — 2026',
          description:
            'I moved back up the stack and built the React frontends where customers check what the AI found and send it on to RIS and PACS, the hospital systems where it all ends up. I kept one foot in the backend.',
          icon: 'review',
          stack: ['react', 'typescript', 'python'],
        },
        {
          title: 'Senior software engineer',
          meta: '2026 — now',
          description:
            'I’m building the client portal for our new cloud product from scratch. I chose the stack, set up AWS with Terraform and wrote the FastAPI backend and React frontend. I designed the screens too, because I can’t help myself.',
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
  /** Exposure, or anything else worth saying; leave out if unknown. */
  settings?: string
}

export const photography = {
  intro: 'Away from the screen I’m usually out with a camera. A few photos I’m happy with:',
  gear: ['Fujifilm X-T2', 'XC 35mm f/2', 'XF 16mm f/2.8 R WR', 'Nikon F-801s', 'Nikkor 50mm', 'iPhone 11'],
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
      place: 'Taipei',
      alt: 'People eating on wooden benches at a row of street food stalls under hand-painted signs',
      camera: 'F-801s · Nikkor 50mm',
      settings: '35mm film',
    },
    {
      slug: 'puddle',
      place: 'Glasgow',
      alt: 'A blue corner newsagent reflected in a large puddle on a wet street, a passer-by blurred in the foreground',
      camera: 'X-T2 · XC 35mm',
    },
  ] satisfies Photo[],
}

export const contact = {
  /** The big heading; the last word gets the stronger red and blue split. */
  heading: { text: 'I’m open to', lastWord: 'work.' },
  /** Small line above the heading, after a green dot. Phones show only the place. */
  eyebrow: { place: 'Berlin → Amsterdam', role: 'senior full-stack engineer' },
  intro: 'Feel free to say hi.',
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
