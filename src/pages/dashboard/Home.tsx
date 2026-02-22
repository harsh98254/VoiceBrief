import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useNews } from '@/hooks/useNews'
import { getGreeting, estimateDuration, cn } from '@/lib/utils'
import { CATEGORIES } from '@/lib/constants'
import CategoryChip from '@/components/CategoryChip'
import NewsCard from '@/components/NewsCard'
import type { NewsCategory } from '@/types'
import { Play, Headphones } from 'lucide-react'
import { format } from 'date-fns'
import { supabase } from '@/lib/supabase'

export default function Home() {
  const { profile, preferences } = useAuth()
  const [activeFilter, setActiveFilter] = useState<NewsCategory | 'all'>('all')
  const { articles, loading } = useNews(activeFilter)
  const navigate = useNavigate()

  const summarizedArticles = articles.filter((a) => a.summary_short)

  async function handlePlayBriefing() {
    const articleIds = summarizedArticles.slice(0, 10).map((a) => a.id)
    if (!articleIds.length) return

    const { data: session } = await supabase
      .from('briefing_sessions')
      .insert({ user_id: profile!.id, article_ids: articleIds })
      .select()
      .single()

    if (session) {
      navigate(`/briefing/${session.id}`)
    }
  }

  async function handleBookmark(articleId: string) {
    await supabase.from('bookmarks').upsert({ user_id: profile!.id, article_id: articleId })
  }

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {getGreeting()}, {profile?.full_name?.split(' ')[0]}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">{format(new Date(), 'EEEE, MMMM d')}</p>
      </div>

      {/* Play Briefing Card */}
      {summarizedArticles.length > 0 && (
        <button
          onClick={handlePlayBriefing}
          className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 p-6 text-left text-white shadow-lg transition-all hover:shadow-xl"
        >
          <div className="absolute -right-4 -top-4 h-32 w-32 rounded-full bg-white/10" />
          <div className="absolute -bottom-8 -right-8 h-40 w-40 rounded-full bg-white/5" />
          <div className="relative">
            <div className="mb-3 flex items-center gap-2">
              <Headphones className="h-5 w-5" />
              <span className="text-sm font-medium text-primary-200">Your Daily Briefing</span>
            </div>
            <p className="mb-4 text-lg font-bold">
              {summarizedArticles.length} stories ready
              <span className="ml-2 text-sm font-normal text-primary-200">
                ~{estimateDuration(summarizedArticles.length)}
              </span>
            </p>
            <div className={cn(
              'inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 font-semibold text-primary-700 transition-transform group-hover:scale-105'
            )}>
              <Play className="h-4 w-4 fill-primary-700" />
              Play Briefing
            </div>
          </div>
        </button>
      )}

      {/* Category filters */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <CategoryChip
          category={'world' as NewsCategory}
          selected={activeFilter === 'all'}
          onClick={() => setActiveFilter('all')}
          size="md"
        />
        {(preferences?.categories ?? CATEGORIES.map((c) => c.value)).map((cat) => (
          <CategoryChip
            key={cat}
            category={cat as NewsCategory}
            selected={activeFilter === cat}
            onClick={() => setActiveFilter(cat as NewsCategory)}
          />
        ))}
      </div>

      {/* Articles */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-xl border border-gray-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800">
              <div className="flex gap-4">
                <div className="h-24 w-24 flex-shrink-0 rounded-lg bg-gray-200 dark:bg-slate-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-20 rounded bg-gray-200 dark:bg-slate-700" />
                  <div className="h-4 w-full rounded bg-gray-200 dark:bg-slate-700" />
                  <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-slate-700" />
                </div>
              </div>
            </div>
          ))
        ) : articles.length === 0 ? (
          <div className="py-12 text-center">
            <Headphones className="mx-auto h-12 w-12 text-gray-300 dark:text-slate-600" />
            <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
              No stories yet. Check back soon!
            </p>
          </div>
        ) : (
          articles.map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              onPlay={() => {
                handlePlayBriefing()
              }}
              onRead={() => navigate(`/briefing/${article.id}?mode=read`)}
              onBookmark={() => handleBookmark(article.id)}
            />
          ))
        )}
      </div>
    </div>
  )
}
