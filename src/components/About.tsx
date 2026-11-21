import { useEffect, useRef } from 'react'
import { site } from '../content'

/** The "i" button top-left, and the card explaining the site's design that it opens. Welcome screen only. */
export function About({ visible }: { visible: boolean }) {
  const card = useRef<HTMLDivElement>(null)
  // close the card when scrolling away from the welcome screen
  useEffect(() => {
    if (!visible && card.current?.matches(':popover-open')) card.current.hidePopover()
  }, [visible])

  return (
    <>
      <button
        type="button"
        popoverTarget="about-site"
        aria-label={site.about.title}
        aria-hidden={!visible}
        tabIndex={visible ? undefined : -1}
        className={`flex size-11 cursor-pointer items-center justify-center rounded-full border border-line bg-bg text-fg transition-[opacity,border-color] duration-300 hover:border-dim ${visible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'}`}
      >
        <span aria-hidden="true" className="ca-text font-display text-xl italic">
          i
        </span>
      </button>

      <div
        ref={card}
        id="about-site"
        popover="auto"
        className="pointer-events-auto fixed inset-auto top-20 right-6 left-6 m-0 max-w-[400px] rounded-2xl border border-line bg-surface p-6 text-fg md:top-24 md:right-auto md:left-14"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="ca-text m-0 font-display text-[28px] leading-tight font-light [--ca-scale:0.6]">
            {site.about.title}
          </h2>
          <button
            type="button"
            popoverTarget="about-site"
            popoverTargetAction="hide"
            aria-label="Close"
            className="-mt-1 -mr-2 flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted transition-colors hover:text-fg"
          >
            ×
          </button>
        </div>
        <p className="mt-3 mb-0 text-sm leading-relaxed text-muted">
          {site.about.body.map((part, i) =>
            typeof part === 'string' ? (
              part
            ) : (
              <a
                key={i}
                href={part.href}
                target="_blank"
                rel="noreferrer"
                className="text-fg underline decoration-line underline-offset-4 hover:ca-text hover:decoration-dim"
              >
                {part.text}
              </a>
            ),
          )}
        </p>
      </div>
    </>
  )
}
