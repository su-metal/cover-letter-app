"use client";

import { FormEvent, useEffect, useState } from "react";

const toneOptions = [
  { value: "formal", label: "Formal" },
  { value: "neutral", label: "Neutral" },
  { value: "friendly", label: "Friendly" },
];

const lengthOptions = [
  { value: "short", label: "Short (1 paragraph)" },
  { value: "standard", label: "Standard (2-3 paragraphs)" },
  { value: "long", label: "Long (4+ paragraphs)" },
];

const MAX_TEXT_LENGTH = 6000;

type ValidationState = {
  resumeText?: string;
  jobText?: string;
};

export default function HomePage() {
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const [tone, setTone] = useState<string>(toneOptions[0]?.value ?? "formal");
  const [length, setLength] = useState<string>(
    lengthOptions[1]?.value ?? "standard",
  );
  const [coverLetter, setCoverLetter] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [validationErrors, setValidationErrors] = useState<ValidationState>({});
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );

  useEffect(() => {
    if (copyStatus !== "copied") {
      return;
    }
    const timer = setTimeout(() => setCopyStatus("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const clampText = (value: string) =>
    value.slice(0, Math.min(value.length, MAX_TEXT_LENGTH));

  const validateInputs = (
    resume: string,
    job: string,
  ): ValidationState & { hasErrors: boolean } => {
    const errors: ValidationState = {};
    if (!resume) {
      errors.resumeText = "Resume is required.";
    }
    if (!job) {
      errors.jobText = "Job description is required.";
    }
    return { ...errors, hasErrors: Object.keys(errors).length > 0 };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCopyStatus("idle");

    const trimmedResume = resumeText.trim();
    const trimmedJob = jobText.trim();
    const { hasErrors, ...fieldErrors } = validateInputs(
      trimmedResume,
      trimmedJob,
    );

    if (hasErrors) {
      setValidationErrors(fieldErrors);
      setError("Please fill in the required fields.");
      return;
    }

    setValidationErrors({});
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeText: trimmedResume,
          jobText: trimmedJob,
          tone,
          length,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        setError(payload.error ?? "Failed to generate cover letter.");
        return;
      }

      const payload = (await response.json()) as { coverLetter?: string };
      setCoverLetter(payload.coverLetter ?? "");
    } catch (fetchError) {
      console.error(fetchError);
      setError("Network error. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!coverLetter) {
      return;
    }
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      setCopyStatus("error");
      return;
    }
    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopyStatus("copied");
    } catch (copyError) {
      console.error(copyError);
      setCopyStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 text-slate-900">
      <main className="mx-auto max-w-4xl rounded-3xl bg-white px-6 py-10 shadow-lg sm:px-10">
        <header className="mb-10 space-y-3 text-center sm:text-left">
          <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
            CoverLetter Genie
          </p>
          <h1 className="text-3xl font-bold text-slate-900">
            Generate tailored cover letters in seconds
          </h1>
          <p className="text-base text-slate-600">
            Paste your resume and the job description, pick a tone and length,
            and let the AI draft a polished response.
          </p>
        </header>

        <section aria-labelledby="form-title" className="space-y-6">
          <h2 id="form-title" className="text-xl font-semibold text-slate-900">
            Input details
          </h2>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="resume"
                  className="text-sm font-medium text-slate-800"
                >
                  Resume <span className="text-rose-600">*</span>
                </label>
                <span className="text-xs text-slate-500">
                  {resumeText.length}/{MAX_TEXT_LENGTH}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Aim for 200-2000 words. Plain text only.
              </p>
              <textarea
                id="resume"
                name="resume"
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
                  validationErrors.resumeText
                    ? "border-rose-500"
                    : "border-slate-200"
                }`}
                rows={8}
                value={resumeText}
                onChange={(event) =>
                  setResumeText(clampText(event.target.value))
                }
                placeholder="Paste your resume summary here..."
              />
              {validationErrors.resumeText ? (
                <p className="mt-1 text-sm text-rose-600">
                  {validationErrors.resumeText}
                </p>
              ) : null}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label
                  htmlFor="job"
                  className="text-sm font-medium text-slate-800"
                >
                  Job description <span className="text-rose-600">*</span>
                </label>
                <span className="text-xs text-slate-500">
                  {jobText.length}/{MAX_TEXT_LENGTH}
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Paste relevant sections that highlight requirements.
              </p>
              <textarea
                id="job"
                name="job"
                className={`mt-2 w-full rounded-xl border px-4 py-3 text-sm shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200 ${
                  validationErrors.jobText
                    ? "border-rose-500"
                    : "border-slate-200"
                }`}
                rows={8}
                value={jobText}
                onChange={(event) => setJobText(clampText(event.target.value))}
                placeholder="Paste the job posting here..."
              />
              {validationErrors.jobText ? (
                <p className="mt-1 text-sm text-rose-600">
                  {validationErrors.jobText}
                </p>
              ) : null}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="tone"
                  className="text-sm font-medium text-slate-800"
                >
                  Tone
                </label>
                <select
                  id="tone"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                  value={tone}
                  onChange={(event) => setTone(event.target.value)}
                >
                  {toneOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="length"
                  className="text-sm font-medium text-slate-800"
                >
                  Length
                </label>
                <select
                  id="length"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm shadow-sm focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-200"
                  value={length}
                  onChange={(event) => setLength(event.target.value)}
                >
                  {lengthOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="submit"
                className="flex w-full items-center justify-center rounded-2xl bg-sky-600 px-4 py-3 text-base font-semibold text-white shadow-lg shadow-sky-200 transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                disabled={isLoading}
              >
                {isLoading ? "Generating..." : "Generate"}
              </button>
              <p
                className="text-center text-xs text-slate-500"
                aria-live="polite"
              >
                {isLoading ? "This may take up to 20 seconds." : ""}
              </p>
            </div>
          </form>

          {error ? (
            <div
              className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
              role="alert"
              aria-live="assertive"
            >
              {error}
            </div>
          ) : null}
        </section>

        <section
          aria-labelledby="result-title"
          className="mt-10 space-y-4 rounded-3xl border border-slate-100 bg-slate-50 px-6 py-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="result-title" className="text-lg font-semibold text-slate-900">
              Generated cover letter
            </h2>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!coverLetter}
                className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-400 disabled:cursor-not-allowed disabled:border-slate-200 disabled:text-slate-400"
              >
                Copy
              </button>
              <span className="text-xs text-slate-500" aria-live="polite">
                {copyStatus === "copied"
                  ? "Copied!"
                  : copyStatus === "error"
                    ? "Copy unavailable"
                    : ""}
              </span>
            </div>
          </div>
          <div
            className="rounded-2xl border border-slate-200 bg-white p-4 text-sm leading-relaxed text-slate-800"
            aria-live="polite"
          >
            {coverLetter
              ? coverLetter
                  .split("\n")
                  .map((paragraph, index) => (
                    <p key={`${paragraph}-${index}`} className="mb-4 last:mb-0">
                      {paragraph}
                    </p>
                  ))
              : "Your generated cover letter will appear here after you submit the form."}
          </div>
        </section>
      </main>
    </div>
  );
}
