import OpenAI from "openai";
import { NextResponse } from "next/server";

const MAX_TEXT_LENGTH = 6000;
const TONE_INSTRUCTIONS: Record<string, string> = {
  formal: "Adopt a polished, confident, and respectful voice.",
  neutral: "Use clear, professional language with a balanced tone.",
  friendly: "Sound warm, personable, and energetic while remaining professional.",
};

const LENGTH_INSTRUCTIONS: Record<string, string> = {
  short: "Limit the cover letter to a concise single paragraph of 4-6 sentences.",
  standard:
    "Write 2 to 3 paragraphs covering introduction, relevant experience, and closing call to action.",
  long: "Provide 4+ paragraphs covering intro, experience highlights, culture fit, and closing.",
};

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const sanitizeText = (value: unknown) =>
  typeof value === "string"
    ? value.trim().slice(0, MAX_TEXT_LENGTH)
    : "";

const coerceEnum = (
  value: unknown,
  allowed: Record<string, string>,
  fallback: keyof typeof allowed,
) => {
  if (typeof value === "string" && value in allowed) {
    return value;
  }
  return fallback;
};

const buildPrompt = (options: {
  resumeText: string;
  jobText: string;
  toneKey: string;
  lengthKey: string;
}) => {
  const toneInstruction = TONE_INSTRUCTIONS[options.toneKey];
  const lengthInstruction = LENGTH_INSTRUCTIONS[options.lengthKey];

  return [
    "You are a professional career coach and copywriter.",
    toneInstruction,
    lengthInstruction,
    "Use business English that aligns the applicant strengths with the role requirements.",
    "Incorporate the most relevant skills and achievements from the resume that match the job description.",
    "Output only the cover letter body. Do not include salutations beyond Dear Hiring Manager and a polite closing signature.",
    "",
    "[RESUME]",
    options.resumeText,
    "[/RESUME]",
    "",
    "[JOB DESCRIPTION]",
    options.jobText,
    "[/JOB DESCRIPTION]",
  ].join("\n");
};

const getPayload = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" ? (value as Record<string, unknown>) : {};

export async function POST(request: Request) {
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "OpenAI API key not configured." },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON payload." },
      { status: 400 },
    );
  }

  const payload = getPayload(body);
  const resumeText = sanitizeText(payload.resumeText);
  const jobText = sanitizeText(payload.jobText);
  const tone = coerceEnum(payload.tone, TONE_INSTRUCTIONS, "formal");
  const length = coerceEnum(payload.length, LENGTH_INSTRUCTIONS, "standard");

  if (!resumeText || !jobText) {
    return NextResponse.json(
      { error: "Resume and job description are required." },
      { status: 400 },
    );
  }

  const prompt = buildPrompt({
    resumeText,
    jobText,
    toneKey: tone,
    lengthKey: length,
  });

  try {
    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "You are CoverLetter Genie, an experienced career coach and copywriter.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      temperature: 0.7,
    });

    const coverLetter = response.output_text?.trim();

    if (!coverLetter) {
      throw new Error("OpenAI returned an empty response.");
    }

    return NextResponse.json({ coverLetter });
  } catch (error) {
    console.error("OpenAI error", error);
    return NextResponse.json(
      { error: "Failed to generate cover letter. Please try again." },
      { status: 502 },
    );
  }
}

export const runtime = "nodejs";
