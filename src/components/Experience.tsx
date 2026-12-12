import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { FaArrowRightArrowLeft, FaAward, FaRotate } from 'react-icons/fa6'
import { experiences, type Experience as Exp, type Position } from '../data/experience'
import { useDragScroll } from '../hooks/useDragScroll'
import { springFlip, springSettle } from '../motion'
import SectionHeading from './SectionHeading'

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function parseYM(ym: string): [number, number] {
  const [y, m] = ym.split('-').map(Number)
  return [y, m]
}

function formatMonthYear(ym: string): string {
  const [y, m] = parseYM(ym)
  return `${MONTHS[m - 1] ?? ''} ${y}`.trim()
}

/** Human duration between a start and an end (null end = now). */
function duration(start: string, end: string | null): string {
  const [ys, ms] = parseYM(start)
  const now = new Date()
  const [ye, me] = end ? parseYM(end) : [now.getFullYear(), now.getMonth() + 1]
  let months = (ye - ys) * 12 + (me - ms) + 1
  if (months < 1) months = 1
  const years = Math.floor(months / 12)
  const rem = months % 12
  const parts: string[] = []
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`)
  if (rem) parts.push(`${rem} mo${rem > 1 ? 's' : ''}`)
  return parts.join(' ')
}

/** Overall span across all positions at a company. */
function overallTenure(exp: Exp): { range: string; length: string } {
  const latest = exp.positions[0]
  const earliest = exp.positions[exp.positions.length - 1]
  const start = formatMonthYear(earliest.start)
  const end = latest.end ? formatMonthYear(latest.end) : 'Present'
  return { range: `${start} — ${end}`, length: duration(earliest.start, latest.end) }
}

function initials(company: string): string {
  return company
    .replace(/[^a-zA-Z0-9 ]/g, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]!.toUpperCase())
    .join('')
}

/**
 * A company accent used as text. Bright accents read on the dark card but wash out on
 * light surfaces, so light mode darkens them by `--accent-ink-shade`.
 */
/** A faint 22px grid laid over each card face, in the theme's neutral ink. */
const GRID_LINES =
  'linear-gradient(color-mix(in srgb, var(--overlay) 6%, transparent) 1px, transparent 1px), ' +
  'linear-gradient(90deg, color-mix(in srgb, var(--overlay) 6%, transparent) 1px, transparent 1px)'

function accentInk(accent: string): string {
  return `color-mix(in oklab, ${accent}, black var(--accent-ink-shade))`
}

function Logo({ exp }: { exp: Exp }) {
  if (exp.logo) {
    return (
      <div className="flex h-11 items-center rounded-card bg-white px-3 shadow-e1">
        <img
          src={exp.logo}
          alt={`${exp.company} logo`}
          width={exp.logoWidth}
          height={exp.logoHeight}
          className="h-6 w-auto max-w-[112px] object-contain"
          loading="lazy"
        />
      </div>
    )
  }

  return (
    <div
      className="flex h-11 w-11 items-center justify-center rounded-card font-mono text-sm font-bold"
      style={{ color: accentInk(exp.accent), background: `${exp.accent}1a`, border: `1px solid ${exp.accent}55` }}
    >
      {initials(exp.company)}
    </div>
  )
}

function PositionRow({ pos, accent }: { pos: Position; accent: string }) {
  const range = `${formatMonthYear(pos.start)} — ${pos.end ? formatMonthYear(pos.end) : 'Present'}`
  return (
    <div>
      <p className="text-sm font-semibold text-heading">{pos.role}</p>
      <p className="mt-0.5 text-xs leading-relaxed" style={{ color: accentInk(`${accent}d9`) }}>
        {range} · {duration(pos.start, pos.end)}
      </p>
    </div>
  )
}

interface ExperienceCardProps {
  exp: Exp
  isFlipped: boolean
  onToggle: () => void
}

function ExperienceCard({ exp, isFlipped, onToggle }: ExperienceCardProps) {
  const reduceMotion = useReducedMotion()
  const rotateY = useMotionValue(0)
  /*
   * The lift is a function of the angle, not a timeline of its own: it peaks edge-on
   * at 90°, where a real card turned over in the hand is nearest the eye. Deriving it
   * this way means a flip that is interrupted, reversed, or caught mid-turn carries
   * the right depth at whatever angle it is actually at — and no unrelated re-render
   * (a drag starting, a sibling card flipping) can replay it as a keyframe would.
   */
  const lift = useTransform(rotateY, [0, 90, 180], [1, 1.035, 1])
  const { range, length } = overallTenure(exp)
  const title = exp.positions[0].role
  const meta = [exp.employmentType, exp.workMode, exp.location].filter(Boolean).join(' · ')
  const highlightTextSize = exp.highlights.length > 1 ? 'text-xs' : 'text-sm'

  const faceBackground = `
    radial-gradient(120% 150% at 100% 0%, ${exp.accent}26, transparent 55%),
    radial-gradient(120% 150% at 0% 100%, ${exp.accent}14, transparent 52%),
    linear-gradient(135deg, var(--surface), var(--surface-2))`

  // One mobile height for every card, just tall enough for the fullest back face on a
  // 320px phone, so the rail keeps a steady frame and the cards stay near-square.
  return (
    <div className="group relative h-106 w-full perspective-[1400px] sm:h-128 md:h-108 lg:h-92">
      <button
        type="button"
        className="absolute inset-0 z-20 cursor-pointer rounded-panel focus:outline-hidden focus-visible:ring-2 focus-visible:ring-offset-4 focus-visible:ring-offset-ink-950"
        style={{ '--tw-ring-color': exp.accent } as CSSProperties}
        aria-label={`${isFlipped ? 'Show summary for' : 'Show details for'} ${title} at ${exp.company}`}
        aria-pressed={isFlipped}
        onClick={onToggle}
      />

      {/* A spring animates from the current angle, so a card caught mid-flip reverses
          from where it actually is instead of jumping to the logical value. */}
      <motion.div
        className="relative h-full w-full transform-3d"
        style={{ rotateY, scale: lift }}
        initial={false}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={reduceMotion ? { duration: 0 } : springFlip}
      >
        <article
          className="absolute inset-0 overflow-hidden rounded-panel border border-line p-6 shadow-e3 backface-hidden sm:p-8"
          style={{ background: faceBackground }}
          aria-hidden={isFlipped}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.15]"
            style={{
              backgroundImage:
                GRID_LINES,
              backgroundSize: '22px 22px',
            }}
          />

          <div className="relative flex items-start justify-between gap-6">
            <span className="badge badge-neutral">
              <FaRotate aria-hidden="true" size={10} />
              View details
            </span>
            <Logo exp={exp} />
          </div>

          <div className="relative mt-14 max-w-2xl sm:mt-16">
            <h3 className="text-[26px] font-bold leading-tight tracking-heading sm:text-[32px]">
              {title}
            </h3>
            {exp.positions.length > 1 && (
              <p className="mt-2.5 text-13 text-muted">
                + {exp.positions.length - 1} earlier role{exp.positions.length > 2 ? 's' : ''}
              </p>
            )}
          </div>

          <div className="absolute inset-x-6 bottom-6 grid gap-5 border-t border-overlay/8 pt-5 sm:inset-x-8 sm:bottom-8 sm:grid-cols-2 sm:items-end">
            <div>
              <p className="meta-label">Company</p>
              <p className="mt-1 text-base font-semibold text-heading">{exp.company}</p>
            </div>
            <div className="sm:text-right">
              <p className="meta-label">Tenure</p>
              <p className="mt-1 text-sm font-medium text-heading">{range}</p>
              <p className="mt-0.5 text-xs font-medium" style={{ color: accentInk(`${exp.accent}d9`) }}>{length}</p>
            </div>
          </div>
        </article>

        <article
          className="absolute inset-0 overflow-hidden rounded-panel border p-5 shadow-e3 backface-hidden transform-[rotateY(180deg)] sm:p-6"
          style={{ background: faceBackground, borderColor: `${exp.accent}80` }}
          aria-hidden={!isFlipped}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.1]"
            style={{
              backgroundImage:
                GRID_LINES,
              backgroundSize: '22px 22px',
            }}
          />

          <div className="relative flex h-full flex-col">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <p className="text-base font-bold tracking-title" style={{ color: accentInk(exp.accent) }}>
                  {exp.company}
                </p>
                {meta && <p className="mt-1 text-xs text-muted">{meta}</p>}
              </div>
              <span className="badge badge-neutral shrink-0">
                <FaRotate aria-hidden="true" size={10} />
                Back
              </span>
            </div>

            <div className="grid flex-1 gap-6 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.4fr)] md:gap-8">
              <div className="space-y-4 md:border-r md:border-overlay/8 md:pr-8">
                <p className="meta-label">
                  Role progression
                </p>
                {exp.positions.map((position, index) => (
                  <PositionRow key={index} pos={position} accent={exp.accent} />
                ))}
              </div>

              <div className="flex flex-col">
                <p className="meta-label mb-3">
                  What I worked on
                </p>
                <ul className="space-y-2">
                  {exp.highlights.map((highlight, index) => (
                    <li key={index} className={`flex gap-2.5 leading-relaxed text-body ${highlightTextSize}`}>
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ background: exp.accent }}
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>

                {exp.award && (
                  <div
                    className="mt-auto flex w-fit items-center gap-2 rounded px-2.5 py-1.5 text-xs font-semibold"
                    style={{ color: accentInk(exp.accent), background: `${exp.accent}14`, border: `1px solid ${exp.accent}40` }}
                  >
                    <FaAward className="shrink-0" />
                    <span>{exp.award}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </article>
      </motion.div>
    </div>
  )
}

export default function Experience() {
  const reduceMotion = useReducedMotion()
  // Cards flip independently, so any number of them can show their detail face.
  const [flippedIds, setFlippedIds] = useState<ReadonlySet<string>>(() => new Set())
  const cardRefs = useRef(new Map<string, HTMLDivElement>())
  const flipAudioRef = useRef<HTMLAudioElement | null>(null)

  /** Cards are `snap-center`, so each rests where its own centre meets the rail's. */
  const getSnapPoints = useCallback((carousel: HTMLDivElement) => {
    const carouselRect = carousel.getBoundingClientRect()
    return [...cardRefs.current.values()].map((card) => {
      const cardRect = card.getBoundingClientRect()
      const offset =
        cardRect.left - carouselRect.left - (carousel.clientWidth - cardRect.width) / 2
      return carousel.scrollLeft + offset
    })
  }, [])

  const {
    ref: carouselRef,
    isDragging,
    stopAnimation,
    animateTo,
    stepBy,
    peek,
    dragHandlers,
  } = useDragScroll(getSnapPoints, Boolean(reduceMotion))

  const railInView = useInView(carouselRef, { once: true, margin: '-25% 0px -25% 0px' })

  // The rail says "drag / swipe to explore" in words; this shows it once. It waits for
  // the cards' own entrance to settle first, so the two are read as separate events
  // rather than as one confusing shuffle.
  useEffect(() => {
    if (!railInView) return
    const nudge = window.setTimeout(() => peek(), 450)
    return () => window.clearTimeout(nudge)
  }, [peek, railInView])

  useEffect(() => {
    const audio = new Audio('/audio/card-flip.mp3')
    audio.preload = 'auto'
    audio.volume = 0.35
    flipAudioRef.current = audio
    return () => {
      audio.pause()
      flipAudioRef.current = null
    }
  }, [])

  function playFlipSound() {
    const audio = flipAudioRef.current
    if (!audio) return

    audio.currentTime = 0
    // Autoplay policy can still reject this; a silent flip is an acceptable outcome.
    void audio.play().catch(() => {})
  }

  /** Brings a card to the middle of the rail without scrolling the page itself. */
  function centerCard(id: string) {
    const carousel = carouselRef.current
    const card = cardRefs.current.get(id)
    if (!carousel || !card) return

    const carouselRect = carousel.getBoundingClientRect()
    const cardRect = card.getBoundingClientRect()
    const offset =
      cardRect.left - carouselRect.left - (carousel.clientWidth - cardRect.width) / 2

    animateTo(carousel.scrollLeft + offset)
  }

  function toggleCard(id: string) {
    const willFlip = !flippedIds.has(id)

    setFlippedIds((current) => {
      const next = new Set(current)
      if (willFlip) next.add(id)
      else next.delete(id)
      return next
    })

    // Any click pulls its card to the middle, including one that flips back to front.
    centerCard(id)
    playFlipSound()
  }

  useEffect(() => {
    if (flippedIds.size === 0) return

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setFlippedIds(new Set())
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [flippedIds])

  return (
    <section id="experience" className="section">
      <SectionHeading label="experience" title="Where I've worked" />

      <div className="experience-bleed">
        <p className="wrap mb-2 flex items-center justify-end gap-2 text-13 text-muted" aria-hidden="true">
          <FaArrowRightArrowLeft size={12} className="text-accent" />
          Drag or swipe to explore · select a card to flip it
        </p>
        <div className="relative">
          {/* overflow-x:auto forces overflow-y:auto, so the symmetric vertical padding
              is what keeps each card's glow and focus ring from being clipped. */}
          <div
            ref={carouselRef}
            className={`experience-carousel flex gap-10 overflow-x-auto overscroll-x-contain py-5 select-none sm:gap-14 lg:gap-16 ${
              isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory'
            }`}
            style={{ paddingInline: 'max(1rem, calc((100% - 40rem) / 2))' }}
            role="region"
            aria-label="Work experience carousel"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget || event.altKey || event.metaKey || event.ctrlKey) return
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
              event.preventDefault()
              stepBy(event.key === 'ArrowLeft' ? -1 : 1)
            }}
            onWheel={stopAnimation}
            onTouchStart={stopAnimation}
            {...dragHandlers}
          >
            {/*
              The slide is a plain wrapper: `useDragScroll` writes the rubber-band
              offset onto the rail's own children, so a transform of theirs would be
              overwritten. It is also the measured box for snapping, which is more
              honest now that the entrance transform sits inside it rather than on it.
            */}
            {experiences.map((exp, index) => (
              <div
                key={exp.id}
                ref={(node: HTMLDivElement | null) => {
                  if (node) cardRefs.current.set(exp.id, node)
                  else cardRefs.current.delete(exp.id)
                }}
                className="w-full shrink-0 snap-center lg:w-160"
                role="group"
                aria-label={`${index + 1} of ${experiences.length}: ${exp.company}`}
              >
                <motion.div
                  initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-70px' }}
                  transition={reduceMotion ? { duration: 0 } : springSettle}
                >
                  <ExperienceCard
                    exp={exp}
                    isFlipped={flippedIds.has(exp.id)}
                    onToggle={() => toggleCard(exp.id)}
                  />
                </motion.div>
              </div>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-y-0 left-0 hidden w-14 bg-linear-to-r from-ink-950 to-transparent sm:block" />
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-14 bg-linear-to-l from-ink-950 to-transparent sm:block" />
        </div>
      </div>
    </section>
  )
}
