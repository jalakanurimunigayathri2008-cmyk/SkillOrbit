# SkillOrbit security requirements

## Current MVP controls

- Secrets and local database credentials are not committed.
- `.env` files are excluded by `.gitignore`.
- `.env.example` contains placeholders and development defaults only.
- CORS is restricted to configured origins.
- The backend never exposes framework-level database credentials in API responses.
- `SARVAM_API_KEY` is read by the backend and is never sent to the browser.
- Skill-gap inputs and generated results are not persisted.
- Missing Sarvam configuration and upstream failures return explicit errors, not demo data.
- The analyzer validates request and provider response shapes before returning data.

The MVP has no authentication or rate limiting. Do not expose the API publicly as a
production service until those controls and abuse protection are implemented.

## Implementation requirements for later stages

- Hash passwords with a vetted password-hashing library; never store plaintext passwords.
- Authenticate every private API request from a verified session or token.
- Derive user identity from server-side authentication, never from client user IDs.
- Apply ownership checks to all profile, assessment, saved-item, chat, recommendation,
  and notification records.
- Use secure, HTTP-only, appropriately scoped cookies or equivalently secure token
  handling. Do not place secrets or tokens in public browser storage.
- Apply authentication rate limits and safe password-reset procedures.
- Restrict CORS and validate all request bodies.
- Prevent SQL injection through parameterized ORM or SQL queries.
- Return safe generic errors and avoid logging secrets or sensitive user records.
- Send the minimum permitted profile context to Sarvam and never send credentials,
  passwords, tokens, or private contact data.
- The analyzer currently sends only the user's target role, current skills, and learning
  level to Sarvam.
- Keep chatbot histories isolated by authenticated user.
- Restrict navigation actions to a backend-controlled route registry.
- Provide block/report controls and explicit profile visibility settings for PeerVerse.
- Support account deletion and deletion of associated personal data.

## Database and operations

Use unique foreign keys, indexes, and backup encryption. Protect production environment
variables and database credentials. Rotate credentials and API keys if exposure is
suspected.
