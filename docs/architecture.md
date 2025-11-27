# Architecture Plan

## Tech Stack
- Next.js 14 App Router with TypeScript and React Server/Client Components.
- Styling: built-in CSS modules via `app/globals.css`; optional utility classes defined there instead of Tailwind for MVP.
- Fetching: native Fetch API from client to `/api/generate`.
- OpenAI: official `openai` npm package on the server; environment variable `OPENAI_API_KEY` loaded at runtime.
- Testing: Jest + React Testing Library (Next.js default) for simple render tests.

## Directory Structure
```
app/
  layout.tsx              // Shell layout with fonts + metadata
  page.tsx                // Main client component with form and results
  globals.css             // Global styles (form layout, buttons, alerts)
  api/
    generate/
      route.ts            // POST handler invoking OpenAI
public/
  ...
docs/
  spec.md
  architecture.md
  prompt-design.md
  test-report.md
```
Additional helper types or constants can live under `lib/` if needed later.

## Component Structure
- `app/page.tsx` exports a client component `HomePage`.
  - Local state via `useState` for `resumeText`, `jobText`, `tone`, `length`, `coverLetter`, `isLoading`, `error`, `validationErrors`, and `copyState`.
  - Helper functions: `validateInputs()`, `handleSubmit()`, `handleCopy()`.
  - Subsections rendered as semantic `<section>` elements: form block, action block, result block.
  - Smaller presentational components (e.g., `Fieldset`, `ResultCard`) can be declared inside file to avoid extra directories while keeping clarity.
- Loading spinner implemented via CSS animation or inline `aria-busy` indicator.

## Validation Strategy
- **Frontend**: trim strings before validation; ensure resume and job text not empty; verify selects hold allowed enum values; show inline helpers and block submission when invalid.
- **Backend**: re-validate request body, enforce method POST, check `resumeText` and `jobText`, coerce tone/length to safe defaults if invalid, clamp text size (e.g., 6000 characters, remove extra whitespace) before prompt assembly.

## Error Handling
- Client fetch wrapper handles:
  - Non-OK responses: parse JSON `{ error }`, surface message above result area.
  - Network exceptions: show generic message defined in spec.
  - Loading state toggled in `try/finally` to avoid stuck UI.
- API route handles:
  - Missing API key → respond 500 with descriptive error.
  - Bad method → 405.
  - Missing fields → 400 with friendly string.
  - OpenAI errors/timeouts → catch, log to server console, respond 502 with safe message.
- Response body always JSON with either `coverLetter` or `error` string to simplify frontend logic.

## Data Flow
1. User fills form and clicks Generate.
2. Client validates locally; upon success, sends POST `/api/generate` with JSON payload.
3. API route builds system + user prompt using template from `docs/prompt-design.md`, calls OpenAI, and returns generated text.
4. Client updates cover letter display, resets errors, and enables Copy button.

## State & UX Notes
- Keep previous cover letter visible during new request until replaced.
- Copy button disabled until `coverLetter` non-empty; show success text for short duration.
- Use `aria-live` regions for error/result text for accessibility.
