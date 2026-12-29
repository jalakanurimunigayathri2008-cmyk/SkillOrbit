import { useEffect, useState } from 'react'
import { Sparkles, Languages, Mic, Volume2, FileText, BriefcaseBusiness, Search, RefreshCw } from 'lucide-react'

const API = `${import.meta.env.VITE_API_BASE_URL ?? ''}/api/v1/sarvam`

const languages = [
  ['English', 'en-IN'],
  ['Telugu', 'te-IN'],
  ['Hindi', 'hi-IN'],
  ['Tamil', 'ta-IN'],
  ['Kannada', 'kn-IN'],
  ['Malayalam', 'ml-IN'],
  ['Marathi', 'mr-IN'],
  ['Bengali', 'bn-IN'],
  ['Gujarati', 'gu-IN'],
  ['Punjabi', 'pa-IN'],
  ['Odia', 'od-IN'],
]

const formalLanguages = [
  ['English', 'en-IN'],
  ['Telugu', 'te-IN'],
  ['Hindi', 'hi-IN'],
  ['Tamil', 'ta-IN'],
  ['Kannada', 'kn-IN'],
  ['Malayalam', 'ml-IN'],
  ['Marathi', 'mr-IN'],
  ['Bengali', 'bn-IN'],
  ['Gujarati', 'gu-IN'],
  ['Punjabi', 'pa-IN'],
  ['Odia', 'od-IN'],
  ['Assamese', 'as-IN'],
  ['Bodo', 'brx-IN'],
  ['Dogri', 'doi-IN'],
  ['Konkani', 'kok-IN'],
  ['Kashmiri', 'ks-IN'],
  ['Maithili', 'mai-IN'],
  ['Manipuri', 'mni-IN'],
  ['Nepali', 'ne-IN'],
  ['Sanskrit', 'sa-IN'],
  ['Santali', 'sat-IN'],
  ['Sindhi', 'sd-IN'],
  ['Urdu', 'ur-IN'],
]

const tabs = [
  ['translate', 'Mayura Translate', Languages],
  ['formal', 'Sarvam Translate', Languages],
  ['transliterate', 'Script Convert', Sparkles],
  ['detect', 'Language ID', Search],
  ['prism', 'Career Prism', BriefcaseBusiness],
  ['voice', 'Voice Studio', Mic],
  ['document', 'Document AI', FileText],
  ['opportunity', 'Opportunity Fit', BriefcaseBusiness],
  ['matching', 'Smart Match', Search],
]

const splitItems = (value) =>
  value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean)

async function apiRequest(path, options = {}) {
  const response = await fetch(`${API}${path}`, options)
  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : `Request failed (${response.status})`,
    )
  }

  return data
}

export default function SarvamWorkbench({ initialTab = 'translate', onActiveTabChange }) {
  const [active, setActive] = useState(initialTab)

  useEffect(() => {
    if (tabs.some(([id]) => id === initialTab)) setActive(initialTab)
  }, [initialTab])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const [text, setText] = useState('')
  const [targetLanguage, setTargetLanguage] = useState('te-IN')
  const [translationMode, setTranslationMode] = useState('modern-colloquial')
  const [formalText, setFormalText] = useState('')
  const [formalSource, setFormalSource] = useState('en-IN')
  const [formalTarget, setFormalTarget] = useState('te-IN')
  const [scriptText, setScriptText] = useState('')
  const [scriptSource, setScriptSource] = useState('te-IN')
  const [scriptTarget, setScriptTarget] = useState('en-IN')
  const [numeralsFormat, setNumeralsFormat] = useState('international')
  const [spokenForm, setSpokenForm] = useState(false)
  const [detectText, setDetectText] = useState('')
  const [careerRole, setCareerRole] = useState('')
  const [careerSkills, setCareerSkills] = useState('')
  const [careerInterests, setCareerInterests] = useState('')
  const [careerLevel, setCareerLevel] = useState('beginner')
  const [careerProjects, setCareerProjects] = useState('')

  const [voiceText, setVoiceText] = useState('')
  const [voiceLanguage, setVoiceLanguage] = useState('en-IN')
  const [audioFile, setAudioFile] = useState(null)
  const [speechAudio, setSpeechAudio] = useState('')

  const [documentFile, setDocumentFile] = useState(null)
  const [documentLanguage, setDocumentLanguage] = useState('en-IN')
  const [jobId, setJobId] = useState('')

  const [opportunityTitle, setOpportunityTitle] = useState('')
  const [opportunityDescription, setOpportunityDescription] = useState('')
  const [requiredSkills, setRequiredSkills] = useState('')
  const [studentSkills, setStudentSkills] = useState('')
  const [targetRoles, setTargetRoles] = useState('')

  const [matchQuery, setMatchQuery] = useState('')
  const [candidates, setCandidates] = useState('')

  async function execute(task) {
    setBusy(true)
    setError('')
    setResult(null)

    try {
      const data = await task()
      setResult(
  data && typeof data === 'object'
    ? Object.fromEntries(
        Object.entries(data).filter(([key]) => key !== 'audio_base64'),
      )
    : data,
)
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
      return null
    } finally {
      setBusy(false)
    }
  }

  async function translate() {
    await execute(() =>
      apiRequest('/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          source_language_code: 'auto',
          target_language_code: targetLanguage,
          mode: translationMode,
        }),
      }),
    )
  }


  async function formalTranslate() {
    await execute(() => apiRequest('/translate/formal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: formalText,
        source_language_code: formalSource,
        target_language_code: formalTarget,
      }),
    }))
  }

  async function transliterate() {
    await execute(() => apiRequest('/transliterate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: scriptText,
        source_language_code: scriptSource,
        target_language_code: scriptTarget,
        numerals_format: numeralsFormat,
        spoken_form: spokenForm,
      }),
    }))
  }

  async function detectLanguage() {
    await execute(() => apiRequest('/language/detect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: detectText }),
    }))
  }

  async function assessCareer() {
    await execute(() => apiRequest('/career/decision', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_role: careerRole,
        current_skills: splitItems(careerSkills),
        experience_level: careerLevel,
        interests: splitItems(careerInterests),
        project_evidence: careerProjects,
      }),
    }))
  }

  async function generateSpeech() {
    setSpeechAudio('')

    const data = await execute(() =>
      apiRequest('/text-to-speech', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: voiceText,
          language_code: voiceLanguage,
          speaker: 'shubh_enhi_ads',
          pace: 1.0,
        }),
      }),
    )

    if (data?.audio_base64) {
      setSpeechAudio(`data:audio/wav;base64,${data.audio_base64}`)
    }
  }

  async function transcribe() {
    if (!audioFile) {
      setError('Choose an audio file first.')
      return
    }

    const form = new FormData()
    form.append('file', audioFile)
    form.append('language_code', 'unknown')
    form.append('mode', 'transcribe')

    await execute(() =>
      apiRequest('/speech-to-text', { method: 'POST', body: form }),
    )
  }

  async function parseDocument() {
    if (!documentFile) {
      setError('Choose a PDF or image first.')
      return
    }

    const form = new FormData()
    form.append('file', documentFile)
    form.append('language', documentLanguage)

    const data = await execute(() =>
      apiRequest('/documents/parse', { method: 'POST', body: form }),
    )

    if (data?.job_id) setJobId(data.job_id)
  }

  async function checkDocument() {
    if (!jobId.trim()) {
      setError('No document job ID available.')
      return
    }

    await execute(() =>
      apiRequest(`/documents/${encodeURIComponent(jobId)}`),
    )
  }

  async function evaluateOpportunity() {
    await execute(() =>
      apiRequest('/opportunities/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: opportunityTitle,
          description: opportunityDescription,
          required_skills: splitItems(requiredSkills),
          student_skills: splitItems(studentSkills),
          target_roles: splitItems(targetRoles),
        }),
      }),
    )
  }

  async function semanticMatch() {
    await execute(() =>
      apiRequest('/matching/semantic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: matchQuery,
          candidates: splitItems(candidates),
          top_k: 5,
        }),
      }),
    )
  }

  return (
    <section className="sarvam-workbench" id="sarvam-workbench">
      <style>{`
        .sarvam-workbench {
          margin: 70px auto;
          width: min(1160px, 92%);
          color: #f4f1ff;
        }
        .sarvam-workbench * { box-sizing: border-box; }
        .sarvam-heading { margin-bottom: 24px; }
        .sarvam-heading span {
          color: #b99aff; font-size: 12px; letter-spacing: 2px;
          text-transform: uppercase; font-weight: 800;
        }
        .sarvam-heading h2 { font-size: clamp(28px,4vw,42px); margin: 10px 0; }
        .sarvam-heading p { color: #aaa5bd; line-height: 1.7; max-width: 650px; }
        .sarvam-panel {
          padding: 24px; border: 1px solid #39304f; border-radius: 22px;
          background: linear-gradient(145deg,#171326,#100e1c);
          box-shadow: 0 18px 55px #05030c55;
        }
        .sarvam-tabs {
          display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 24px;
        }
        .sarvam-tabs button {
          display: flex; align-items: center; gap: 8px;
          border: 1px solid #443957; background: #201a30; color: #c9c1dc;
          border-radius: 12px; padding: 11px 14px; cursor: pointer;
        }
        .sarvam-tabs button.active {
          color: white; border-color: #a982ff; background: #49316d;
        }
        .sarvam-form {
          display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 16px;
        }
        .sarvam-field { display: flex; flex-direction: column; gap: 8px; }
        .sarvam-field.full { grid-column: 1/-1; }
        .sarvam-field label { color: #d8d0e8; font-size: 13px; font-weight: 700; }
        .sarvam-field input,.sarvam-field textarea,.sarvam-field select {
          width: 100%; border: 1px solid #403650; border-radius: 11px;
          background: #0d0b16; color: #f4f1ff; padding: 13px;
          font: inherit; outline: none;
        }
        .sarvam-field textarea { min-height: 105px; resize: vertical; }
        .sarvam-field input:focus,.sarvam-field textarea:focus,.sarvam-field select:focus {
          border-color: #a982ff;
        }
        .sarvam-action {
          border: 0; border-radius: 11px; padding: 13px 18px;
          background: linear-gradient(100deg,#8959d8,#5b80e9);
          color: white; font-weight: 800; cursor: pointer; width: fit-content;
        }
        .sarvam-action:disabled { opacity: .55; cursor: wait; }
        .sarvam-error {
          margin-top: 18px; padding: 13px; border-radius: 10px;
          color: #ffb9c4; background: #49202d;
        }
        .sarvam-result {
          margin-top: 22px; padding: 18px; border: 1px solid #45375d;
          background: #0d0b16; border-radius: 14px; overflow-wrap: anywhere;
        }
        .sarvam-result h3 { margin-top: 0; color: #c7aaff; }
        .sarvam-result pre {
          white-space: pre-wrap; overflow-wrap: anywhere; color: #ded7ed;
          font: 13px/1.65 ui-monospace,monospace;
        }
        .sarvam-hint { color: #9992aa; font-size: 12px; line-height: 1.5; }
        @media(max-width:650px) {
          .sarvam-form { grid-template-columns: 1fr; }
          .sarvam-panel { padding: 15px; }
          .sarvam-tabs button { flex: 1 1 42%; justify-content: center; }
        }
      `}</style>

      <div className="sarvam-heading">
        <span><Sparkles size={14} /> Powered by Sarvam AI</span>
        <h2>Your AI toolkit. One orbit.</h2>
        <p>
          Translate, convert scripts, detect languages, assess career direction, work with voice, read documents and evaluate opportunities using Sarvam AI.
        </p>
      </div>

      <div className="sarvam-panel">
        <div className="sarvam-tabs">
          {tabs.map(([id, label, Icon]) => (
            <button
              type="button"
              key={id}
              className={active === id ? 'active' : ''}
              onClick={() => {
                setActive(id)
                onActiveTabChange?.(id)
                setError('')
                setResult(null)
                setSpeechAudio('')
              }}
            >
              <Icon size={16} /> {label}
            </button>
          ))}
        </div>

        {active === 'translate' && (
          <div className="sarvam-form">
            <div className="sarvam-field full">
              <label>Text to translate</label>
              <textarea value={text} onChange={(e) => setText(e.target.value)}
                maxLength={1000} placeholder="Enter your text here..." />
            </div>
            <div className="sarvam-field">
              <label>Target language</label>
              <select value={targetLanguage} onChange={(e) => setTargetLanguage(e.target.value)}>
                {languages.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            <div className="sarvam-field">
              <label>Translation style</label>
              <select value={translationMode} onChange={(e) => setTranslationMode(e.target.value)}>
                <option value="modern-colloquial">Modern colloquial</option>
                <option value="formal">Formal</option>
                <option value="classic-colloquial">Classic colloquial</option>
                <option value="code-mixed">Code mixed</option>
              </select>
            </div>
            <button className="sarvam-action" disabled={busy || !text.trim()} onClick={translate}>
              {busy ? 'Translating...' : 'Translate with Mayura'}
            </button>
          </div>
        )}


        {active === 'formal' && (
          <div className="sarvam-form">
            <div className="sarvam-field full">
              <label>Text for formal translation (up to 2,000 characters)</label>
              <textarea value={formalText} onChange={(e) => setFormalText(e.target.value)} maxLength={2000} placeholder="Enter a notice, learning instruction or formal message..." />
            </div>
            <div className="sarvam-field">
              <label>Source language</label>
              <select value={formalSource} onChange={(e) => setFormalSource(e.target.value)}>
                {formalLanguages.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            <div className="sarvam-field">
              <label>Target language</label>
              <select value={formalTarget} onChange={(e) => setFormalTarget(e.target.value)}>
                {formalLanguages.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            <button className="sarvam-action" disabled={busy || !formalText.trim()} onClick={formalTranslate}>
              Translate formally with Sarvam Translate
            </button>
            <p className="sarvam-hint">sarvam-translate:v1 is for formal translation. Mayura remains available for colloquial and code-mixed translation.</p>
          </div>
        )}

        {active === 'transliterate' && (
          <div className="sarvam-form">
            <div className="sarvam-field full">
              <label>Text to convert between scripts (up to 1,000 characters)</label>
              <textarea value={scriptText} onChange={(e) => setScriptText(e.target.value)} maxLength={1000} placeholder="Example: నమస్కారం or namaskaram" />
            </div>
            <div className="sarvam-field">
              <label>Input language</label>
              <select value={scriptSource} onChange={(e) => setScriptSource(e.target.value)}>
                {languages.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            <div className="sarvam-field">
              <label>Output script / language</label>
              <select value={scriptTarget} onChange={(e) => setScriptTarget(e.target.value)}>
                {languages.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            <div className="sarvam-field">
              <label>Numeral style</label>
              <select value={numeralsFormat} onChange={(e) => setNumeralsFormat(e.target.value)}>
                <option value="international">International (0–9)</option>
                <option value="native">Native numerals</option>
              </select>
            </div>
            <label className="sarvam-field">
              <span>Natural spoken form</span>
              <input type="checkbox" checked={spokenForm} onChange={(e) => setSpokenForm(e.target.checked)} />
            </label>
            <button className="sarvam-action" disabled={busy || !scriptText.trim()} onClick={transliterate}>
              Convert script with Sarvam
            </button>
            <p className="sarvam-hint">Converts between supported Indic and Roman scripts, with optional spoken-form output.</p>
          </div>
        )}

        {active === 'detect' && (
          <div className="sarvam-form">
            <div className="sarvam-field full">
              <label>Text to identify (up to 1,000 characters)</label>
              <textarea value={detectText} onChange={(e) => setDetectText(e.target.value)} maxLength={1000} placeholder="Paste text in English, Telugu, Hindi, Tamil or another supported language..." />
            </div>
            <button className="sarvam-action" disabled={busy || !detectText.trim()} onClick={detectLanguage}>
              Detect language and script
            </button>
            <p className="sarvam-hint">Sarvam Text LID returns a language code and a script code.</p>
          </div>
        )}

        {active === 'prism' && (
          <div className="sarvam-form">
            <div className="sarvam-field">
              <label>Target career role</label>
              <input value={careerRole} onChange={(e) => setCareerRole(e.target.value)} maxLength={120} placeholder="e.g. AI/ML Engineer" />
            </div>
            <div className="sarvam-field">
              <label>Learning level</label>
              <select value={careerLevel} onChange={(e) => setCareerLevel(e.target.value)}>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div className="sarvam-field full">
              <label>Current skills (comma or new-line separated)</label>
              <textarea value={careerSkills} onChange={(e) => setCareerSkills(e.target.value)} maxLength={1800} placeholder="Python, Java, SQL..." />
            </div>
            <div className="sarvam-field">
              <label>Interests</label>
              <textarea value={careerInterests} onChange={(e) => setCareerInterests(e.target.value)} maxLength={1000} placeholder="Machine learning, language technology..." />
            </div>
            <div className="sarvam-field">
              <label>Projects or practical evidence</label>
              <textarea value={careerProjects} onChange={(e) => setCareerProjects(e.target.value)} maxLength={1200} placeholder="Briefly describe projects or coursework..." />
            </div>
            <button className="sarvam-action" disabled={busy || careerRole.trim().length < 2} onClick={assessCareer}>
              Assess career direction with Sarvam Prism
            </button>
            <p className="sarvam-hint">Prism returns typed probabilities and a suggested learning focus. This is guidance, not a hiring or admissions decision.</p>
          </div>
        )}

        {active === 'voice' && (
          <div className="sarvam-form">
            <div className="sarvam-field full">
              <label>Text to convert into speech</label>
              <textarea value={voiceText} onChange={(e) => setVoiceText(e.target.value)}
                maxLength={2500} placeholder="Type something for Sarvam to speak..." />
            </div>
            <div className="sarvam-field">
              <label>Speech language</label>
              <select value={voiceLanguage} onChange={(e) => setVoiceLanguage(e.target.value)}>
                {languages.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            <div className="sarvam-field">
              <label>Audio file for transcription</label>
              <input type="file" accept="audio/*" onChange={(e) => setAudioFile(e.target.files?.[0] ?? null)} />
              <span className="sarvam-hint">Upload an audio recording for Saaras transcription.</span>
            </div>
            <button className="sarvam-action" disabled={busy || !voiceText.trim()} onClick={generateSpeech}>
              <Volume2 size={16} /> Generate speech
            </button>
            <button className="sarvam-action" disabled={busy || !audioFile} onClick={transcribe}>
              <Mic size={16} /> Transcribe audio
            </button>
            {speechAudio && (
              <div className="sarvam-field full">
                <label>Generated audio</label>
                <audio controls src={speechAudio}>Audio playback is not supported.</audio>
              </div>
            )}
          </div>
        )}

        {active === 'document' && (
          <div className="sarvam-form">
            <div className="sarvam-field full">
              <label>Upload a PDF or image</label>
              <input type="file" accept=".pdf,image/png,image/jpeg,image/tiff"
                onChange={(e) => setDocumentFile(e.target.files?.[0] ?? null)} />
              <span className="sarvam-hint">Maximum 10 MB. Sarvam Vision processes the document asynchronously.</span>
            </div>
            <div className="sarvam-field">
              <label>Document language</label>
              <select value={documentLanguage} onChange={(e) => setDocumentLanguage(e.target.value)}>
                {languages.map(([name, code]) => <option key={code} value={code}>{name}</option>)}
              </select>
            </div>
            <div className="sarvam-field">
              <label>Document job ID</label>
              <input value={jobId} onChange={(e) => setJobId(e.target.value)} placeholder="Generated after upload" />
            </div>
            <button className="sarvam-action" disabled={busy || !documentFile} onClick={parseDocument}>
              <FileText size={16} /> Submit document
            </button>
            <button className="sarvam-action" disabled={busy || !jobId.trim()} onClick={checkDocument}>
              <RefreshCw size={16} /> Check parse status
            </button>
          </div>
        )}

        {active === 'opportunity' && (
          <div className="sarvam-form">
            <div className="sarvam-field">
              <label>Opportunity title</label>
              <input value={opportunityTitle} onChange={(e) => setOpportunityTitle(e.target.value)}
                maxLength={180} placeholder="AI internship / hackathon..." />
            </div>
            <div className="sarvam-field">
              <label>Target roles (comma separated)</label>
              <input value={targetRoles} onChange={(e) => setTargetRoles(e.target.value)}
                placeholder="AI Engineer, Data Scientist" />
            </div>
            <div className="sarvam-field full">
              <label>Opportunity description</label>
              <textarea value={opportunityDescription} onChange={(e) => setOpportunityDescription(e.target.value)}
                maxLength={3000} placeholder="Paste the opportunity description..." />
            </div>
            <div className="sarvam-field">
              <label>Required skills</label>
              <textarea value={requiredSkills} onChange={(e) => setRequiredSkills(e.target.value)}
                placeholder="Python, ML, teamwork..." />
            </div>
            <div className="sarvam-field">
              <label>Your skills</label>
              <textarea value={studentSkills} onChange={(e) => setStudentSkills(e.target.value)}
                placeholder="Python, Java, SQL..." />
            </div>
            <button className="sarvam-action" disabled={busy || !opportunityTitle.trim() || opportunityDescription.trim().length < 5}
              onClick={evaluateOpportunity}>
              <BriefcaseBusiness size={16} /> Evaluate opportunity with Clef
            </button>
          </div>
        )}

        {active === 'matching' && (
          <div className="sarvam-form">
            <div className="sarvam-field full">
              <label>What are you looking for?</label>
              <input value={matchQuery} onChange={(e) => setMatchQuery(e.target.value)}
                maxLength={1000} placeholder="Example: beginner-friendly machine learning internship" />
            </div>
            <div className="sarvam-field full">
              <label>Candidate opportunities or descriptions (one per line)</label>
              <textarea value={candidates} onChange={(e) => setCandidates(e.target.value)}
                placeholder={'Python ML internship for students\nBeginner AI hackathon\nData science project competition'} />
            </div>
            <button className="sarvam-action" disabled={busy || matchQuery.trim().length < 2 || !splitItems(candidates).length}
              onClick={semanticMatch}>
              <Search size={16} /> Find best matches
            </button>
          </div>
        )}

        {busy && <p className="sarvam-hint">Connecting to Sarvam AI...</p>}
        {error && <div className="sarvam-error" role="alert">{error}</div>}

        {result && (
          <div className="sarvam-result" aria-live="polite">
            <h3>Result</h3>
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}
      </div>
    </section>
  )
}