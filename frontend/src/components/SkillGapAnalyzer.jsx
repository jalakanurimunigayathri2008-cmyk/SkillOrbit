import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CheckCircle2,
  LoaderCircle,
  Target,
} from 'lucide-react'
import './SkillGapAnalyzer.css'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''

function ResultList({ title, icon: Icon, items, kind, renderItem }) {
  return (
    <section className={`analysis-card analysis-${kind}`}>
      <div className="analysis-card-heading">
        <span><Icon size={18} /></span>
        <h3>{title}</h3>
        <small>{items.length}</small>
      </div>
      {items.length ? (
        <ul className="analysis-list">
          {items.map((item, index) => <li key={`${item.name ?? item.title}-${index}`}>{renderItem(item)}</li>)}
        </ul>
      ) : (
        <p className="analysis-empty">No major gaps surfaced for this profile.</p>
      )}
    </section>
  )
}

function Importance({ value }) {
  return <span className={`importance importance-${value}`}>{value}</span>
}

export default function SkillGapAnalyzer() {
  const [targetRole, setTargetRole] = useState('')
  const [skillsText, setSkillsText] = useState('')
  const [experienceLevel, setExperienceLevel] = useState('beginner')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function analyzeSkills(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    const currentSkills = [...new Set(
      skillsText.split(/[,\n]/).map((skill) => skill.trim()).filter(Boolean),
    )]

    try {
      const response = await fetch(`${apiBaseUrl}/api/v1/skill-gap/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target_role: targetRole.trim(),
          current_skills: currentSkills,
          experience_level: experienceLevel,
        }),
      })
      const payload = await response.json()
      if (!response.ok) {
        const detail = payload.detail
        const message = typeof detail === 'string'
          ? detail
          : Array.isArray(detail)
            ? detail.map((issue) => issue.msg).filter(Boolean).join(' ')
            : `Analysis failed (${response.status}).`
        throw new Error(message)
      }
      setResult(payload)
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Could not complete the analysis. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="analyzer-section" id="skill-gap-analyzer">
      <div className="analyzer-intro">
        <span className="section-kicker"><BrainCircuit size={15} /> Career intelligence</span>
        <h2>Turn your next role into a <em>clear game plan.</em></h2>
        <p>
          Share where you want to go and what you already know. Sarvam AI will map
          role expectations, highlight skill gaps and suggest practical next steps.
        </p>
        <div className="analyzer-promise">
          <CheckCircle2 size={17} />
          <span>Personalized to your profile. No generic course dump.</span>
        </div>
      </div>

      <div className="analyzer-workspace">
        <form className="analyzer-form" onSubmit={analyzeSkills}>
          <div className="analyzer-form-head">
            <span className="form-step">YOUR STARTING POINT</span>
            <span className="form-step-index">01 / 01</span>
          </div>

          <label htmlFor="target-role">Target role</label>
          <input
            id="target-role"
            name="target_role"
            type="text"
            autoComplete="organization-title"
            placeholder="e.g. AI/ML Engineer"
            maxLength={120}
            value={targetRole}
            onChange={(event) => setTargetRole(event.target.value)}
            required
          />

          <label htmlFor="current-skills">Skills you have today</label>
          <textarea
            id="current-skills"
            name="current_skills"
            placeholder="Python, SQL, basic machine learning..."
            rows={4}
            value={skillsText}
            onChange={(event) => setSkillsText(event.target.value)}
          />
          <span className="field-hint">Separate skills with commas or new lines.</span>

          <label htmlFor="experience-level">Your learning level</label>
          <select
            id="experience-level"
            name="experience_level"
            value={experienceLevel}
            onChange={(event) => setExperienceLevel(event.target.value)}
          >
            <option value="beginner">Just getting started</option>
            <option value="intermediate">Building projects and confidence</option>
            <option value="advanced">Experienced and ready to specialize</option>
          </select>

          <button className="analyze-button" type="submit" disabled={loading}>
            {loading ? (
              <><LoaderCircle className="loading-spinner" size={18} /> Analyzing your profile...</>
            ) : (
              <>Analyze My Skills <ArrowRight size={18} /></>
            )}
          </button>

          {error && (
            <div className="analyzer-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}
        </form>

        <div className="analysis-results" aria-live="polite">
          {!result && !loading && !error && (
            <div className="analysis-placeholder">
              <div className="placeholder-orbit"><Target size={30} /></div>
              <h3>Your skill map starts here</h3>
              <p>Complete your profile and analyze to see role expectations, gaps and a practical learning route.</p>
              <div className="placeholder-tags"><span>Role skills</span><span>Priorities</span><span>Projects</span></div>
            </div>
          )}

          {loading && (
            <div className="analysis-placeholder analysis-waiting">
              <LoaderCircle className="loading-spinner" size={30} />
              <h3>Connecting to Sarvam AI</h3>
              <p>Comparing your profile with role expectations. This can take a few seconds.</p>
            </div>
          )}

          {result && (
            <motion.div
              className="analysis-result-content"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
            >
              <div className="analysis-summary">
                <div className="summary-title"><span><BrainCircuit size={17} /></span> YOUR CAREER READOUT</div>
                <h3>{targetRole}</h3>
                <p>{result.analysis.summary}</p>
                <span className="source-label">Generated by {result.provider} · {result.model}</span>
              </div>

              <div className="analysis-results-grid">
                <ResultList
                  title="Industry expectations"
                  icon={Target}
                  items={result.analysis.industry_expectations}
                  kind="expectations"
                  renderItem={(item) => (
                    <>
                      <div className="result-item-title"><strong>{item.name}</strong><Importance value={item.importance} /></div>
                      <p>{item.reason}</p>
                    </>
                  )}
                />
                <ResultList
                  title="Skills to build"
                  icon={ArrowRight}
                  items={result.analysis.missing_skills}
                  kind="gaps"
                  renderItem={(item) => (
                    <>
                      <div className="result-item-title"><strong>{item.name}</strong><Importance value={item.priority} /></div>
                      <p>{item.reason}</p>
                    </>
                  )}
                />
                <ResultList
                  title="Priority areas"
                  icon={Target}
                  items={result.analysis.priority_areas}
                  kind="priorities"
                  renderItem={(item) => <><strong>{item.title}</strong><p>{item.rationale}</p></>}
                />
                <ResultList
                  title="Learn by building"
                  icon={BookOpen}
                  items={result.analysis.learning_suggestions}
                  kind="learning"
                  renderItem={(item) => (
                    <>
                      <strong>{item.title}</strong>
                      <p>{item.description}</p>
                      <span className="project-prompt">Try: {item.project}</span>
                    </>
                  )}
                />
              </div>
              <p className="verification-note">{result.verification_note}</p>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  )
}
