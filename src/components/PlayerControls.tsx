import { usePlayer } from '@/contexts/PlayerContext'
import { cn } from '@/lib/utils'
import { getCategoryConfig } from '@/lib/constants'
import { Play, Pause, SkipForward, SkipBack, X } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PlayerControls() {
  const { articles, currentIndex, isPlaying, isPaused, pause, resume, play, next, previous, stop, sessionId } = usePlayer()

  if (!isPlaying && !isPaused) return null

  const article = articles[currentIndex]
  if (!article) return null
  const cat = getCategoryConfig(article.category)

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white/95 backdrop-blur dark:border-slate-700 dark:bg-slate-900/95">
      {/* Progress bar */}
      <div className="h-1 bg-gray-200 dark:bg-slate-700">
        <div
          className="h-full bg-primary-600 transition-all"
          style={{ width: `${((currentIndex + 1) / articles.length) * 100}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <Link
          to={`/briefing/${sessionId}`}
          className="min-w-0 flex-1"
        >
          <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
            {article.title}
          </p>
          <div className="flex items-center gap-2">
            <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium', cat.color)}>
              {cat.label}
            </span>
            <span className="text-xs text-gray-400">
              {currentIndex + 1} of {articles.length}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <button onClick={previous} disabled={currentIndex === 0} className="p-1 text-gray-600 disabled:opacity-30 dark:text-gray-400">
            <SkipBack className="h-5 w-5" />
          </button>
          <button
            onClick={isPaused ? resume : isPlaying ? pause : play}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-600 text-white"
          >
            {isPlaying && !isPaused ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
          </button>
          <button onClick={next} disabled={currentIndex >= articles.length - 1} className="p-1 text-gray-600 disabled:opacity-30 dark:text-gray-400">
            <SkipForward className="h-5 w-5" />
          </button>
          <button onClick={stop} className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
