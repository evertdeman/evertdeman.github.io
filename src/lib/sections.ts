import { useEffect, useState } from 'react'

export const SECTIONS = [
  { id: 'welcome', label: 'welcome', n: '00' },
  { id: 'cv', label: 'cv', n: '01' },
  { id: 'projects', label: 'projects', n: '02' },
  { id: 'contact', label: 'contact', n: '03' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']

/** The section crossing the middle of the viewport (works for sections taller than the screen too). */
export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('welcome')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId)
      },
      { rootMargin: '-50% 0px -50% 0px' },
    )
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [])
  return active
}
