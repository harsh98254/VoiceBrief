import { createContext, useContext, useState, useCallback, useRef, type ReactNode } from 'react'
import type { NewsArticle } from '@/types'
import { tts } from '@/lib/tts'

interface PlayerContextType {
  articles: NewsArticle[]
  currentIndex: number
  isPlaying: boolean
  isPaused: boolean
  sessionId: string | null
  startBriefing: (articles: NewsArticle[], sessionId: string) => void
  play: () => void
  pause: () => void
  resume: () => void
  next: () => void
  previous: () => void
  stop: () => void
  setSpeed: (speed: number) => void
  speed: number
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined)

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [speed, setSpeedState] = useState(1.0)
  const indexRef = useRef(0)

  const playArticle = useCallback((article: NewsArticle) => {
    const text = article.summary_short
      ? `${article.title}. ${article.summary_short}`
      : article.title
    tts.onEnd = () => {
      const nextIdx = indexRef.current + 1
      if (nextIdx < articles.length) {
        indexRef.current = nextIdx
        setCurrentIndex(nextIdx)
        const nextText = articles[nextIdx].summary_short
          ? `${articles[nextIdx].title}. ${articles[nextIdx].summary_short}`
          : articles[nextIdx].title
        tts.speak(nextText)
      } else {
        setIsPlaying(false)
        setIsPaused(false)
      }
    }
    tts.speak(text)
    setIsPlaying(true)
    setIsPaused(false)
  }, [articles])

  function startBriefing(newArticles: NewsArticle[], newSessionId: string) {
    tts.stop()
    setArticles(newArticles)
    setCurrentIndex(0)
    indexRef.current = 0
    setSessionId(newSessionId)
    if (newArticles.length > 0) {
      // Need to setup onEnd for auto-advance
      tts.onEnd = () => {
        const nextIdx = indexRef.current + 1
        if (nextIdx < newArticles.length) {
          indexRef.current = nextIdx
          setCurrentIndex(nextIdx)
          const a = newArticles[nextIdx]
          const text = a.summary_short ? `${a.title}. ${a.summary_short}` : a.title
          tts.speak(text)
        } else {
          setIsPlaying(false)
          setIsPaused(false)
        }
      }
      const a = newArticles[0]
      tts.speak(a.summary_short ? `${a.title}. ${a.summary_short}` : a.title)
      setIsPlaying(true)
      setIsPaused(false)
    }
  }

  function play() {
    if (articles.length > 0) {
      playArticle(articles[currentIndex])
    }
  }

  function pause() {
    tts.pause()
    setIsPaused(true)
  }

  function resume() {
    tts.resume()
    setIsPaused(false)
  }

  function next() {
    if (currentIndex < articles.length - 1) {
      const nextIdx = currentIndex + 1
      indexRef.current = nextIdx
      setCurrentIndex(nextIdx)
      playArticle(articles[nextIdx])
    }
  }

  function previous() {
    if (currentIndex > 0) {
      const prevIdx = currentIndex - 1
      indexRef.current = prevIdx
      setCurrentIndex(prevIdx)
      playArticle(articles[prevIdx])
    }
  }

  function stop() {
    tts.stop()
    setIsPlaying(false)
    setIsPaused(false)
  }

  function setSpeed(newSpeed: number) {
    setSpeedState(newSpeed)
    tts.setRate(newSpeed)
  }

  return (
    <PlayerContext.Provider
      value={{
        articles,
        currentIndex,
        isPlaying,
        isPaused,
        sessionId,
        startBriefing,
        play,
        pause,
        resume,
        next,
        previous,
        stop,
        setSpeed,
        speed,
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayer() {
  const ctx = useContext(PlayerContext)
  if (!ctx) throw new Error('usePlayer must be used within PlayerProvider')
  return ctx
}
