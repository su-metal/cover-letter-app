# Prompt Design

## Goals
- Deliver business-ready cover letters that align resume strengths with job requirements.
- Reflect selectable tone and length controls consistently.
- Produce only the body of the letter (greeting + paragraphs + closing) with no extra commentary.

## Message Structure
1. **System message**: `You are CoverLetter Genie, an experienced career coach and copywriter.`
   - Establishes expertise and instructs assistant to focus on persuasive, professional writing.
2. **User message**: single template containing tone/length constraints and the user-provided texts tagged for clarity.

## Tone & Length Mapping
- Tone options map to sentences appended near the top of the prompt:
  - `formal`: "Adopt a polished, confident, and respectful voice."
  - `neutral`: "Use clear, professional language with a balanced tone."
  - `friendly`: "Sound warm, personable, and energetic while remaining professional."
- Length options map similarly:
  - `short`: "Limit the cover letter to a concise single paragraph of 4-6 sentences."
  - `standard`: "Write 2 to 3 paragraphs covering introduction, relevant experience, and closing call to action."
  - `long`: "Provide 4+ paragraphs covering intro, experience highlights, culture fit, and closing."

## Template
```
You are a professional career coach and copywriter.
{toneInstruction}
{lengthInstruction}
Use business English that aligns the applicant strengths with the role requirements.
Incorporate the most relevant skills and achievements from the resume that match the job description.
Output only the cover letter body. Do not include salutations beyond Dear Hiring Manager and a polite closing signature.

[RESUME]
{resumeText}
[/RESUME]

[JOB DESCRIPTION]
{jobText}
[/JOB DESCRIPTION]
```
- `{toneInstruction}` and `{lengthInstruction}` are looked up from the tables above using sanitized enum keys.
- `resumeText` and `jobText` are trimmed and clamped to 6000 chars on both client and server to avoid overruns.

## Implementation Notes for Backend
- Always send the companion system prompt listed above.
- Use `temperature = 0.7` for a balance of creativity and determinism.
- If OpenAI returns empty output, treat as error and retry client-side.
- Keep the greeting to "Dear Hiring Manager" and allow the model to craft a closing signature such as "Sincerely, {Name}" using available resume info.

## Expected Output Characteristics
- 1-4 paragraphs depending on length selection.
- Each paragraph 2-4 sentences with concrete achievements referencing resume details.
- No bullet lists, no markdown formatting, plain text only.
- Mention the company name or role title if found in the job description for personalization.
