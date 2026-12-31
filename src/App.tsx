import {
  HackathonCard,
  LogoLoop,
  MenuDock,
  ProfileCard,
  ProjectBento,
  RecruiterFitPrompt,
  SquaresBackground,
  TypingAnimation,
  WeatherWidget,
} from './components'
import BlogList from './components/BlogList'
import BlogPost from './components/BlogPost'
import { colinStage } from './assets'
import { getHackathonPhoto, getInitials, getOrgLogo, getSkillIconUrl } from './data/assetsMap'
import { getAllPosts, getPostBySlug } from './lib/blog'
import rawProfile from './data/profile.generated.json'
import type { ProfileData } from './types/profile'
import { useEffect, useState } from 'react'

const profileData = rawProfile as ProfileData
const allPosts = getAllPosts()

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function formatDate(value?: string): string {
  if (!value) return 'Present'
  const match = /^(\d{4})-(\d{2})$/.exec(value.trim())
  if (match) {
    const monthIndex = Number(match[2]) - 1
    return `${MONTHS[monthIndex] ?? match[2]} ${match[1]}`
  }
  return value
}

function formatRange(start?: string, end?: string, current?: boolean): string {
  const s = formatDate(start)
  const e = current ? 'Present' : formatDate(end)
  return s === e ? s : `${s} – ${e}`
}

function parseRoute(hash: string): { view: 'home' | 'blog' | 'post'; slug?: string } {
  const cleaned = hash.replace(/^#/, '')
  if (cleaned === '/blog' || cleaned === '/blog/') {
    return { view: 'blog' }
  }
  const postMatch = /^\/blog\/([^/?#]+)/.exec(cleaned)
  if (postMatch) {
    return { view: 'post', slug: decodeURIComponent(postMatch[1]) }
  }
  return { view: 'home' }
}

function App() {
  const [theme, setTheme] = useState('luxury')
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute(window.location.hash))
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (hash: string) => {
    window.location.hash = hash
  }

  const isDark = theme === 'luxury'

  // #341C02 dark brown for dark mode, #F6DCC0 light warm for light mode
  const gridColor = isDark ? '#341C02' : '#F6DCC0'
  const hoverColor = isDark ? '#222' : '#F1F5F9'

  const visibleExperience = profileData.experience.filter((item) => item.show_on_portfolio)
  const visibleEducation = profileData.education.filter((item) => item.show_on_portfolio)
  const visibleProjects = profileData.projects.filter((item) => item.show_on_portfolio)
  const visibleHackathons = profileData.honors_and_awards.filter((item) => item.show_on_portfolio)
  const aboutParagraphs = profileData.profile.about.trim().split(/\n\n+/)
  const activePost = route.view === 'post' && route.slug ? getPostBySlug(route.slug) : undefined
  const availabilityStatus = profileData.profile.availability?.status
  const targetRoles = profileData.profile.availability?.target_roles ?? []
  const contactEmail = profileData.profile.contact.email
  const gmailComposeUrl = contactEmail
    ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}`
    : ''
  const skillGroups = [
    { label: 'Data & ERP', items: profileData.skills?.data ?? [] },
    { label: 'Engineering', items: profileData.skills?.engineering ?? [] },
    { label: 'Tools & Infra', items: profileData.skills?.tools ?? [] },
  ].filter((group) => group.items.length > 0)

  const repoByProjectPrefix = (projectName?: string): string | undefined => {
    if (!projectName) return undefined
    const needle = projectName.toLowerCase()
    const match = profileData.projects.find((p) => p.name.toLowerCase().startsWith(needle))
    return match?.repo_url || match?.url
  }

  const skillLogos = (profileData.skills?.icons ?? [])
    .map((skill) => {
      const src = getSkillIconUrl(skill)
      return src ? { name: skill.name, src } : null
    })
    .filter((item): item is { name: string; src: string } => item !== null)

  const blogSlugByProject: Record<string, string> = {}
  if (allPosts.some((p) => p.slug === 'brain2-mcp')) {
    blogSlugByProject['Brain2 — Cross-AI Remote MCP Server'] = 'brain2-mcp'
  }

  const fullName = `${profileData.profile.first_name} ${profileData.profile.last_name}`.trim()
  const cardRoleTitle = profileData.profile.headline.split('.')[0]?.trim() || 'Forward Deployed & Product Engineer'
  const heroGreeting = `Hi, I'm ${profileData.profile.first_name}👋`
  const heroSubtitle =
    profileData.profile.hero_subtitle ||
    profileData.profile.tagline ||
    profileData.profile.headline

  return (
    <>
      <div className="fixed inset-0 -z-10">
        <SquaresBackground
          speed={0.2}
          squareSize={80}
          direction="diagonal"
          borderColor={gridColor}
          hoverFillColor={hoverColor}
        />
      </div>

      <div className="w-full max-w-6xl mx-auto px-6 box-border flex flex-col gap-12 pb-24 font-mono min-w-0">
        {route.view === 'blog' ? (
          <BlogList
            posts={allPosts}
            onSelectPost={(slug) => navigate(`#/blog/${slug}`)}
            onGoHome={() => navigate('#/')}
          />
        ) : route.view === 'post' && activePost ? (
          <BlogPost
            post={activePost}
            authorName={fullName}
            isDark={isDark}
            onBackToBlog={() => navigate('#/blog')}
          />
        ) : (
          <>
            <WeatherWidget />

            {/* Hero: Left Copy + Right React Bits ProfileCard (Photo-first on mobile) */}
            <header className="pt-2">
              <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.35fr)_auto] gap-6 md:gap-8 items-center">
                <div className="min-w-0">
                  <div className="relative mb-3">
                    <span
                      aria-hidden="true"
                      className="block invisible select-none font-bold leading-[1.08] tracking-[-0.02em]"
                      style={{ fontSize: 'clamp(2.6rem, 6.2vw, 5.2rem)' }}
                    >
                      {heroGreeting}
                    </span>
                    <TypingAnimation
                      as="h1"
                      className="absolute inset-0 font-bold leading-[1.08] tracking-[-0.02em] m-0"
                      style={{ fontSize: 'clamp(2.6rem, 6.2vw, 5.2rem)' }}
                      duration={80}
                    >
                      {heroGreeting}
                    </TypingAnimation>
                  </div>

                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="block invisible select-none font-bold leading-[1.3] tracking-[-0.02em]"
                      style={{ fontSize: 'clamp(1.25rem, 2.8vw, 2.3rem)' }}
                    >
                      {heroSubtitle}
                    </span>
                    <TypingAnimation
                      as="p"
                      className="absolute inset-0 font-bold leading-[1.3] tracking-[-0.02em] m-0"
                      style={{ fontSize: 'clamp(1.25rem, 2.8vw, 2.3rem)' }}
                      duration={50}
                    >
                      {heroSubtitle}
                    </TypingAnimation>
                  </div>

                  {(availabilityStatus || targetRoles.length > 0) && (
                    <div className="mt-5 flex flex-col gap-2 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {availabilityStatus && (
                          <span className="inline-flex items-center gap-2 font-semibold text-base-content">
                            <span
                              aria-hidden="true"
                              className="inline-block size-2 rounded-full bg-emerald-500"
                            />
                            {availabilityStatus}
                          </span>
                        )}
                        <span style={{ color: 'var(--p-ink-muted)' }}>
                          {profileData.profile.location.display} · GMT+8 Remote
                        </span>
                      </div>
                      {targetRoles.length > 0 && (
                        <p className="m-0 text-xs text-pretty" style={{ color: 'var(--p-ink-muted)' }}>
                          Target roles: {targetRoles.join(' · ')}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="order-first md:order-last flex justify-center">
                  <ProfileCard
                    avatarUrl={colinStage}
                    name={fullName}
                    title={cardRoleTitle}
                    linkedinUrl={profileData.profile.contact.linkedin}
                    email={contactEmail}
                    githubUrl={profileData.profile.contact.github}
                    tiltStrength={5}
                    enableMobileTilt
                  />
                </div>
              </div>
            </header>

            {/* About Me */}
            <section>
              <h2 className="section-title text-balance">About Me</h2>
              <div
                id="about-me-content"
                className="flex flex-col gap-3 text-left leading-relaxed text-xs sm:text-sm"
              >
                {aboutParagraphs.map((paragraph, idx) => (
                  <p key={idx} className="whitespace-pre-line text-pretty m-0">
                    {paragraph}
                  </p>
                ))}
              </div>
            </section>

            {/* Work Experience */}
            <section>
              <h2 className="section-title text-balance">Work Experience</h2>
              <div className="grid grid-cols-[0.5fr_10.5fr] gap-y-2 text-xs sm:text-sm">
                {visibleExperience.map((role) => {
                  const logo = getOrgLogo(role.asset_key)
                  return (
                    <div key={`${role.company}-${role.title}-${role.start_date}`} className="contents">
                      <div className="p-2 size-15 place-content-center sm:size-18">
                        {logo ? (
                          <img src={logo} alt={`${role.company} logo`} className="rounded-xl" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-sm sm:text-base border border-current/25 rounded-xl">
                            {getInitials(role.company)}
                          </div>
                        )}
                      </div>
                      <div className="p-2 sm:flex sm:flex-row sm:justify-between sm:gap-4">
                        <div>
                          <p className="font-bold text-balance">
                            {role.company} - {role.title}
                          </p>
                          <p className="text-pretty">
                            - {role.portfolio_summary || role.description.split('\n')[0]}
                          </p>
                        </div>
                        <p className="text-right tabular-nums shrink-0">
                          {formatRange(role.start_date, role.end_date, role.current)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Education */}
            <section>
              <h2 className="section-title text-balance">Education</h2>
              <div className="grid grid-cols-[0.5fr_10.5fr] gap-y-2 text-xs sm:text-sm">
                {visibleEducation.map((edu) => {
                  const logo = getOrgLogo(edu.asset_key)
                  return (
                    <div key={`${edu.school}-${edu.degree}`} className="contents">
                      <div className="p-2 size-15 place-content-center sm:size-18">
                        {logo ? (
                          <img src={logo} alt={`${edu.school} logo`} className="rounded-xl" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-bold text-sm sm:text-base border border-current/25 rounded-xl">
                            {getInitials(edu.school)}
                          </div>
                        )}
                      </div>
                      <div className="p-2 sm:flex sm:flex-row sm:gap-2 sm:justify-between">
                        <div>
                          <p className="font-bold text-balance">{edu.school}</p>
                          <p className="text-pretty">
                            {edu.degree}
                            {edu.field_of_study ? ` (${edu.field_of_study})` : ''}
                            {edu.grade ? ` · ${edu.grade}` : ''}
                          </p>
                        </div>
                        <p className="text-right tabular-nums shrink-0">
                          {formatRange(edu.start_date, edu.end_date, edu.current)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            {/* Skills — Draggable raw-logo LogoLoop + scannable text groups */}
            <section>
              <h2 className="section-title text-balance">Skills</h2>
              <LogoLoop items={skillLogos} draggable pauseOnHover ariaLabel="Skills and technologies" />
              {skillGroups.length > 0 && (
                <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
                  {skillGroups.map((group) => (
                    <div
                      key={group.label}
                      className="rounded-xl p-4 border border-base-content/10 bg-base-200/40"
                    >
                      <h3 className="text-xs font-bold uppercase tracking-wider m-0 mb-2.5 text-base-content">
                        {group.label}
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {group.items.map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded-full text-xs text-base-content"
                            style={{
                              background: 'var(--p-pill-bg)',
                              border: '1px solid var(--p-pill-border)',
                            }}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Projects — MagicBento */}
            <section>
              <h2 className="section-title text-balance">Projects</h2>
              <ProjectBento
                projects={visibleProjects}
                fallbackUrl={profileData.profile.contact.github}
                blogSlugByProject={blogSlugByProject}
                onNavigateHash={navigate}
              />
            </section>

            {/* Hackathons — H2 Warm White + Gold + Container Query cqw */}
            <section>
              <h2 className="section-title text-balance">Hackathons</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleHackathons.map((honor) => {
                  const photo = getHackathonPhoto(honor.asset_key)
                  if (!photo) return null
                  return (
                    <HackathonCard
                      key={honor.title}
                      backgroundImageUrl={photo}
                      header={honor.title}
                      description={honor.placement || honor.project || honor.issuer}
                      href={repoByProjectPrefix(honor.project)}
                    />
                  )
                })}
              </div>
            </section>

            {/* Recruiter AI Role-Fit Prompt */}
            <RecruiterFitPrompt profileData={profileData} />

            {/* Footer */}
            <footer className="border-t border-base-content/10 pt-8 text-center text-xs sm:text-sm flex flex-col items-center gap-3">
              {availabilityStatus && (
                <p className="m-0 font-semibold text-base-content">
                  {availabilityStatus} · {profileData.profile.location.display}
                </p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
                {contactEmail && (
                  <a
                    href={gmailComposeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:opacity-80 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                  >
                    {contactEmail}
                  </a>
                )}
                <a
                  href={profileData.profile.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:opacity-80 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  LinkedIn ↗
                </a>
                <a
                  href={profileData.profile.contact.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:opacity-80 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  GitHub ↗
                </a>
                <a
                  href="#/blog"
                  onClick={(e) => {
                    e.preventDefault()
                    navigate('#/blog')
                  }}
                  className="underline underline-offset-4 hover:opacity-80 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  Technical Writing
                </a>
              </div>
              <p className="m-0 text-xs" style={{ color: 'var(--p-ink-muted)' }}>
                Source code on{' '}
                <a
                  href="https://github.com/colin-woon/portfolio-website"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                >
                  GitHub
                </a>
              </p>
            </footer>
          </>
        )}
      </div>

      {/* Original always-visible fixed bottom MenuDock */}
      <div className="fixed bottom-0 left-6 right-6 flex justify-center pb-[calc(1rem+env(safe-area-inset-bottom))] z-50 pointer-events-none">
        <div className="pointer-events-auto">
          <MenuDock
            theme={theme}
            setTheme={setTheme}
            linkedinUrl={profileData.profile.contact.linkedin}
            githubUrl={profileData.profile.contact.github}
            onGoHome={() => navigate('#/')}
            onGoBlog={() => navigate('#/blog')}
          />
        </div>
      </div>
    </>
  )
}

export default App
