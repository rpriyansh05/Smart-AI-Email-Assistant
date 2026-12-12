# Smart AI Email Assistant

Smart AI Email Assistant creates email reply drafts using a React/Vite frontend, a Spring Boot
backend, and the Gemini API. Generated replies are drafts; review and personalize them before use.

## Project layout

- `email-writer-react/` - responsive web frontend and Vercel configuration.
- `email-writer-sb/` - Spring Boot API, Maven wrapper, Dockerfile, and Render configuration.

## Local development

Use Java 21 and Node.js compatible with the Vite version in `email-writer-react/package.json`.

1. In `email-writer-sb/`, copy `.env.example` to `.env` and set `GEMINI_API_KEY` locally. Keep
   `.env` out of version control.
2. Start the backend from `email-writer-sb/` with `.\mvnw.cmd spring-boot:run`.
3. In `email-writer-react/`, install dependencies with `npm ci` and start Vite with
   `npm run dev`.
4. The frontend defaults to `http://localhost:8080`. Set `VITE_API_BASE_URL` if the backend uses
   another URL.

The backend reads `GEMINI_API_KEY` and `GEMINI_MODEL` from its environment. The model defaults to
`gemini-3.8-flash`. Never put the Gemini key in a `VITE_` variable or frontend source.

## Verification

- Frontend: `npm run lint` and `npm run build` from `email-writer-react/`.
- Backend: `.\mvnw.cmd test` from `email-writer-sb/`.
- Health endpoint: `GET /health`.
- Email generation: `POST /api/email/generate` or the streaming endpoint
  `POST /api/email/generate/stream`.

## Deployment configuration

- Deploy `email-writer-sb/` as the Render backend. Configure `GEMINI_API_KEY` as a secret
  environment variable and set `APP_CORS_ALLOWED_ORIGINS` to the deployed frontend origin.
- Deploy `email-writer-react/` to Vercel. Set `VITE_API_BASE_URL` to the Render service URL without
  a trailing slash. The Vercel rewrite serves the SPA routes.
- Keep credentials in the backend/deployment environment only. Do not commit `.env` files,
  generated build output, logs, or ZIP archives.

For privacy guidance, see the Privacy page in the frontend.
