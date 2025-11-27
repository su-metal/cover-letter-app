# MVP Specification

## Screen Structure
- Single page at `/` with stacked sections: hero copy, form, submission controls, result card, and status messages.
- Form order: resume textarea, job description textarea, tone select, length select, submit button.
- Resume and job description fields show helper text plus character guidance.
- Error summary banner sits below the button; per-field errors appear under each control.
- Result panel shows heading "Generated cover letter", formatted text area, and Copy button.

## Input Fields
| Field | Type | Required | Validation | Notes |
| --- | --- | --- | --- | --- |
| `resumeText` | string (textarea) | Yes | Must contain trimmed text; show hint "Paste your resume summary". Suggest 50-6000 characters; beyond that warn but submit trimmed. | Multiline input with min-height ~200px. |
| `jobText` | string (textarea) | Yes | Same as resumeText. | Multiline input same height. |
| `tone` | enum string (`formal`, `neutral`, `friendly`) | Yes (default `formal`) | Validate value is one of enum before sending to API. | Rendered as select element with readable labels. |
| `length` | enum string (`short`, `standard`, `long`) | Yes (default `standard`) | Validate value is one of enum. | Select element describing expected paragraph count. |

Character guidance text: "Aim for 200-2000 words. Plain text only." All strings trimmed on submit.

## API `/api/generate`
- Method: POST
- Headers: `Content-Type: application/json`
- Request body schema:
```json
{
  "resumeText": "string >= 1",
  "jobText": "string >= 1",
  "tone": "formal" | "neutral" | "friendly",
  "length": "short" | "standard" | "long"
}
```
- Response schema (200):
```json
{
  "coverLetter": "string"
}
```
- Error responses:
  - 400: `{ "error": "Resume and job description are required." }`
  - 401/500: `{ "error": "OpenAI API key not configured." }`
  - 500/502: `{ "error": "Failed to generate cover letter. Please try again." }`
- Server trims text, clamps length, and injects tone/length instructions before calling OpenAI.

## Error Cases & Presentation
- Client validation: missing resume or job text → show inline red helper text plus summary banner near button.
- API validation (400): display returned message in error banner and keep previous result.
- Network failure or fetch error: show "Network error. Please retry." plus log to console.
- Server/OpenAI errors: show message from API, prefixed with "Error:" if not user friendly.
- Errors cleared when inputs change or a new successful submission happens.

## Loading UI
- Generate button disabled while request pending; label becomes "Generating..." and optional spinner icon.
- Helper caption "This may take up to 20 seconds." appears below button when loading.
- Result panel shows placeholder text "Awaiting result" until first success; existing content remains visible during later requests.
- Prevent duplicate submissions by ignoring clicks when `isLoading` is true.

## Additional Notes
- Copy button uses `navigator.clipboard.writeText` and shows inline "Copied!" confirmation for 2 seconds.
- All UI text in English; color palette accessible (contrast >= 4.5 where possible).
