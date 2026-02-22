import type { NewsArticle } from '@/types'
import { formatRelativeTime } from '@/lib/utils'
import { getCategoryConfig } from '@/lib/constants'
import { Headphones, BookOpen, Bookmark } from 'lucide-react'

interface NewsCardProps {
  article: NewsArticle
  onPlay?: () => void
  onRead?: () => void
  onBookmark?: () => void
  bookmarked?: boolean
}

export default function NewsCard({ article, onPlay, onRead, onBookmark, bookmarked }: NewsCardProps) {
  const cat = getCategoryConfig(article.category)

  return (
    <div className="group flex gap-4 rounded-xl border border-gray-200 bg-white p-4 transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-800">
      {article.image_url && (
        <img
          src={article.image_url}
          alt=""
          className="h-24 w-24 flex-shrink-0 rounded-lg object-cover"
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="mb-1 flex items-center gap-2">
          <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${cat.color}`}>
            {cat.label}
          </span>
          <span className="text-xs text-gray-400">{article.source}</span>
          <span className="text-xs text-gray-400">{formatRelativeTime(article.published_at)}</span>
        </div>
        <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-gray-900 dark:text-white">
          {article.title}
        </h3>
        {article.summary_short && (
          <p className="mb-2 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
            {article.summary_short}
          </p>
        )}
        <div className="mt-auto flex items-center gap-2">
          <button
            onClick={onPlay}
            className="flex items-center gap-1 rounded-lg bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 hover:bg-primary-100 dark:bg-primary-900/30 dark:text-primary-300"
          >
            <Headphones className="h-3.5 w-3.5" /> Listen
          </button>
          <button
            onClick={onRead}
            className="flex items-center gap-1 rounded-lg bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-100 dark:bg-slate-700 dark:text-gray-300"
          >
            <BookOpen className="h-3.5 w-3.5" /> Read
          </button>
          <button
            onClick={onBookmark}
            className="ml-auto text-gray-400 hover:text-primary-500"
          >
            <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-primary-500 text-primary-500' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  )
}
