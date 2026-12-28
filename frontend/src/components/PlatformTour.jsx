import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react'
import { isTourMuted, stopWelcomeChime, storageSet, TOUR_MUTE_KEY } from './tourSound'
import './PlatformTour.css'

export default function PlatformTour({ open, steps, onClose }) {
  const reduceMotion = useReducedMotion()
  const titleId = useId()
  const panelRef = useRef(null)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const [index, setIndex] = useState(0)
  const [muted, setMuted] = useState(isTourMuted)
  const step = steps[index]
  const Icon = step?.icon
  const last = index === steps.length - 1

  const closeTour = () => {
    setIndex(0)
    onClose()
  }

  useEffect(() => {
    if (!open) return undefined
    const frame = window.requestAnimationFrame(() => panelRef.current?.focus())
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIndex(0)
        onCloseRef.current()
      }
      if (event.key === 'ArrowRight') setIndex((current) => Math.min(steps.length - 1, current + 1))
      if (event.key === 'ArrowLeft') setIndex((current) => Math.max(0, current - 1))
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open, steps.length])

  const toggleMute = () => {
    setMuted((current) => {
      const next = !current
      storageSet(TOUR_MUTE_KEY, next ? '1' : '0')
      if (next) stopWelcomeChime()
      return next
    })
  }

  return (
    <AnimatePresence>
      {open && step && (
        <motion.section
          ref={panelRef}
          className="platform-tour"
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
          tabIndex={-1}
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduceMotion ? undefined : { opacity: 0, y: 16 }}
          transition={{ duration: reduceMotion ? 0 : 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          <header className="platform-tour-top">
            <span>Platform tour · {index + 1} / {steps.length}</span>
            <div>
              <button type="button" className="tour-icon-button" onClick={toggleMute} aria-pressed={muted} aria-label={muted ? 'Unmute welcome sound' : 'Mute welcome sound'}>
                {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
              </button>
              <button type="button" className="tour-icon-button" onClick={closeTour} aria-label="Skip platform tour">
                <X size={16} />
              </button>
            </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={step.title}
              initial={reduceMotion ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: reduceMotion ? 0 : 0.22 }}
            >
              <div className="platform-tour-title">
                {Icon && <span className="platform-tour-mark" aria-hidden="true"><Icon size={18} /></span>}
                <h2 id={titleId}>{step.title}</h2>
              </div>
              <p>{step.description}</p>
              <p className="platform-tour-why"><strong>Why it helps. </strong>{step.why}</p>
            </motion.div>
          </AnimatePresence>

          <footer className="platform-tour-controls">
            <button type="button" onClick={() => setIndex((current) => Math.max(0, current - 1))} disabled={index === 0}>
              <ChevronLeft size={16} /> Previous
            </button>
            <button type="button" className="tour-skip" onClick={closeTour}>Skip</button>
            <button type="button" className="tour-next" onClick={() => (last ? closeTour() : setIndex((current) => current + 1))}>
              {last ? 'Finish' : 'Next'} {!last && <ChevronRight size={16} />}
            </button>
          </footer>
        </motion.section>
      )}
    </AnimatePresence>
  )
}
