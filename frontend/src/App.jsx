
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import AiEvolutionTimeline from './components/AiEvolutionTimeline'
import PlatformTour from './components/PlatformTour'
import { isTourMuted, playWelcomeChime } from './components/tourSound'
import SkillGapAnalyzer from './components/SkillGapAnalyzer'
import SarvamWorkbench from './components/SarvamWorkbench'
import FeatureHub from './components/FeatureHub'
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  BrainCircuit,
  ChevronRight,
  Compass,
  Menu,
  Moon,
  Sparkles,
  Sun,
  Target,
  Users,
  X,
} from 'lucide-react'
import './App.css'

const OrbitSolarSystem = lazy(() => import('./components/OrbitSolarSystem'))

// Seven main SkillOrbit features
const features = [
  {
    icon: BrainCircuit,
    title: 'Career DNA',
    description:
      'Turn your education, projects and interests into a clear career identity.',
    why:
      'A clear identity makes later choices easier to aim, from projects to applications.',
    accent: 'purple',
  },
  {
    icon: Target,
    title: 'Skill Gap Analyzer',
    description:
      'Find the real skills and practical experience your next role demands.',
    why:
      'You can reopen the live analyzer whenever your target role changes.',
    accent: 'cyan',
  },
  {
    icon: Compass,
    title: 'Hidden Gems',
    description:
      'Discover focused tools, courses and technologies beyond the usual noise.',
    why:
      'Helpful when popular advice all sounds the same and you need a sharper next resource.',
    accent: 'pink',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Opportunity Radar',
    description:
      'Keep hackathons, internships and career opportunities in view.',
    why:
      'Opportunities stay in one place instead of disappearing into another tab.',
    accent: 'orange',
  },
  {
    icon: Users,
    title: 'PeerVerse',
    description:
      'Meet people whose abilities and ambitions complement your own.',
    why:
      'Complementary people make projects and accountability easier to find.',
    accent: 'green',
  },
  {
    icon: BarChart3,
    title: 'Progress Orbit',
    description:
      'Watch skills, assessments and projects turn into measurable momentum.',
    why:
      'Visible progress makes it easier to keep practicing.',
    accent: 'blue',
  },
  {
    icon: Sparkles,
    title: 'Orbit AI',
    description:
      'Navigate the platform and explore personalized career guidance.',
    why:
      'Ask career questions in plain language and move through the platform with less guesswork.',
    accent: 'purple',
  },
]

// Tour uses the same seven features without duplicate entries
const tourSteps = features.map(({ icon, title, description, why }) => ({
  icon,
  title,
  description,
  why,
}))

const steps = [
  {
    number: '01',
    title: 'Map your universe',
    description:
      'Capture your strengths, experience, interests and target career.',
  },
  {
    number: '02',
    title: 'Reveal the gaps',
    description:
      'Compare your profile with genuine, role-specific skill requirements.',
  },
  {
    number: '03',
    title: 'Build momentum',
    description:
      'Follow practical milestones and prove progress through real work.',
  },
]

function scrollToSection(id, reduceMotion) {
  document.getElementById(id)?.scrollIntoView({
    behavior: reduceMotion ? 'auto' : 'smooth',
    block: 'start',
  })
}

function OrbitVisual({ onActivateAi, lifted, aiActive }) {
  return (
    <Suspense
      fallback={
        <div
          className="orbit-loading"
          role="status"
          aria-label="Loading solar system"
        >
          <span />
        </div>
      }
    >
      <OrbitSolarSystem
        onActivateAi={onActivateAi}
        lifted={lifted}
        aiActive={aiActive}
      />
    </Suspense>
  )
}

function App() {
  const reduceMotion = useReducedMotion()

  const [theme, setTheme] = useState(
    () => localStorage.getItem('skillorbit-theme') || 'dark'
  )

  const [menuOpen, setMenuOpen] = useState(false)
  const [platformRevealed, setPlatformRevealed] = useState(false)
  const [tourOpen, setTourOpen] = useState(false)
  const [aiTimelineOpen, setAiTimelineOpen] = useState(false)
  const [workbenchTab, setWorkbenchTab] = useState('translate')

  const scrollTarget = useRef(null)

  // Apply selected theme
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('skillorbit-theme', theme)
  }, [theme])

  // Scroll after platform reveal animation
  useEffect(() => {
    if (!platformRevealed || !scrollTarget.current) return undefined

    const id = scrollTarget.current

    const timer = window.setTimeout(() => {
      scrollTarget.current = null
      scrollToSection(id, reduceMotion)
    }, reduceMotion ? 0 : 520)

    return () => window.clearTimeout(timer)
  }, [platformRevealed, reduceMotion])

  // Close menu and overlays using Escape
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        setTourOpen(false)
        setAiTimelineOpen(false)
      }
    }

    window.addEventListener('keydown', handleEscape)

    return () => {
      window.removeEventListener('keydown', handleEscape)
    }
  }, [])

  const toggleTheme = () => {
    setTheme((current) =>
      current === 'dark' ? 'light' : 'dark'
    )
  }

  // Reveal platform and navigate to requested section
  const openPlatform = (id) => {
    setMenuOpen(false)
    setTourOpen(false)

    if (platformRevealed) {
      scrollToSection(id, reduceMotion)
      return
    }

    scrollTarget.current = id
    setPlatformRevealed(true)
  }

  // Start guided tour
  const openTour = () => {
    setMenuOpen(false)

    if (!isTourMuted()) {
      playWelcomeChime()
    }

    setTourOpen(true)
  }

  return (
    <div className="site-shell">

      {/* NAVIGATION */}
      <nav className="nav-bar" aria-label="Main navigation">

        <button
          className="brand"
          type="button"
          onClick={() => scrollToSection('top', reduceMotion)}
          aria-label="SkillOrbit home"
        >
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>

          <span>
            Skill<span>Orbit</span>
          </span>
        </button>

        <div className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>

          <button
            type="button"
            onClick={() => openPlatform('features')}
          >
            Features
          </button>

          <button
            type="button"
            onClick={() => openPlatform('how-it-works')}
          >
            How it works
          </button>

          <button
            type="button"
            onClick={() => {
              scrollToSection('about', reduceMotion)
              setMenuOpen(false)
            }}
          >
            About
          </button>

        </div>

        <div className="nav-actions">

          <button
            className="theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${
              theme === 'dark' ? 'light' : 'dark'
            } theme`}
          >
            {theme === 'dark' ? (
              <Sun size={18} />
            ) : (
              <Moon size={18} />
            )}
          </button>

          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

        </div>
      </nav>

      <main id="top">

        {/* HERO SECTION */}
        <section
          className={`hero-section${
            platformRevealed ? ' hero-lifted' : ''
          }`}
        >

          <div className="hero-grid" aria-hidden="true" />

          <div className="star-field" aria-hidden="true">
            {Array.from({ length: 24 }).map((_, index) => (
              <i
                key={index}
                style={{
                  '--i': index,
                  left: `${(index * 37) % 100}%`,
                  top: `${80 + ((index * 53) % 580)}px`,
                }}
              />
            ))}
          </div>

          {/* HERO TEXT */}
          <motion.div
            className="hero-copy"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 24 }
            }
            animate={{
              opacity: 1,
              y:
                platformRevealed && !reduceMotion
                  ? -12
                  : 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.7,
              ease: [0.16, 1, 0.3, 1],
            }}
          >

            <div className="eyebrow">
              <Sparkles size={15} />
              Build skills. Become unstoppable.
            </div>

            <h1>
              Your Skills.
              <br />
              <span>Your Future.</span>
              <br />
              Your Orbit.
            </h1>

            <section
              className="career-dna-summary"
              aria-labelledby="career-dna-title"
            >
              <h2 id="career-dna-title">
                Career DNA
              </h2>

              <p>
                Turn your skills, projects and interests into
                a clear career direction. Discover what industry
                needs, build practical proof, and find your next
                opportunity.
              </p>
            </section>

            <div className="hero-actions">

              <button
                className="primary-button"
                type="button"
                onClick={() =>
                  openPlatform('skill-gap-analyzer')
                }
              >
                Get Started
                <ArrowRight size={18} />
              </button>

              <button
                className="secondary-button"
                type="button"
                onClick={openTour}
              >
                Explore Platform
                <ChevronRight size={18} />
              </button>

            </div>

            <div className="trust-line">
              <span
                className="trust-avatars"
                aria-hidden="true"
              >
                <i>AD</i>
                <i>RK</i>
                <i>MJ</i>
              </span>

              <span>
                Built for ambitious learners
              </span>
            </div>

          </motion.div>

          {/* 3D SOLAR SYSTEM */}
          <OrbitVisual
            onActivateAi={() => setAiTimelineOpen(true)}
            lifted={platformRevealed}
            aiActive={aiTimelineOpen}
          />

        </section>

        {/* PLATFORM CONTENT */}
        {platformRevealed && (
          <motion.div
            className="platform-reveal"
            initial={
              reduceMotion
                ? false
                : { opacity: 0, y: 32 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: reduceMotion ? 0 : 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
          >

            {/* LIVE SKILL GAP ANALYZER */}
            <SkillGapAnalyzer />
            <SarvamWorkbench initialTab={workbenchTab} onActiveTabChange={setWorkbenchTab} />

            {/* FEATURES */}
            <section
              className="features-section"
              id="features"
            >

              <motion.div
                className="section-heading"
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, y: 18 }
                }
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                  amount: 0.5,
                }}
              >

                <div>
                  <span className="section-kicker">
                    One platform. Every move.
                  </span>

                  <h2>
                    Everything you need to{' '}
                    <em>level up</em>
                  </h2>
                </div>

                <p>
                  From first skill to next opportunity,
                  move with clarity instead of guesswork.
                </p>

              </motion.div>

              <div className="feature-grid">

                {features.map((feature, index) => {
                  const Icon = feature.icon

                  return (
                    <motion.article
                      className={`feature-card accent-${feature.accent}`}
                      key={feature.title}
                      initial={
                        reduceMotion
                          ? false
                          : { opacity: 0, y: 22 }
                      }
                      whileInView={{
                        opacity: 1,
                        y: 0,
                      }}
                      viewport={{
                        once: true,
                        amount: 0.25,
                      }}
                      transition={{
                        delay: reduceMotion
                          ? 0
                          : index * 0.07,
                      }}
                      whileHover={
                        reduceMotion
                          ? undefined
                          : {
                              y: -8,
                              rotateX: 2,
                              rotateY: -2,
                            }
                      }
                    >

                      <div className="feature-icon">
                        <Icon size={24} />
                      </div>

                      <h3>
                        {feature.title}
                      </h3>

                      <p>
                        {feature.description}
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          const destinations = {
                            'Career DNA': 'career-dna',
                            'Skill Gap Analyzer': 'skill-gap-analyzer',
                            'Hidden Gems': 'hidden-gems',
                            'PeerVerse': 'peerverse',
                            'Progress Orbit': 'progress-orbit',
                            'Orbit AI': 'orbit-ai',
                          }

                          if (feature.title === 'Opportunity Radar') {
                            setWorkbenchTab('opportunity')
                            scrollToSection('sarvam-workbench', reduceMotion)
                            return
                          }

                          scrollToSection(destinations[feature.title] || 'how-it-works', reduceMotion)
                        }}
                        aria-label={`Learn more about ${feature.title}`}
                      >
                        Explore
                        <ArrowRight size={16} />
                      </button>

                    </motion.article>
                  )
                })}

              </div>
            </section>

            <FeatureHub
              onOpenWorkbenchTab={setWorkbenchTab}
              onOpenAiTimeline={() => setAiTimelineOpen(true)}
            />

            {/* HOW IT WORKS */}
            <section
              className="how-section"
              id="how-it-works"
            >

              <div
                className="how-orb"
                aria-hidden="true"
              />

              <div className="section-heading how-heading">

                <div>
                  <span className="section-kicker">
                    Your trajectory
                  </span>

                  <h2>
                    Three steps. One clear{' '}
                    <em>orbit.</em>
                  </h2>
                </div>

              </div>

              <div className="steps-grid">

                {steps.map((step, index) => (
                  <motion.article
                    className="step-card"
                    key={step.number}
                    initial={
                      reduceMotion
                        ? false
                        : { opacity: 0, x: -18 }
                    }
                    whileInView={{
                      opacity: 1,
                      x: 0,
                    }}
                    viewport={{
                      once: true,
                      amount: 0.5,
                    }}
                    transition={{
                      delay: reduceMotion
                        ? 0
                        : index * 0.12,
                    }}
                  >

                    <span>
                      {step.number}
                    </span>

                    <div>
                      <h3>
                        {step.title}
                      </h3>

                      <p>
                        {step.description}
                      </p>
                    </div>

                  </motion.article>
                ))}

              </div>
            </section>

          </motion.div>
        )}

      </main>

      {/* GUIDED PLATFORM TOUR */}
      <PlatformTour
        open={tourOpen}
        steps={tourSteps}
        onClose={() => setTourOpen(false)}
      />

      {/* AI EVOLUTION TIMELINE */}
      <AiEvolutionTimeline
        open={aiTimelineOpen}
        onClose={() => setAiTimelineOpen(false)}
      />

      {/* FOOTER */}
      <footer id="about">

        <button
          className="brand footer-brand"
          type="button"
          onClick={() => scrollToSection('top', reduceMotion)}
          aria-label="Back to top"
        >
          <span
            className="brand-mark"
            aria-hidden="true"
          >
            <span />
          </span>

          <span>
            Skill<span>Orbit</span>
          </span>
        </button>

        <p>
          Build skills. Prove them. Find your next opportunity.
        </p>

        <button
          type="button"
          onClick={() => scrollToSection('top', reduceMotion)}
        >
          Back to top
          <ArrowRight size={15} />
        </button>

      </footer>

    </div>
  )
}

export default App
