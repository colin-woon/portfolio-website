import { useMemo, useState } from 'react'
import rawProfileYaml from '../data/profile.generated.yaml?raw'
import type { ProfileData } from '../types/profile'

interface RecruiterFitPromptProps {
  profileData: ProfileData
}

const PROFILE_YAML_URL =
  'https://raw.githubusercontent.com/colin-woon/colin-woon/main/profile.yaml'
const GITHUB_PROFILE_URL = 'https://github.com/colin-woon'

function buildCompactFallbackPrompt(data: ProfileData): string {
  const { profile, experience, education, projects, honors_and_awards, skills } = data
  const fullName = `${profile.first_name} ${profile.last_name}`.trim()

  const expLines = experience
    .filter((e) => e.show_on_portfolio)
    .map((e) => {
      const summary = e.portfolio_summary || e.description.split('\n')[0]
      return `- ${e.company} | ${e.title} (${e.start_date}–${e.current ? 'Present' : e.end_date || ''}): ${summary}`
    })
    .join('\n')

  const eduLines = education
    .filter((e) => e.show_on_portfolio)
    .map(
      (e) =>
        `- ${e.school} — ${e.degree}${e.field_of_study ? ` (${e.field_of_study})` : ''}${e.grade ? `, ${e.grade}` : ''}`
    )
    .join('\n')

  const featuredProjects = projects
    .filter((p) => p.show_on_portfolio || p.featured_on_github)
    .slice(0, 5)
    .map((p) => {
      const firstSentence =
        p.description.trim().split(/(?<=\.)\s+(?=[A-Z])/)[0] || p.description.trim()
      const badge = p.award ? ` [${p.award}]` : p.role ? ` [${p.role}]` : ''
      const stack = (p.stack ?? []).slice(0, 5).join(', ')
      return `- ${p.name}${badge} (${stack}): ${firstSentence}`
    })
    .join('\n')

  const hackathonCount = honors_and_awards.filter((h) => h.show_on_portfolio).length
  const skillSummary = [
    ...(skills?.data ?? []).slice(0, 6),
    ...(skills?.engineering ?? []).slice(0, 8),
  ].join(', ')

  return `I am hiring for the role below. Read ${fullName}'s full career profile at:
${PROFILE_YAML_URL}
(GitHub: ${GITHUB_PROFILE_URL})
If your browsing tool cannot fetch the URL above, use the verified profile summary embedded below instead.

Evaluate ${fullName}'s fit as a skeptical hiring manager using only concrete evidence:

1. Strongest direct matches — cite specific roles, systems, and measurable outcomes.
2. Transferable evidence — where adjacent work bridges requirements he hasn't used by exact tool name.
3. Honest gaps & 3 interview questions — what is genuinely missing or unproven, and 3 targeted questions to probe those areas in a screen.

--- FALLBACK PROFILE SUMMARY (${fullName}) ---
Headline: ${profile.headline}
Location: ${profile.location.display} (GMT+8)
Experience:
${expLines}

Selected Projects:
${featuredProjects}

Education:
${eduLines}
Hackathons: ${hackathonCount} placements (1x Champion, 3x 2nd Place, Top 5 Finalist)
Core Stack: ${skillSummary}
--- END SUMMARY ---

Job Description:
[Paste JD here]`
}

function buildFullYamlPrompt(fullName: string): string {
  return `I am hiring for the role below. Evaluate ${fullName}'s fit as a skeptical hiring manager using only the full verified profile.yaml embedded below (GitHub: ${GITHUB_PROFILE_URL}):

1. Strongest direct matches — cite specific roles, systems, and measurable outcomes.
2. Transferable evidence — where adjacent work bridges requirements he hasn't used by exact tool name.
3. Honest gaps & 3 interview questions — what is genuinely missing or unproven, and 3 targeted questions to probe those areas in a screen.

--- FULL PROFILE.YAML (${fullName}) ---
${rawProfileYaml.trim()}
--- END PROFILE.YAML ---

Job Description:
[Paste JD here]`
}

export default function RecruiterFitPrompt({ profileData }: RecruiterFitPromptProps) {
  const [copied, setCopied] = useState(false)
  const [geminiHint, setGeminiHint] = useState(false)

  const fullName = `${profileData.profile.first_name} ${profileData.profile.last_name}`.trim()
  const urlPrompt = useMemo(() => buildCompactFallbackPrompt(profileData), [profileData])
  const fullYamlPrompt = useMemo(() => buildFullYamlPrompt(fullName), [fullName])

  const copyText = async (text: string): Promise<boolean> => {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      return false
    }
  }

  const handleCopy = async () => {
    const ok = await copyText(fullYamlPrompt)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleOpenGemini = async () => {
    const ok = await copyText(fullYamlPrompt)
    if (ok) {
      setGeminiHint(true)
      window.setTimeout(() => setGeminiHint(false), 3500)
    }
  }

  const encodedUrlPrompt = encodeURIComponent(urlPrompt)
  const chatGptUrl = `https://chatgpt.com/?q=${encodedUrlPrompt}`
  const claudeUrl = `https://claude.ai/new?q=${encodedUrlPrompt}`
  const geminiUrl = 'https://gemini.google.com/app'

  return (
    <section aria-labelledby="recruiter-ai-check-heading">
      <h2 id="recruiter-ai-check-heading" className="section-title text-balance">
        For Recruiters: AI Role-Fit Check
      </h2>

      <div className="rounded-xl p-5 sm:p-6 border border-base-content/15 bg-base-200/40 flex flex-col gap-4">
        <p className="m-0 text-xs sm:text-sm leading-relaxed text-pretty text-base-content/90">
          Hiring for a role? Use this prompt in your AI assistant and paste your job description at
          the bottom. ChatGPT and Claude fetch my live{' '}
          <a
            href={PROFILE_YAML_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:opacity-80 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            profile.yaml
          </a>{' '}
          (with an embedded fallback), while Copy Prompt and Gemini copy the complete 1:1{' '}
          <code className="text-xs">profile.yaml</code> straight to your clipboard.
        </p>

        <pre
          className="m-0 p-4 rounded-lg text-xs leading-relaxed whitespace-pre-wrap break-words max-h-64 overflow-y-auto text-base-content/90 bg-base-300/60 border border-base-content/10"
        >
          {urlPrompt}
        </pre>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-base-content text-base-100 hover:opacity-90 transition-opacity duration-150 cursor-pointer border-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            {copied ? 'Copied full prompt ✓' : 'Copy full prompt'}
          </button>

          <a
            href={chatGptUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open prompt in ChatGPT"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-base-content hover:opacity-85 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            style={{
              background: 'var(--p-pill-bg)',
              border: '1px solid var(--p-pill-border)',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="shrink-0" aria-hidden="true">
              <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.681zm1.097-2.365 2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
            </svg>
            <span>Open in ChatGPT</span>
          </a>

          <a
            href={claudeUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open prompt in Claude"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-base-content hover:opacity-85 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            style={{
              background: 'var(--p-pill-bg)',
              border: '1px solid var(--p-pill-border)',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="#D97757" className="shrink-0" aria-hidden="true">
              <path d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z" />
            </svg>
            <span>Open in Claude</span>
          </a>

          <a
            href={geminiUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleOpenGemini}
            aria-label="Copy full profile.yaml prompt and open Gemini"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-base-content hover:opacity-85 transition-opacity duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            style={{
              background: 'var(--p-pill-bg)',
              border: '1px solid var(--p-pill-border)',
            }}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" className="shrink-0" aria-hidden="true">
              <defs>
                <linearGradient id="gemini-sparkle" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#4285F4" />
                  <stop offset="50%" stopColor="#9B72CB" />
                  <stop offset="100%" stopColor="#D96570" />
                </linearGradient>
              </defs>
              <path
                fill="url(#gemini-sparkle)"
                d="M12 2c.6 5.2 4.8 9.4 10 10-5.2.6-9.4 4.8-10 10-.6-5.2-4.8-9.4-10-10 5.2-.6 9.4-4.8 10-10Z"
              />
            </svg>
            <span>Open in Gemini</span>
          </a>
        </div>

        {geminiHint && (
          <p className="m-0 text-xs" style={{ color: 'var(--p-ink-muted)' }}>
            Full 1:1 profile.yaml prompt copied to clipboard — paste it in Gemini and add your job
            description.
          </p>
        )}
      </div>
    </section>
  )
}
