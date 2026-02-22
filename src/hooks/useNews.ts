import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { NewsArticle, NewsCategory } from '@/types'

export function useNews(filterCategory?: NewsCategory | 'all') {
  const { preferences } = useAuth()
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [loading, setLoading] = useState(true)

  const fetchArticles = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('news_articles')
      .select('*')
      .order('published_at', { ascending: false })
      .limit(50)

    if (filterCategory && filterCategory !== 'all') {
      query = query.eq('category', filterCategory)
    } else if (preferences?.categories?.length) {
      query = query.in('category', preferences.categories)
    }

    const { data } = await query
    setArticles(data ?? [])
    setLoading(false)
  }, [preferences?.categories, filterCategory])

  useEffect(() => {
    fetchArticles()
  }, [fetchArticles])

  return { articles, loading, refetch: fetchArticles }
}
