import { useEffect, useState } from 'react'

export const SECTIONS = [
  { id: 'welcome', label: 'welcome', n: '00' },
  { id: 'cv', label: 'cv', n: '01' },
  { id: 'projects', label: 'projects', n: '02' },
  { id: 'contact', label: 'contact', n: '03' },
] as const

export type SectionId = (typeof SECTIONS)[number]['id']

/** The section that fills most of the viewport. */
export function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>('welcome')
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId)
      },
      { threshold: 0.5 },
    )
    for (const s of SECTIONS) {
      const el = document.getElementById(s.id)
      if (el) io.observe(el)
    }
    return () => io.disconnect()
  }, [])
  return active
}
