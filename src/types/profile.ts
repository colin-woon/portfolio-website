export interface ProfileContact {
  email: string
  linkedin: string
  github: string
  portfolio: string
}

export interface ProfileCore {
  first_name: string
  last_name: string
  legal_name?: string
  pronouns?: string
  headline: string
  hero_subtitle?: string
  tagline?: string
  location: {
    city: string
    state: string
    country: string
    display: string
  }
  availability?: {
    status?: string
    target_roles?: string[]
  }
  contact: ProfileContact
  about: string
}

export interface ExperienceItem {
  company: string
  asset_key?: string
  title: string
  employment_type?: string
  location?: string
  start_date: string
  end_date?: string
  current?: boolean
  show_on_linkedin?: boolean
  show_on_portfolio?: boolean
  portfolio_summary?: string
  skills?: string[]
  description: string
}

export interface EducationItem {
  school: string
  asset_key?: string
  degree: string
  field_of_study?: string
  start_date: string
  end_date?: string
  current?: boolean
  grade?: string
  description?: string
  show_on_linkedin?: boolean
  show_on_portfolio?: boolean
}

export interface ProjectItem {
  name: string
  start_date?: string
  end_date?: string
  category?: string
  role?: string
  score?: string
  award?: string
  repo_url?: string
  blog_url?: string
  url?: string
  show_on_linkedin?: boolean
  show_on_portfolio?: boolean
  featured_on_github?: boolean
  stack?: string[]
  description: string
}

export interface HonorItem {
  title: string
  asset_key?: string
  placement?: string
  issuer: string
  date?: string
  project?: string
  show_on_linkedin?: boolean
  show_on_portfolio?: boolean
}

export interface SkillIconItem {
  name: string
  asset_key?: string
  devicon?: string
  icon_url?: string
}

export interface LanguageItem {
  language: string
  proficiency: string
}

export interface ProfileData {
  schema_version: number
  last_updated: string
  profile: ProfileCore
  experience: ExperienceItem[]
  education: EducationItem[]
  projects: ProjectItem[]
  honors_and_awards: HonorItem[]
  skills?: {
    icons?: SkillIconItem[]
    top?: string[]
    data?: string[]
    engineering?: string[]
    tools?: string[]
  }
  languages?: LanguageItem[]
}
