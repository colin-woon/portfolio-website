import { ProjectCard, HackathonCard, MenuDock, SquaresBackground, TypingAnimation, WeatherWidget } from './components'
import BlogList from './components/BlogList'
import BlogPost from './components/BlogPost'
import { reactLogo, viteLogo, tailwindLogo } from './assets'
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
  const [theme, setTheme] = useState("luxury")
  const [route, setRoute] = useState(() => parseRoute(window.location.hash))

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

  const isDark = theme === "luxury";

  // #341C02 dark brown for dark mode, #F6DCC0 light warm for light mode
  const gridColor = isDark ? '#341C02' : '#F6DCC0';
  const hoverColor = isDark ? '#222' : '#F1F5F9';

  const visibleExperience = profileData.experience.filter((item) => item.show_on_portfolio)
  const visibleEducation = profileData.education.filter((item) => item.show_on_portfolio)
  const visibleProjects = profileData.projects.filter((item) => item.show_on_portfolio)
  const visibleHackathons = profileData.honors_and_awards.filter((item) => item.show_on_portfolio)
  const aboutParagraphs = profileData.profile.about.trim().split(/\n\n+/)
  const activePost = route.view === 'post' && route.slug ? getPostBySlug(route.slug) : undefined

  return (
    <html data-theme={theme}>
    <div className="fixed inset-0 z-[-1]">
        <SquaresBackground
          speed={0.2}
          squareSize={80}
          direction='diagonal' // up, down, left, right, diagonal
          borderColor={gridColor}
          hoverFillColor={hoverColor}
        />
    </div>
    <div className={route.view !== 'home' ? 'w-full max-w-6xl mx-auto px-6 box-border flex flex-col gap-12 pb-20 font-mono min-w-0' : 'ml-6 mr-6 sm:mx-auto sm:max-w-6xl flex flex-col gap-12 pb-20 font-mono'}>
      {route.view === 'blog' ? (
        <BlogList
          posts={allPosts}
          onSelectPost={(slug) => navigate(`#/blog/${slug}`)}
          onGoHome={() => navigate('#/')}
        />
      ) : route.view === 'post' && activePost ? (
        <BlogPost
          post={activePost}
          isDark={isDark}
          onBackToBlog={() => navigate('#/blog')}
        />
      ) : (
        <>
          <WeatherWidget />
          <div className='mt-12 sm:ml-0 sm:mr-0'>
            <TypingAnimation className='font-bold text-5xl sm:text-8xl mb-2' duration={80}>{`Hi, I'm ${profileData.profile.first_name}👋`}</TypingAnimation>
            <TypingAnimation className='font-bold text-2xl sm:text-5xl mb-2' duration={50}>{profileData.profile.hero_subtitle || profileData.profile.tagline || profileData.profile.headline}</TypingAnimation>
          </div>

          <div>
            <p className="section-title">About Me</p>
            <div className='flex flex-col gap-3 text-left leading-relaxed sm:text-justify text-xs sm:text-sm'>
              {aboutParagraphs.map((paragraph, idx) => (
                <p key={idx} className="whitespace-pre-line">{paragraph}</p>
              ))}
            </div>
          </div>

          <div>
            <p className="section-title">Work Experience</p>
              <div className="grid grid-cols-[0.5fr_10.5fr] gap-y-2">
                {visibleExperience.map((role) => {
                  const logo = getOrgLogo(role.asset_key)
                  return (
                    <div key={`${role.company}-${role.title}-${role.start_date}`} className="contents">
                      <div className="p-2 w-15 h-15 place-content-center sm:w-18 sm:h-18">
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
                          <p className='font-bold'>
                            {role.company} - {role.title}
                          </p>
                          <p>- {role.portfolio_summary || role.description.split('\n')[0]}</p>
                        </div>
                        <p className='text-right shrink-0'>
                          {formatRange(role.start_date, role.end_date, role.current)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
          </div>

          <div>
            <p className="section-title">Education</p>
              <div className="grid grid-cols-[0.5fr_10.5fr] gap-y-2">
                {visibleEducation.map((edu) => {
                  const logo = getOrgLogo(edu.asset_key)
                  return (
                    <div key={`${edu.school}-${edu.degree}`} className="contents">
                      <div className="p-2 w-15 h-15 place-content-center sm:w-18 sm:h-18">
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
                          <p className='font-bold'>{edu.school}</p>
                          <p>
                            {edu.degree}
                            {edu.field_of_study ? ` (${edu.field_of_study})` : ''}
                            {edu.grade ? ` · ${edu.grade}` : ''}
                          </p>
                        </div>
                        <p className='text-right shrink-0'>
                          {formatRange(edu.start_date, edu.end_date, edu.current)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
          </div>

          <div>
            <p className="section-title">Skills</p>
            <div className='flex flex-wrap justify-center gap-2'>
              {(profileData.skills?.icons ?? []).map((skill) => {
                const iconUrl = getSkillIconUrl(skill)
                if (!iconUrl) return null
                return (
                  <img
                    key={skill.name}
                    src={iconUrl}
                    alt={`${skill.name} logo`}
                    title={skill.name}
                    className="h-8 w-8 sm:w-12 sm:h-12"
                  />
                )
              })}
            </div>
          </div>

          <div>
            <p className="section-title">Projects</p>
            <div className='flex flex-col sm:grid sm:grid-cols-[1fr_1fr] gap-4'>
              {visibleProjects.map((project) => (
                <ProjectCard
                  key={project.name}
                  title={project.name}
                  description={project.description.trim()}
                  link={project.blog_url || project.repo_url || project.url || profileData.profile.contact.github}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="section-title">Hackathons</p>
            <div className='flex flex-col sm:grid sm:grid-cols-[1fr_1fr_1fr] gap-4'>
              {visibleHackathons.map((honor) => {
                const photo = getHackathonPhoto(honor.asset_key)
                if (!photo) return null
                return (
                  <HackathonCard
                    key={honor.title}
                    backgroundImageUrl={photo}
                    header={honor.title}
                    description={honor.placement || honor.project || honor.issuer}
                  />
                )
              })}
            </div>
          </div>

          <div>
            <p className="italic text-center">Built with React + Vite + Tailwind</p>
            <div className='flex flex-auto mb-2 justify-center gap-2'>
              <img src={reactLogo} alt="React logo" className="h-8 w-8 sm:w-12 sm:h-12" />
              <img src={viteLogo} alt="Vite logo" className="h-8 w-8 sm:w-12 sm:h-12" />
              <img src={tailwindLogo} alt="Tailwind CSS logo" className="h-8 w-8 sm:w-12 sm:h-12" />
            </div>
            <p className='italic text-center'>
              Check out the website code <a href="https://github.com/colin-woon/portfolio-website">here!</a>
            </p>
          </div>
        </>
      )}
      <div className="fixed bottom-0 left-6 right-6 flex flex-auto justify-center pb-4 z-50">
        <MenuDock
          setTheme={setTheme}
          onGoHome={() => navigate('#/')}
          onGoBlog={() => navigate('#/blog')}
        />
      </div>
    </div>
    </html>
  )
}

export default App
