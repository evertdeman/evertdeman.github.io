import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { photography, type Photo } from '../content'
import { PHOTO_ASPECTS } from '../lib/photoAspects'

const WIDTHS = [400, 800, 1600] as const
const url = (slug: string, width: (typeof WIDTHS)[number]) => `${import.meta.env.BASE_URL}photos/${slug}-${width}.webp`
const srcSet = (slug: string) => WIDTHS.map((w) => `${url(slug, w)} ${w}w`).join(', ')
const aspectOf = (slug: string) => {
  if (!(slug in PHOTO_ASPECTS) && import.meta.env.DEV) {
    console.warn(`No aspect ratio for photo "${slug}": run scripts/prepare_photos.py for it.`)
  }
  return PHOTO_ASPECTS[slug] ?? 1.5
}

const photos = photography.photos as Photo[]

// Two rows, split where their summed aspect ratios are closest, so both rows end up about as tall.
const sums = photos.map((_, i) => photos.slice(0, i).reduce((t, p) => t + aspectOf(p.slug), 0))
const total = photos.reduce((t, p) => t + aspectOf(p.slug), 0)
const splitAt =
  photos.length < 2
    ? photos.length
    : sums.reduce((best, s, i) => (i > 0 && Math.abs(total - 2 * s) < Math.abs(total - 2 * sums[best]) ? i : best), 1)
const rows = [photos.slice(0, splitAt), photos.slice(splitAt)].filter((r) => r.length > 0)

/**
 * Rendered width of each tile, so the browser fetches the smallest file that's still sharp.
 * Phones: half the screen minus padding. From sm up: the tile's share of its row, which spans
 * the screen minus the section's side padding (48px, or 176px from md up).
 */
const sizesOf = (photo: Photo) => {
  const row = rows.find((r) => r.includes(photo)) ?? [photo]
  const share = (aspectOf(photo.slug) / row.reduce((t, p) => t + aspectOf(p.slug), 0)).toFixed(3)
  return `(min-width: 768px) calc((100vw - 176px) * ${share}), (min-width: 640px) calc((100vw - 48px) * ${share}), calc(50vw - 28px)`
}

/** One photo tile, uncropped, with place and settings in the corner. */
function Tile({ photo, onOpen }: { photo: Photo; onOpen: () => void }) {
  const [loaded, setLoaded] = useState(false)
  // a cached image can finish loading before React attaches onLoad
  const imgRef = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth > 0) setLoaded(true)
  }, [])

  return (
    // phones: two masonry columns; from sm up: rows, with widths in proportion to aspect ratio so a row shares one height
    <div
      className="group @container relative mb-2 w-full break-inside-avoid overflow-hidden rounded-lg border border-line bg-surface sm:mb-0 sm:w-auto sm:grow-(--grow) sm:basis-0"
      style={{ aspectRatio: aspectOf(photo.slug), '--grow': aspectOf(photo.slug) } as CSSProperties}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Enlarge: ${photo.alt}`}
        className="absolute inset-0 block cursor-zoom-in p-0"
      >
        <img
          ref={imgRef}
          src={url(photo.slug, 800)}
          srcSet={srcSet(photo.slug)}
          sizes={sizesOf(photo)}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 group-hover:scale-[1.02] ${loaded ? 'opacity-100' : 'opacity-0'}`}
        />
      </button>
      <span className="pointer-events-none absolute bottom-2 left-2 flex max-w-[calc(100%-16px)] flex-col rounded-md bg-bg/75 px-2 py-1 font-mono text-[10.5px] leading-snug backdrop-blur-sm">
        <span className="font-sans text-xs font-medium text-fg">{photo.place}</span>
        {/* phone tiles are too small for the details; the enlarged view shows them */}
        <span className="hidden text-muted sm:block">{photo.camera}</span>
        {photo.settings && <span className="hidden text-muted sm:block">{photo.settings}</span>}
      </span>
    </div>
  )
}

/** Enlarged view in a modal dialog, with previous and next. */
function Lightbox({ index, onChange }: { index: number | null; onChange: (i: number | null) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const photo = index === null ? null : photos[index]

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (index !== null && !dialog.open) dialog.showModal()
    if (index === null && dialog.open) dialog.close()
  }, [index])

  const step = (delta: number) => index !== null && onChange((index + delta + photos.length) % photos.length)

  return (
    <dialog
      ref={ref}
      aria-label={photo?.alt}
      onClose={() => onChange(null)}
      onClick={(e) => e.target === e.currentTarget && onChange(null)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') step(1)
        if (e.key === 'ArrowLeft') step(-1)
      }}
      className="m-auto max-h-none max-w-none bg-transparent p-0 text-fg backdrop:bg-bg/90 backdrop:backdrop-blur-sm"
    >
      {photo && (
        <figure className="m-0 flex flex-col items-center gap-3 p-4">
          <img
            src={url(photo.slug, 1600)}
            srcSet={srcSet(photo.slug)}
            sizes="min(92vw, 1600px)"
            alt={photo.alt}
            className="block max-h-[82dvh] w-auto max-w-[min(92vw,1600px)] rounded-lg"
          />
          <figcaption className="flex w-full items-center justify-between gap-4 font-mono text-xs text-muted">
            <span>{[photo.place, photo.camera, photo.settings].filter(Boolean).join(' · ')}</span>
            <span className="flex gap-1">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous photo"
                className="size-9 cursor-pointer rounded-full text-fg hover:ca-text"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next photo"
                className="size-9 cursor-pointer rounded-full text-fg hover:ca-text"
              >
                →
              </button>
              <button
                type="button"
                onClick={() => onChange(null)}
                aria-label="Close"
                className="size-9 cursor-pointer rounded-full text-fg hover:ca-text"
              >
                ×
              </button>
            </span>
          </figcaption>
        </figure>
      )}
    </dialog>
  )
}

export function Photos() {
  const [open, setOpen] = useState<number | null>(null)
  return (
    <section
      id="photos"
      aria-labelledby="photos-title"
      className="flex min-h-dvh snap-start snap-always flex-col gap-6 px-6 pt-28 pb-10 md:pr-30 md:pl-14 md:pt-32"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="flex flex-col gap-4">
          <h2
            id="photos-title"
            className="ca-text m-0 font-display [--ca-scale:0.8] text-[clamp(44px,6vw,64px)] leading-none font-light tracking-[-0.02em]"
          >
            Photography
          </h2>
          <p className="m-0 text-[17px] leading-relaxed text-muted">{photography.intro}</p>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0 font-mono text-[13px]" aria-label="Gear">
          {photography.gear.map((g) => (
            <li key={g} className="rounded-md border border-line bg-surface px-2.5 py-1 whitespace-nowrap text-fg">
              {g}
            </li>
          ))}
        </ul>
      </div>

      <div
        // full width, so the photos line up with the right margin of the other sections
        className="columns-2 gap-2 sm:flex sm:flex-col sm:gap-3"
      >
        {rows.map((row, r) => (
          <div key={r} className="contents sm:flex sm:gap-3">
            {row.map((photo) => (
              <Tile key={photo.slug} photo={photo} onOpen={() => setOpen(photos.indexOf(photo))} />
            ))}
          </div>
        ))}
      </div>

      <Lightbox index={open} onChange={setOpen} />
    </section>
  )
}
