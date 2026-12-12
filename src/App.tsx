import { lazy, Suspense, useEffect, useRef, type ReactNode } from 'react'
import Hero from './components/Hero'

const About = lazy(() => import('./components/About'))
const Experience = lazy(() => import('./components/Experience'))
const StatsOverview = lazy(() => import('./components/StatsOverview'))
const Projects = lazy(() => import('./components/Projects'))
const Writing = lazy(() => import('./components/Writing'))
const Music = lazy(() => import('./components/Music'))

function SectionFallback({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="section min-h-88" aria-label={`Loading ${id}`} aria-busy="true">
      <p className="font-mono text-13 text-hint" aria-live="polite">
        {children}
      </p>
    </section>
  )
}

export default function App() {
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    const content = main.current
    if (!content) return

    const isLoading = () => content.querySelector('.section[aria-busy="true"]') !== null
    let pendingHash = ''
    const settleAnchor = () => {
      if (!pendingHash || isLoading()) return
      const target = document.getElementById(pendingHash.slice(1))
      pendingHash = ''
      target?.scrollIntoView({ behavior: 'instant' })
    }
    const onHashChange = () => {
      // Native links can scroll to a fallback. Realign once the sections above it have
      // their final heights and the fallback has been replaced.
      const hash = window.location.hash
      pendingHash = hash !== '#top' && hash !== '#main' && isLoading() ? hash : ''
    }
    const observer = new MutationObserver(settleAnchor)
    observer.observe(content, { childList: true })
    onHashChange()
    window.addEventListener('hashchange', onHashChange)

    return () => {
      observer.disconnect()
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])

  return (
    <main id="main" ref={main}>
      <Hero />
      <Suspense fallback={<SectionFallback id="about">loading about…</SectionFallback>}>
        <About />
      </Suspense>
      <Suspense fallback={<SectionFallback id="experience">loading experience…</SectionFallback>}>
        <Experience />
      </Suspense>
      <Suspense fallback={<SectionFallback id="stats">loading impact…</SectionFallback>}>
        <StatsOverview />
      </Suspense>
      <Suspense fallback={<SectionFallback id="projects">loading projects…</SectionFallback>}>
        <Projects />
      </Suspense>
      <Suspense fallback={<SectionFallback id="writing">loading writing…</SectionFallback>}>
        <Writing />
      </Suspense>
      <Suspense fallback={<SectionFallback id="music">loading music…</SectionFallback>}>
        <Music />
      </Suspense>
    </main>
  )
}
