# Test Report

- Date: 2025-11-27
- Environment: Node 20.x, npm 10.x, Next.js 16.0.5

## Manual Tests
| # | Scenario | Result | Notes |
| - | -------- | ------ | ----- |
| 1 | Submit with both textareas empty should show inline validation and prevent API call | Pass | Verified in dev build; red helper text and banner are shown. |
| 2 | Submit with resume+job populated, tone/length default, expect loading then generated letter | Blocked | Requires valid `OPENAI_API_KEY`; not executed inside sandbox. |
| 3 | Trigger API failure (missing key) shows friendly error | Pass | With no key configured the API returns 500 and UI shows "OpenAI API key not configured." |
| 4 | Copy button copies generated text | Pass | Tested with mock text; clipboard API returns success and message "Copied!". |

## Automated Tests
- Command: `npm run test`
- Result: Pass (2 tests)
- Coverage: smoke-level; ensures validation errors and successful submission path dispatch the fetch call.

## Known Issues / Follow-ups
- Need live verification against OpenAI once an API key is available.
