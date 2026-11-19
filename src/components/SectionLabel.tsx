import type { ReactNode } from 'react'

export function SectionLabel({ children }: { children: ReactNode }) {
  return <p className="m-0 font-mono text-xs tracking-wider text-muted">{children}</p>
}
