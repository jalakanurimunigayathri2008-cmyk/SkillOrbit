import { lazy, Suspense, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import SkillGapAnalyzer from './components/SkillGapAnalyzer'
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

const features = [
  {
    icon: BrainCircuit,
    title: 'Career DNA',
    description: 'Turn your education, projects and interests into a clear career identity.',
    accent: 'purple',
  },
  {
    icon: Target,
    title: 'Skill Gap Analyzer',
    description: 'Find the real skills and practical experience your next role demands.',
    accent: 'cyan',
  },
  {
    icon: Compass,
    title: 'Hidden Gems',
    description: 'Discover focused tools, courses and technologies beyond the usual noise.',
    accent: 'pink',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Opportunity Radar',
    description: 'Keep hackathons, internships and career opportunities in view.',
    accent: 'orange',
  },
  {
    icon: Users,
    title: 'PeerVerse',
    description: 'Meet people whose abilities and ambitions complement your own.',
    accent: 'green',
  },
  {
    icon: BarChart3,
    title: 'Progress Orbit',
    description: 'Watch skills, assessments and projects turn into measurable momentum.',
    accent: 'blue',
  },
  {
    icon: Sparkles,
    title: 'Orbit AI',
    description: 'Navigate the platform and explore personalized career guidance.',
    accent: 'purple',
  },
]

const steps = [
  {
    number: '01',
    title: 'Map your universe',
    description: 'Capture your strengths, experience, interests and target career.',
  },
  {
    number: '02',
    title: 'Reveal the gaps',
    description: 'Compare your profile with genuine, role-specific skill requirements.',
  },
  {
    number: '03',
    title: 'Build momentum',
    description: 'Follow practical milestones and prove progress through real work.',
  },
]

const scrollTo = (id) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
}

function OrbitVisual() {
  return (
    <Suspense fallback={
      <div className="orbit-loading" role="status" aria-label="Loading solar system">
        <span />
      </div>
    }>
      <OrbitSolarSystem />
    </Suspense>
  )
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('skillorbit-theme') || 'dark')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('skillorbit-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))

  return (
    <div className="site-shell">
      <nav className="nav-bar" aria-label="Main navigation">
        <button className="brand" type="button" onClick={() => scrollTo('top')} aria-label="SkillOrbit home">
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span>Skill<span>Orbit</span></span>
        </button>

        <div className={`nav-links ${menuOpen ? 'nav-links-open' : ''}`}>
          <button type="button" onClick={() => { scrollTo('features'); setMenuOpen(false) }}>Features</button>
          <button type="button" onClick={() => { scrollTo('how-it-works'); setMenuOpen(false) }}>How it works</button>
          <button type="button" onClick={() => { scrollTo('about'); setMenuOpen(false) }}>About</button>
        </div>

        <div className="nav-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button className="nav-cta" type="button" onClick={() => scrollTo('features')}>
            Explore <ArrowRight size={16} />
          </button>
          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <main id="top">
        <section className="hero-section">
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

          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="eyebrow"><Sparkles size={15} /> Build skills. Become unstoppable.</div>
            <h1>
              Your Skills.
              <br />
              <span>Your Future.</span>
              <br />
              Your Orbit.
            </h1>
            <section className="career-dna-summary" aria-labelledby="career-dna-title">
              <h2 id="career-dna-title">Career DNA</h2>
              <p>
                Turn your skills, projects and interests into a clear career direction.
                Discover what industry needs, build practical proof, and find your next opportunity.
              </p>
            </section>
            <div className="hero-actions">
              <button className="primary-button" type="button" onClick={() => scrollTo('skill-gap-analyzer')}>
                Get Started <ArrowRight size={18} />
              </button>
              <button className="secondary-button" type="button" onClick={() => scrollTo('features')}>
                Explore Platform <ChevronRight size={18} />
              </button>
            </div>
            <div className="trust-line">
              <span className="trust-avatars" aria-hidden="true">
                <i>AD</i><i>RK</i><i>MJ</i>
              </span>
              <span>Built for ambitious learners</span>
            </div>
          </motion.div>

          <OrbitVisual />
        </section>

        <SkillGapAnalyzer />

        <section className="features-section" id="features">
          <motion.div
            className="section-heading"
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
          >
            <div>
              <span className="section-kicker">One platform. Every move.</span>
              <h2>Everything you need to <em>level up</em></h2>
            </div>
            <p>From first skill to next opportunity, move with clarity instead of guesswork.</p>
          </motion.div>

          <div className="feature-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.article
                  className={`feature-card accent-${feature.accent}`}
                  key={feature.title}
                  initial={{ opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ delay: index * 0.07 }}
                  whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
                >
                  <div className="feature-icon"><Icon size={24} /></div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                  <button
                    type="button"
                    onClick={() => scrollTo(feature.title === 'Skill Gap Analyzer' ? 'skill-gap-analyzer' : 'how-it-works')}
                    aria-label={`Learn more about ${feature.title}`}
                  >
                    Explore <ArrowRight size={16} />
                  </button>
                </motion.article>
              )
            })}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="how-orb" aria-hidden="true" />
          <div className="section-heading how-heading">
            <div>
              <span className="section-kicker">Your trajectory</span>
              <h2>Three steps. One clear <em>orbit.</em></h2>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map((step, index) => (
              <motion.article
                className="step-card"
                key={step.number}
                initial={{ opacity: 0, x: -18 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: index * 0.12 }}
              >
                <span>{step.number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      </main>

      <footer id="about">
        <button className="brand footer-brand" type="button" onClick={() => scrollTo('top')} aria-label="Back to top">
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>Skill<span>Orbit</span></span>
        </button>
        <p>Build skills. Prove them. Find your next opportunity.</p>
        <button type="button" onClick={() => scrollTo('top')}>Back to top <ArrowRight size={15} /></button>
      </footer>
    </div>
  )
}

export default App
