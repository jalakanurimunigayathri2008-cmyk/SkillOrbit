import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { X } from 'lucide-react'
import './AiEvolutionTimeline.css'

const eras = [
  {
    year: '1956',
    title: 'Early AI',
    summary: 'The Dartmouth workshop gave the field its name. Early programs followed hand-written rules for logic, games, and simple question answering.',
  },
  {
    year: '1990s',
    title: 'Machine learning',
    summary: 'Systems started learning patterns from examples instead of only following fixed rules. That made ranking, prediction, and filtering useful in everyday software.',
  },
  {
    year: '2012',
    title: 'Deep learning',
    summary: 'Layered neural networks, more data, and faster chips produced a jump in vision and speech. Image recognition was one of the first public turning points.',
  },
  {
    year: '2017–2022',
    title: 'Generative AI',
    summary: 'The transformer architecture led to models that write, translate, code, and create images from prompts. Chat assistants made that feel conversational.',
  },
  {
    year: 'Today',
    title: 'AI agents',
    summary: 'Agents go beyond a single answer. They can plan a task, use tools, and take a short sequence of steps toward a goal you describe.',
  },
]

export default function AiEvolutionTimeline({ open, onClose }) {
  const reduceMotion = useReducedMotion()
  const titleId = useId()
  const closeRef = useRef(null)
  const [active, setActive] = useState(0)
  const era = eras[active]

  useEffect(() => {
    if (!open) return undefined
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus())
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') setActive((index) => Math.min(eras.length - 1, index + 1))
      if (event.key === 'ArrowLeft') setActive((index) => Math.max(0, index - 1))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="ai-timeline-backdrop"
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.25 }}
          onClick={onClose}
        >
          <motion.section
            className="ai-timeline"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <header className="ai-timeline-header">
              <div>
                <span className="section-kicker">AI evolution</span>
                <h2 id={titleId}>How AI grew up</h2>
              </div>
              <button ref={closeRef} type="button" className="ai-timeline-close" onClick={onClose} aria-label="Close AI evolution timeline">
                <X size={18} />
              </button>
            </header>

            <div className="ai-timeline-track" role="tablist" aria-label="AI history">
              <span className="ai-timeline-line" aria-hidden="true">
                <span style={{ transform: `scaleX(${active / (eras.length - 1)})` }} />
              </span>
              {eras.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  role="tab"
                  aria-selected={index === active}
                  className={index === active ? 'is-active' : undefined}
                  onClick={() => setActive(index)}
                >
                  <i aria-hidden="true" />
                  <span>{item.year}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.article
                key={era.title}
                role="tabpanel"
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: reduceMotion ? 0 : 0.22 }}
              >
                <p className="ai-timeline-year">{era.year}</p>
                <h3>{era.title}</h3>
                <p>{era.summary}</p>
              </motion.article>
            </AnimatePresence>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
