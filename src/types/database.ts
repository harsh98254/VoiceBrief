export interface Profile {
  id: string
  email: string
  full_name: string
  avatar_url: string | null
  onboarding_completed: boolean
  created_at: string
  updated_at: string
}

export type NewsCategory =
  | 'world'
  | 'politics'
  | 'business'
  | 'technology'
  | 'science'
  | 'health'
  | 'sports'
  | 'entertainment'
  | 'environment'

export interface UserPreferences {
  user_id: string
  categories: NewsCategory[]
  language: string
  voice_gender: 'male' | 'female'
  playback_speed: number
  schedule_time: string
  schedule_enabled: boolean
}

export interface NewsArticle {
  id: string
  title: string
  source: string
  source_url: string
  category: NewsCategory
  summary_short: string | null
  summary_long: string | null
  image_url: string | null
  published_at: string
  created_at: string
}

export interface BriefingSession {
  id: string
  user_id: string
  article_ids: string[]
  started_at: string
  completed_at: string | null
  articles_listened: number
}

export interface QuizQuestion {
  id: string
  article_id: string
  question: string
  options: string[]
  correct_answer: number
  explanation: string
  created_at: string
}

export interface QuizResult {
  id: string
  user_id: string
  session_id: string
  score: number
  total: number
  answers: { question_id: string; selected: number; correct: boolean }[]
  completed_at: string
}

export interface Bookmark {
  user_id: string
  article_id: string
  created_at: string
}
