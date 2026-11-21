import { Header } from './components/Header'
import { SectionDots } from './components/SectionDots'
import { useActiveSection } from './lib/sections'
import { Contact } from './sections/Contact'
import { CV } from './sections/CV'
import { Hero } from './sections/Hero'
import { Photos } from './sections/Photos'
import { Projects } from './sections/Projects'

export default function App() {
  const active = useActiveSection()
  return (
    <>
      <a
        href="#cv"
        className="fixed top-3 left-3 z-30 -translate-y-20 rounded-md bg-fg px-3 py-2 font-mono text-xs text-bg focus:translate-y-0"
      >
        skip to content
      </a>
      <Header active={active} />
      <SectionDots active={active} />
      <main>
        <Hero />
        <CV />
        <Projects />
        <Photos />
        <Contact />
      </main>
    </>
  )
}
