import { useEffect, useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  ExternalLink,
  LoaderCircle,
  LockKeyhole,
  Plus,
  Sparkles,
  Target,
  Users,
} from 'lucide-react'
import './FeatureHub.css'

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '') + '/api/v1/sarvam'

const GEM_COLLECTIONS = {
  'AI & Machine Learning': [
    { name: 'Kaggle', detail: 'Practice with datasets, notebooks and beginner competitions.', url: 'https://www.kaggle.com/' },
    { name: 'Hugging Face', detail: 'Explore open models, datasets and interactive AI demos.', url: 'https://huggingface.co/' },
    { name: 'Google Colab', detail: 'Run Python notebooks in the browser, including GPU-backed sessions when available.', url: 'https://colab.research.google.com/' },
    { name: 'Papers with Code', detail: 'Connect research papers with implementations and benchmarks.', url: 'https://paperswithcode.com/' },
  ],
  'Web Development': [
    { name: 'MDN Web Docs', detail: 'Learn HTML, CSS and JavaScript from a dependable reference.', url: 'https://developer.mozilla.org/' },
    { name: 'GitHub', detail: 'Build a public portfolio and collaborate through repositories.', url: 'https://github.com/' },
    { name: 'CodePen', detail: 'Prototype and share small frontend experiments.', url: 'https://codepen.io/' },
    { name: 'Vercel', detail: 'Deploy frontend projects and share live previews.', url: 'https://vercel.com/' },
  ],
  'Data & Analytics': [
    { name: 'SQLBolt', detail: 'Learn SQL through short interactive lessons.', url: 'https://sqlbolt.com/' },
    { name: 'Kaggle Datasets', detail: 'Find datasets for analysis and portfolio projects.', url: 'https://www.kaggle.com/datasets' },
    { name: 'Looker Studio', detail: 'Create shareable dashboards from connected data sources.', url: 'https://lookerstudio.google.com/' },
    { name: 'Google Colab', detail: 'Explore and analyze data with Python notebooks.', url: 'https://colab.research.google.com/' },
  ],
  'Product & Design': [
    { name: 'Figma', detail: 'Create interface mockups and collaborate on product design.', url: 'https://www.figma.com/' },
    { name: 'Penpot', detail: 'Use an open-source platform for UI design and prototyping.', url: 'https://penpot.app/' },
    { name: 'Coolors', detail: 'Explore accessible starting points for colour palettes.', url: 'https://coolors.co/' },
    { name: 'Canva Design School', detail: 'Learn visual communication and presentation basics.', url: 'https://www.canva.com/designschool/' },
  ],
}

const DEMO_PEERS = [
  'Demo profile A: Python, machine learning and data preparation. Interested in building a beginner AI project and sharing research tasks.',
  'Demo profile B: React, JavaScript and interface design. Interested in building a student-focused web application with an AI feature.',
  'Demo profile C: SQL, Python and dashboard creation. Interested in a data analytics project and documenting insights.',
]

function readLocal(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function navigateTo(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function SkillPills({ value }) {
  return (
    <div className="fh-pills">
      {value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean).slice(0, 8).map((item, index) => (
        <span key={item + index}>{item}</span>
      ))}
    </div>
  )
}

export default function FeatureHub({ onOpenWorkbenchTab, onOpenAiTimeline }) {
  const [career, setCareer] = useState(() => readLocal('skillorbit-career-dna', {
    targetRole: '',
    skills: '',
    interests: '',
    projects: '',
  }))
  const [careerSaved, setCareerSaved] = useState(false)
  const [gemCategory, setGemCategory] = useState('AI & Machine Learning')

  const [peerSkills, setPeerSkills] = useState('')
  const [peerCandidates, setPeerCandidates] = useState(DEMO_PEERS.join('\\n\\n'))
  const [peerMatches, setPeerMatches] = useState([])
  const [peerLoading, setPeerLoading] = useState(false)
  const [peerError, setPeerError] = useState('')

  const [goals, setGoals] = useState(() => readLocal('skillorbit-progress-goals', []))
  const [goalInput, setGoalInput] = useState('')

  useEffect(() => {
    localStorage.setItem('skillorbit-progress-goals', JSON.stringify(goals))
  }, [goals])

  function updateCareer(field, value) {
    setCareer((current) => ({ ...current, [field]: value }))
    setCareerSaved(false)
  }

  function saveCareer(event) {
    event.preventDefault()
    localStorage.setItem('skillorbit-career-dna', JSON.stringify(career))
    setCareerSaved(true)
  }

  async function findPeers(event) {
    event.preventDefault()
    setPeerLoading(true)
    setPeerError('')
    setPeerMatches([])
    try {
      const response = await fetch(API_BASE + '/matching/semantic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: 'Find a project teammate with complementary abilities for a student whose skills are: ' + peerSkills,
          candidates: peerCandidates.split(/\\n\\s*\\n/).map((item) => item.trim()).filter(Boolean).slice(0, 30),
          top_k: 3,
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(typeof data.detail === 'string' ? data.detail : 'Peer matching is unavailable right now.')
      }
      setPeerMatches(Array.isArray(data.matches) ? data.matches : [])
    } catch (error) {
      setPeerError(error instanceof Error ? error.message : 'Could not match demo profiles.')
    } finally {
      setPeerLoading(false)
    }
  }

  function addGoal(event) {
    event.preventDefault()
    const title = goalInput.trim()
    if (!title) return
    setGoals((current) => [...current, { id: String(Date.now()), title, done: false }])
    setGoalInput('')
  }

  function toggleGoal(id) {
    setGoals((current) => current.map((goal) => (
      goal.id === id ? { ...goal, done: !goal.done } : goal
    )))
  }

  function removeGoal(id) {
    setGoals((current) => current.filter((goal) => goal.id !== id))
  }

  const completed = goals.filter((goal) => goal.done).length
  const progress = goals.length ? Math.round((completed / goals.length) * 100) : 0
  const careerReady = Boolean(career.targetRole.trim() && (career.skills.trim() || career.interests.trim()))

  return (
    <div className="feature-hub">
      <section className="fh-section" id="career-dna">
        <div className="fh-heading">
          <span>01 · YOUR STARTING POINT</span>
          <h2>Build your <em>Career DNA</em></h2>
          <p>Capture your direction, current skills and interests. Your profile is saved in this browser only.</p>
        </div>
        <div className="fh-card fh-career-card">
          <form className="fh-form" onSubmit={saveCareer}>
            <label className="fh-field">
              <span>Target role</span>
              <input value={career.targetRole} onChange={(event) => updateCareer('targetRole', event.target.value)} maxLength={120} placeholder="e.g. AI/ML Engineer" required />
            </label>
            <label className="fh-field">
              <span>Skills you have</span>
              <textarea value={career.skills} onChange={(event) => updateCareer('skills', event.target.value)} maxLength={700} placeholder="Python, Java, teamwork..." rows={3} />
            </label>
            <label className="fh-field">
              <span>Interests</span>
              <textarea value={career.interests} onChange={(event) => updateCareer('interests', event.target.value)} maxLength={500} placeholder="AI, healthcare, education, design..." rows={3} />
            </label>
            <label className="fh-field fh-wide">
              <span>Projects or proof of work</span>
              <textarea value={career.projects} onChange={(event) => updateCareer('projects', event.target.value)} maxLength={700} placeholder="Projects, coursework, volunteering or things you have built..." rows={3} />
            </label>
            <button className="fh-primary" type="submit"><CheckCircle2 size={17} /> Save my Career DNA</button>
          </form>
          <aside className="fh-profile-preview">
            <span className="fh-mini-kicker"><Sparkles size={14} /> YOUR PROFILE SNAPSHOT</span>
            {careerReady ? (
              <>
                <h3>{career.targetRole}</h3>
                <p>{career.interests.trim() || 'Your interests will shape the direction of your learning plan.'}</p>
                <SkillPills value={career.skills} />
                {career.projects.trim() && <small>Proof of work: {career.projects}</small>}
              </>
            ) : (
              <>
                <h3>Your career identity starts here</h3>
                <p>Add a target role and at least one skill or interest to preview your profile.</p>
              </>
            )}
            {careerSaved && <div className="fh-success"><CheckCircle2 size={15} /> Saved on this device</div>}
            <button className="fh-text-button" type="button" onClick={() => navigateTo('skill-gap-analyzer')}>Continue to Skill Gap Analyzer <ArrowRight size={15} /></button>
            <small className="fh-privacy"><LockKeyhole size={13} /> Stored in this browser; not synced to an account.</small>
          </aside>
        </div>
      </section>


      <section className="fh-section" id="opportunity-radar">
        <div className="fh-heading">
          <span>04 · FIND YOUR NEXT CHALLENGE</span>
          <h2>Scan your <em>Opportunity Radar</em></h2>
          <p>Explore established opportunity boards, then evaluate a specific listing against your skills using Sarvam Clef.</p>
        </div>
        <div className="fh-card">
          <div className="fh-resource-grid">
            <article className="fh-resource">
              <div className="fh-resource-icon"><ExternalLink size={18} /></div>
              <h3>Unstop</h3>
              <p>Discover student competitions, hackathons, internships and hiring challenges.</p>
              <a href="https://unstop.com/" target="_blank" rel="noreferrer">Browse opportunities <ExternalLink size={14} /></a>
            </article>
            <article className="fh-resource">
              <div className="fh-resource-icon"><ExternalLink size={18} /></div>
              <h3>Devpost</h3>
              <p>Find hackathons and project-building challenges from developer communities.</p>
              <a href="https://devpost.com/hackathons" target="_blank" rel="noreferrer">Browse hackathons <ExternalLink size={14} /></a>
            </article>
            <article className="fh-resource">
              <div className="fh-resource-icon"><ExternalLink size={18} /></div>
              <h3>MLH</h3>
              <p>Explore student hackathons and community events listed by Major League Hacking.</p>
              <a href="https://mlh.io/seasons/2026/events" target="_blank" rel="noreferrer">Browse events <ExternalLink size={14} /></a>
            </article>
            <article className="fh-resource">
              <div className="fh-resource-icon"><ExternalLink size={18} /></div>
              <h3>HackerEarth</h3>
              <p>Look for coding challenges, hackathons and technical competitions.</p>
              <a href="https://www.hackerearth.com/challenges/" target="_blank" rel="noreferrer">Browse challenges <ExternalLink size={14} /></a>
            </article>
          </div>
          <div className="fh-opportunity-action">
            <div><strong>Found an opportunity?</strong><p>Paste its details into the evaluator to check skill fit and relevance.</p></div>
            <button className="fh-primary" type="button" onClick={() => { onOpenWorkbenchTab('opportunity'); navigateTo('sarvam-workbench') }}>Evaluate with Sarvam Clef <ArrowRight size={16} /></button>
          </div>
          <p className="fh-note">These are discovery directories, not a live aggregated feed. Check each listing's official page for current eligibility, deadline and terms.</p>
        </div>
      </section>

      <section className="fh-section" id="hidden-gems">
        <div className="fh-heading">
          <span>03 · GO BEYOND THE USUAL</span>
          <h2>Discover <em>Hidden Gems</em></h2>
          <p>Focused tools and learning resources, grouped by the path you want to explore.</p>
        </div>
        <div className="fh-card">
          <div className="fh-filter-row">
            <label htmlFor="fh-gem-category">Choose an area</label>
            <select id="fh-gem-category" value={gemCategory} onChange={(event) => setGemCategory(event.target.value)}>
              {Object.keys(GEM_COLLECTIONS).map((category) => <option key={category}>{category}</option>)}
            </select>
          </div>
          <div className="fh-resource-grid">
            {GEM_COLLECTIONS[gemCategory].map((item) => (
              <article className="fh-resource" key={item.name}>
                <div className="fh-resource-icon"><BookOpen size={18} /></div>
                <h3>{item.name}</h3>
                <p>{item.detail}</p>
                <a href={item.url} target="_blank" rel="noreferrer">Explore resource <ExternalLink size={14} /></a>
              </article>
            ))}
          </div>
          <p className="fh-note">Curated starter list. These are external resources, not paid endorsements.</p>
        </div>
      </section>

      <section className="fh-section" id="peerverse">
        <div className="fh-heading">
          <span>05 · FIND COMPLEMENTARY SKILLS</span>
          <h2>Explore <em>PeerVerse</em></h2>
          <p>Try semantic matching to see what complementary project teammates could look like.</p>
        </div>
        <div className="fh-card">
          <form className="fh-form fh-peer-form" onSubmit={findPeers}>
            <label className="fh-field fh-wide">
              <span>Your skills and the kind of project you want to build</span>
              <textarea value={peerSkills} onChange={(event) => setPeerSkills(event.target.value)} rows={3} maxLength={900} placeholder="Python and ML; I want to build an AI learning assistant with a frontend teammate." required />
            </label>
            <label className="fh-field fh-wide">
            <span>Candidate profiles to compare (separate each candidate with a blank line)</span>
            <textarea value={peerCandidates} onChange={(event) => setPeerCandidates(event.target.value)} rows={7} maxLength={12000} placeholder="Paste candidate skills or project interests. Separate profiles with a blank line." required />
          </label>
          <button className="fh-primary" type="submit" disabled={peerLoading || !peerSkills.trim() || !peerCandidates.trim()}>
              {peerLoading ? <><LoaderCircle className="fh-spin" size={17} /> Finding matches...</> : <><Users size={17} /> Find sample matches</>}
            </button>
          </form>
          {peerError && <p className="fh-error" role="alert">{peerError}</p>}
          {peerMatches.length > 0 && (
            <div className="fh-peer-results">
              {peerMatches.map((match) => (
                <article className="fh-peer" key={match.index}>
                  <strong>{['Demo profile A', 'Demo profile B', 'Demo profile C'][match.index] || 'Demo profile'}</strong>
                  <p>{match.text}</p>
                  <span>Semantic similarity: {Number(match.similarity).toFixed(3)}</span>
                </article>
              ))}
            </div>
          )}
          <p className="fh-note"><LockKeyhole size={14} /> Semantic matching ranks the profiles you enter. It does not search a student directory; user accounts, live peer discovery and messaging are not available in this MVP.</p>
        </div>
      </section>

      <section className="fh-section" id="progress-orbit">
        <div className="fh-heading">
          <span>06 · KEEP YOUR MOMENTUM</span>
          <h2>Track your <em>Progress Orbit</em></h2>
          <p>Add small learning milestones and mark them complete as you go.</p>
        </div>
        <div className="fh-card fh-progress-card">
          <div className="fh-progress-top">
            <div>
              <strong>{completed} of {goals.length} milestones complete</strong>
              <p>Your progress is saved locally in this browser.</p>
            </div>
            <b>{progress}%</b>
          </div>
          <div className="fh-progress-track"><span style={{ width: progress + '%' }} /></div>
          <form className="fh-add-goal" onSubmit={addGoal}>
            <input value={goalInput} onChange={(event) => setGoalInput(event.target.value)} maxLength={120} placeholder="Add a milestone, e.g. Finish Python functions" />
            <button className="fh-primary" type="submit" disabled={!goalInput.trim()}><Plus size={17} /> Add</button>
          </form>
          {goals.length ? (
            <ul className="fh-goals">
              {goals.map((goal) => (
                <li key={goal.id}>
                  <label><input type="checkbox" checked={goal.done} onChange={() => toggleGoal(goal.id)} /><span className={goal.done ? 'fh-done' : ''}>{goal.title}</span></label>
                  <button type="button" onClick={() => removeGoal(goal.id)} aria-label={'Remove ' + goal.title}>Remove</button>
                </li>
              ))}
            </ul>
          ) : <p className="fh-empty">No milestones yet. Add your first small step above.</p>}
        </div>
      </section>

      <section className="fh-section" id="orbit-ai">
        <div className="fh-heading">
          <span>07 · YOUR PLATFORM GUIDE</span>
          <h2>Meet <em>Orbit AI</em></h2>
          <p>A quick navigator to help you reach the right SkillOrbit tool.</p>
        </div>
        <div className="fh-card fh-orbit-guide">
          <div className="fh-guide-intro">
            <div className="fh-guide-symbol"><Sparkles size={23} /></div>
            <div><h3>What would you like to work on?</h3><p>Choose an action and Orbit AI will take you to the matching workspace.</p></div>
          </div>
          <div className="fh-guide-actions">
            <button type="button" onClick={() => navigateTo('career-dna')}>Build my profile <ArrowRight size={15} /></button>
            <button type="button" onClick={() => navigateTo('skill-gap-analyzer')}>Find my skill gaps <ArrowRight size={15} /></button>
            <button type="button" onClick={() => navigateTo('hidden-gems')}>Explore learning tools <ArrowRight size={15} /></button>
            <button type="button" onClick={() => { onOpenWorkbenchTab('opportunity'); navigateTo('sarvam-workbench') }}>Evaluate an opportunity <ArrowRight size={15} /></button>
            <button type="button" onClick={() => navigateTo('progress-orbit')}>Update my progress <ArrowRight size={15} /></button>
          </div>
          <p className="fh-note">This is a navigation assistant, not an open-ended AI chatbot. Sarvam-powered analysis is available in the linked workspaces.</p>
          <button className="fh-secondary" type="button" onClick={onOpenAiTimeline}>View AI evolution timeline <ArrowRight size={15} /></button>
        </div>
      </section>
    </div>
  )
}
