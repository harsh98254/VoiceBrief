import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useSchedule } from '@/hooks/useSchedule'
import { useNews } from '@/hooks/useNews'
import { supabase } from '@/lib/supabase'
import { estimateDuration } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Radio, Play, X, Sparkles, Clock, Newspaper } from 'lucide-react'

export default function NewsAgentPopup() {
  const { shouldShow, dismiss } = useSchedule()
  const { profile, preferences } = useAuth()
  const { articles } = useNews()
  const navigate = useNavigate()
  const [visible, setVisible] = useState(false)
  const [animateIn, setAnimateIn] = useState(false)

  const summarized = articles.filter((a) => a.summary_short)
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there'

  useEffect(() => {
    if (shouldShow) {
      setVisible(true)
      // Trigger entrance animation after mount
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimateIn(true))
      })
    }
  }, [shouldShow])

  function handleDismiss() {
    setAnimateIn(false)
    setTimeout(() => {
      setVisible(false)
      dismiss()
    }, 300)
  }

  async function handlePlay() {
    if (!profile || !summarized.length) return

    const articleIds = summarized.slice(0, 10).map((a) => a.id)
    const { data: session } = await supabase
      .from('briefing_sessions')
      .insert({ user_id: profile.id, article_ids: articleIds })
      .select()
      .single()

    handleDismiss()
    if (session) {
      navigate(`/briefing/${session.id}`)
    }
  }

  if (!visible) return null

  const scheduleTime = preferences?.schedule_time ?? '08:00'
  const [h, m] = scheduleTime.split(':')
  const hour = parseInt(h)
  const ampm = hour >= 12 ? 'PM' : 'AM'
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour

  return (
    <>
      {/* Backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-[100] bg-black/40 backdrop-blur-sm transition-opacity duration-300',
          animateIn ? 'opacity-100' : 'opacity-0'
        )}
        onClick={handleDismiss}
      />

      {/* Popup */}
      <div
        className={cn(
          'fixed inset-x-4 bottom-4 z-[101] mx-auto max-w-md transform transition-all duration-500 ease-out sm:inset-x-auto sm:bottom-8',
          animateIn ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-8 opacity-0 scale-95'
        )}
      >
        <div className="overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800">
          {/* Agent header with gradient */}
          <div className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-accent-700 px-6 py-5">
            {/* Decorative circles */}
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
            <div className="absolute -bottom-4 right-12 h-16 w-16 rounded-full bg-white/5" />

            <button
              onClick={handleDismiss}
              className="absolute right-3 top-3 rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative flex items-start gap-4">
              {/* Agent avatar */}
              <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-white/20 shadow-lg">
                <Radio className="h-7 w-7 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-yellow-300" />
                  <span className="text-xs font-semibold uppercase tracking-wide text-primary-200">
                    Daily Briefing Ready
                  </span>
                </div>
                <h3 className="mt-1 text-lg font-bold text-white">
                  Hey {firstName}! Your briefing is ready.
                </h3>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="px-6 py-4">
            {/* Stats */}
            <div className="mb-4 flex gap-4">
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Newspaper className="h-4 w-4 text-primary-500" />
                <span>
                  <strong className="text-gray-900 dark:text-white">{summarized.length}</strong> stories
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-4 w-4 text-primary-500" />
                <span>~{estimateDuration(summarized.length)}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-4 w-4 text-accent-500" />
                <span>Scheduled {displayHour}:{m} {ampm}</span>
              </div>
            </div>

            {/* Top headlines preview */}
            {summarized.length > 0 && (
              <div className="mb-4 space-y-2">
                {summarized.slice(0, 3).map((article, i) => (
                  <div
                    key={article.id}
                    className="flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2 dark:bg-slate-700/50"
                  >
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-700 dark:bg-primary-900/50 dark:text-primary-300">
                      {i + 1}
                    </span>
                    <p className="line-clamp-1 text-sm font-medium text-gray-800 dark:text-gray-200">
                      {article.title}
                    </p>
                  </div>
                ))}
                {summarized.length > 3 && (
                  <p className="pl-7 text-xs text-gray-400">
                    +{summarized.length - 3} more stories
                  </p>
                )}
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleDismiss}
                className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-medium text-gray-600 hover:bg-gray-50 dark:border-slate-600 dark:text-gray-400 dark:hover:bg-slate-700"
              >
                Maybe later
              </button>
              <button
                onClick={handlePlay}
                disabled={summarized.length === 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/25 hover:bg-primary-700 disabled:opacity-50"
              >
                <Play className="h-4 w-4 fill-white" />
                Play Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
