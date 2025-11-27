# CoverLetter Genie

CoverLetter Genie is a single-page Next.js application that turns your resume and a job posting into a tailored cover letter using OpenAI. Paste your text, choose a tone and length, and copy the generated letter directly into your workflow.

## Features
- Guided form with resume and job description inputs, tone/length selectors, and inline validation.
- Loading and error feedback so users always know what is happening.
- Result panel with copy-to-clipboard convenience.
- `/api/generate` route that sanitizes input, builds a structured prompt, and calls OpenAI (Responses API, `gpt-4.1-mini`).
- Prompt documentation, architecture notes, and QA report under `docs/`.
- Vitest + Testing Library smoke tests verifying validation and submission behavior.

## Tech Stack
- [Next.js 16](https://nextjs.org/) (App Router) + React 19 and TypeScript
- Tailwind CSS via Next 15+ built-in class utilities
- [OpenAI Node SDK](https://www.npmjs.com/package/openai)
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/)

## Getting Started
1. **Install dependencies**
   ```bash
   npm install
   ```
2. **Configure environment variables**
   - Create `.env.local` in the project root (if it does not exist) and add your OpenAI key:
     ```env
     OPENAI_API_KEY=sk-your-key
     ```
3. **Run the development server**
   ```bash
   npm run dev
   ```
   Visit [http://localhost:3000](http://localhost:3000) to access the UI.

## Running Tests
```bash
npm run test
```
This executes Vitest in run mode with jsdom. Tests live under `__tests__/`.

## Building & Production
```bash
npm run build
npm run start
```
`build` compiles the Next.js app for production, and `start` launches the production server locally.

## Deployment (Vercel)
1. Push the repository to GitHub.
2. Create a new project on [Vercel](https://vercel.com/), importing the repo.
3. Set `OPENAI_API_KEY` in the Vercel project environment variables (Production + Preview).
4. Deploy; Vercel will run `npm install`, `npm run build`, and host the app at the generated URL.

## Documentation
Key documents live under `docs/`:
- `spec.md` – UI/API specification
- `architecture.md` – overall technical architecture
- `prompt-design.md` – exact prompt template and tone/length rules
- `test-report.md` – manual + automated QA results

## Future Enhancements
1. Upload PDF/Doc resumes and parse the text automatically.
2. Store generation history per session and allow quick revisions.
3. Support multiple languages and localized tone presets.
4. Add rate limiting, authentication, or credit-based billing for production use.
