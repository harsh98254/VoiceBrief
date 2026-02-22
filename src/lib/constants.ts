import type { NewsCategory } from '@/types'

export const CATEGORIES: { value: NewsCategory; label: string; color: string; icon: string }[] = [
  { value: 'world', label: 'World', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300', icon: 'Globe' },
  { value: 'politics', label: 'Politics', color: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300', icon: 'Landmark' },
  { value: 'business', label: 'Business', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300', icon: 'TrendingUp' },
  { value: 'technology', label: 'Technology', color: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300', icon: 'Cpu' },
  { value: 'science', label: 'Science', color: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300', icon: 'FlaskConical' },
  { value: 'health', label: 'Health', color: 'bg-pink-100 text-pink-700 dark:bg-pink-900 dark:text-pink-300', icon: 'Heart' },
  { value: 'sports', label: 'Sports', color: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300', icon: 'Trophy' },
  { value: 'entertainment', label: 'Entertainment', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300', icon: 'Film' },
  { value: 'environment', label: 'Environment', color: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300', icon: 'Leaf' },
]

export const DEFAULT_PREFERENCES = {
  categories: ['world', 'technology', 'business'] as NewsCategory[],
  language: 'en',
  voice_gender: 'female' as const,
  playback_speed: 1.0,
  schedule_time: '08:00',
  schedule_enabled: false,
}

export function getCategoryConfig(category: NewsCategory) {
  return CATEGORIES.find((c) => c.value === category) ?? CATEGORIES[0]
}
