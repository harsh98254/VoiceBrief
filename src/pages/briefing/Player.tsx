import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { usePlayer } from '@/contexts/PlayerContext'
import { useAuth } from '@/contexts/AuthContext'
import { cn } from '@/lib/utils'
import { getCategoryConfig } from '@/lib/constants'
import type { NewsArticle } from '@/types'
import {
  Play, Pause, SkipForward, SkipBack, ChevronLeft,
  Bookmark, Share2, Gauge, ChevronDown, ChevronUp,
} from 'lucide-react'

export default function Player() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const isReadMode = searchParams.get('mode') === 'read'
  const navigate = useNavigate()
  const { preferences } = useAuth()
  const player = usePlayer()
  const [showLong, setShowLong] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sessionArticles, setSessionArticles] = useState<NewsArticle[]>([])

  useEffect(() => {
    async function load() {
      // Check if id is a session or article
      const { data: session } = await supabase
        .from('briefing_sessions')
        .select('*')
        .eq('id', id)
        .single()

      if (session?.article_ids?.length) {
        const { data: articles } = await supabase
          .from('news_articles')
          .select('*')
          .in('id', session.article_ids)

        if (articles?.length) {
          setSessionArticles(articles)
          if (!isReadMode && !player.isPlaying) {
            player.startBriefing(articles, session.id)
            if (preferences?.voice_gender) {
              const { tts } = await import('@/lib/tts')
              tts.setVoice(preferences.voice_gender)
              tts.setRate(preferences.playback_speed ?? 1.0)
            }
          }
        }
      } else {
        // Single article view
        const { data: article } = await supabase
          .from('news_articles')
          .select('*')
          .eq('id', id)
          .single()

        if (article) {
          setSessionArticles([article])
          if (!isReadMode && !player.isPlaying) {
            player.startBriefing([article], id!)
          }
        }
      }
      setLoading(false)
    }
    load()
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
      </div>
    )
  }

  const articles = player.articles.length ? player.articles : sessionArticles
  const currentArticle = articles[player.currentIndex] ?? articles[0]
  if (!currentArticle) return null

  const cat = getCategoryConfig(currentArticle.category)

  return (
    <div className="mx-auto max-w-2xl">
      {/* Back button */}
      <button
        onClick={() => navigate('/dashboard')}
        className="mb-4 flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400"
      >
        <ChevronLeft className="h-4 w-4" /> Back
      </button>

      {/* Progress */}
      <div className="mb-6 flex items-center gap-3">
        <span className={cn('rounded-full px-2.5 py-1 text-xs font-medium', cat.color)}>
          {cat.label}
        </span>
        <span className="text-sm text-gray-400">
          Story {player.currentIndex + 1} of {articles.length}
        </span>
        <div className="ml-auto flex gap-2">
          {articles.map((_, i) => (
            <div
              key={i}
              className={cn(
                'h-1.5 w-6 rounded-full transition-colors',
                i === player.currentIndex ? 'bg-primary-600' : i < player.currentIndex ? 'bg-primary-300' : 'bg-gray-200 dark:bg-slate-700'
              )}
            />
          ))}
        </div>
      </div>

      {/* Article content */}
      <div className="space-y-4">
        <h1 className="text-2xl font-bold leading-tight text-gray-900 dark:text-white">
          {currentArticle.title}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {currentArticle.source}
        </p>

        {currentArticle.image_url && (
          <img
            src={currentArticle.image_url}
            alt=""
            className="w-full rounded-xl object-cover"
            style={{ maxHeight: 300 }}
          />
        )}

        {currentArticle.summary_short && (
          <p className="text-base leading-relaxed text-gray-700 dark:text-gray-300">
            {currentArticle.summary_short}
          </p>
        )}

        {/* Tell me more */}
        {currentArticle.summary_long && (
          <div>
            <button
              onClick={() => setShowLong(!showLong)}
              className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700"
            >
              {showLong ? 'Show less' : 'Tell me more'}
              {showLong ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            </button>
            {showLong && (
              <p className="mt-3 text-base leading-relaxed text-gray-700 dark:text-gray-300">
                {currentArticle.summary_long}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Player controls */}
      {!isReadMode && (
        <div className="mt-8 rounded-2xl bg-white p-6 shadow-sm dark:bg-slate-800">
          {/* Speed control */}
          <div className="mb-4 flex items-center justify-center gap-2">
            <Gauge className="h-4 w-4 text-gray-400" />
            <div className="flex gap-1">
              {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                <button
                  key={s}
                  onClick={() => player.setSpeed(s)}
                  className={cn(
                    'rounded-md px-2 py-1 text-xs font-medium transition-colors',
                    player.speed === s
                      ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-300'
                      : 'text-gray-400 hover:text-gray-600'
                  )}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>

          {/* Main controls */}
          <div className="flex items-center justify-center gap-6">
            <button
              onClick={player.previous}
              disabled={player.currentIndex === 0}
              className="p-2 text-gray-600 disabled:opacity-30 dark:text-gray-400"
            >
              <SkipBack className="h-6 w-6" />
            </button>
            <button
              onClick={player.isPaused ? player.resume : player.isPlaying ? player.pause : player.play}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-600 text-white shadow-lg transition-transform hover:scale-105"
            >
              {player.isPlaying && !player.isPaused
                ? <Pause className="h-7 w-7" />
                : <Play className="h-7 w-7 ml-1" />
              }
            </button>
            <button
              onClick={player.next}
              disabled={player.currentIndex >= articles.length - 1}
              className="p-2 text-gray-600 disabled:opacity-30 dark:text-gray-400"
            >
              <SkipForward className="h-6 w-6" />
            </button>
          </div>

          {/* Action buttons */}
          <div className="mt-4 flex justify-center gap-4">
            <button className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700">
              <Bookmark className="h-4 w-4" /> Save
            </button>
            <button className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700">
              <Share2 className="h-4 w-4" /> Share
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
