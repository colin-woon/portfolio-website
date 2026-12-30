import { useState } from 'react'

const PROFILE_YAML_URL =
  'https://raw.githubusercontent.com/colin-woon/colin-woon/main/profile.yaml'
const PORTFOLIO_BLOG_URL = 'https://colin-woon.github.io/portfolio-website/#/blog'

const RECRUITER_PROMPT = `Read Colin Woon's structured career profile at:
${PROFILE_YAML_URL}
(and optional technical write-ups at ${PORTFOLIO_BLOG_URL})

I am hiring for the role below. Evaluate Colin's fit as a skeptical hiring manager using only concrete evidence from his profile:

1. Strongest direct matches — cite specific roles, systems, and measurable outcomes.
2. Transferable evidence — where adjacent work (e.g., enterprise ERP migrations, 42KL systems projects, hackathons) bridges requirements he hasn't used by exact tool name.
3. Honest gaps & 3 interview questions — what is genuinely missing or unproven, and 3 targeted questions to probe those areas in a screen.

Job Description:
[Paste JD here]`

export default function RecruiterFitPrompt() {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(RECRUITER_PROMPT)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  const encodedPrompt = encodeURIComponent(RECRUITER_PROMPT)
  const chatGptUrl = `https://chatgpt.com/?q=${encodedPrompt}`
  const claudeUrl = `https://claude.ai/new?q=${encodedPrompt}`

  return (
    <section aria-labelledby="recruiter-ai-check-heading">
      <h2 id="recruiter-ai-check-heading" className="section-title text-balance">
        For Recruiters: AI Role-Fit Check
      </h2>

      <div className="rounded-xl p-5 sm:p-6 border border-base-content/15 bg-base-200/40 flex flex-col gap-4">
        <p className="m-0 text-xs sm:text-sm leading-relaxed text-pretty text-base-content/90">
          Hiring for a role? Use this prompt in your AI assistant and paste your job description at
          the bottom. It reads my live{' '}
          <a
            href={PROFILE_YAML_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:opacity-80 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            profile.yaml
          </a>{' '}
          to summarize direct matches, transferable proof, honest gaps, and 3 interview questions.
        </p>

        <pre
          className="m-0 p-4 rounded-lg text-xs leading-relaxed whitespace-pre-wrap break-words overflow-x-auto text-base-content/90 bg-base-300/60 border border-base-content/10"
        >
          {RECRUITER_PROMPT}
        </pre>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-base-content text-base-100 hover:opacity-90 transition-opacity duration-150 cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {copied ? 'Copied prompt ✓' : 'Copy prompt'}
          </button>

          <a
            href={chatGptUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-base-content hover:opacity-85 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            style={{
              background: 'var(--p-pill-bg)',
              border: '1px solid var(--p-pill-border)',
            }}
          >
            Open in ChatGPT ↗
          </a>

          <a
            href={claudeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-base-content hover:opacity-85 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            style={{
              background: 'var(--p-pill-bg)',
              border: '1px solid var(--p-pill-border)',
            }}
          >
            Open in Claude ↗
          </a>
        </div>
      </div>
    </section>
  )
}
