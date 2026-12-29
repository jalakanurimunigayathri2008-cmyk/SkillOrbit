# SkillOrbit backend

FastAPI backend for SkillOrbit. The existing Sarvam 105B Skill Gap Analyzer remains available at `POST /api/v1/skill-gap/analyze`.

## Sarvam integrations

All provider calls are made from the backend. Keep `SARVAM_API_KEY` in this folder's `.env`; never expose it in frontend code or commit it.

| Capability | Endpoint | Intended SkillOrbit use |
| --- | --- | --- |
| Saaras v4 speech-to-text | `POST /api/v1/sarvam/speech-to-text` | Voice input for Career DNA |
| Bulbul v4 Flash text-to-speech | `POST /api/v1/sarvam/text-to-speech` | Spoken roadmap and feedback |
| Mayura v1 translation | `POST /api/v1/sarvam/translate` | Telugu/English and code-mixed explanations |
| Sarvam Vision Document AI Parse | `POST /api/v1/sarvam/documents/parse` and `GET /api/v1/sarvam/documents/{job_id}` | Parse a resume/document into Markdown |
| Clef Decisions API | `POST /api/v1/sarvam/opportunities/evaluate` | Classify an opportunity and estimate skill fit |
| EmbeddingGemma 2 | `POST /api/v1/sarvam/matching/semantic` | Semantic matching for courses and opportunities |

The Decisions API currently supports both `sarvam-prism` and `clef`; this implementation uses `clef` for the opportunity evaluator. EmbeddingGemma 2 returns 768-dimensional normalized vectors; the backend ranks candidate text using cosine similarity. Similarity is a ranking signal, not a guarantee that an opportunity is suitable.

## Setup (Windows PowerShell)

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
```

Create `backend/.env` and set:

```env
SARVAM_API_KEY=your_key_here
SARVAM_MODEL=sarvam-105b
```

Then run:

```powershell
uvicorn app.main:app --reload
```

Open `http://localhost:8000/docs` to inspect the API routes.

## Upload limits and privacy

Audio and document uploads are limited to 10 MB and are processed in memory; this backend does not save uploaded files. Saaras REST transcription is intended for audio clips up to 30 seconds. Do not upload Aadhaar, PAN, bank statements, passwords, or other unnecessary sensitive information. Only submit a resume/document when the user has chosen to send it to Sarvam for processing.

## Tests

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

Provider integrations are tested with mocked responses; a successful local test does not prove that a live Sarvam API key has access or credits. Run a small real request from `/docs` after configuring the key.
