import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useQuiz } from '@/hooks/useQuiz'
import { usePlayer } from '@/contexts/PlayerContext'
import QuizCard from '@/components/QuizCard'
import { supabase } from '@/lib/supabase'
import { Brain, Trophy, ArrowRight, RotateCcw } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function Quiz() {
  const { user } = useAuth()
  const { sessionId } = usePlayer()
  const navigate = useNavigate()
  const [latestSession, setLatestSession] = useState<string | null>(sessionId)
  const [started, setStarted] = useState(false)

  const quiz = useQuiz(latestSession)

  useEffect(() => {
    if (!latestSession && user) {
      // Find most recent session
      supabase
        .from('briefing_sessions')
        .select('id')
        .eq('user_id', user.id)
        .order('started_at', { ascending: false })
        .limit(1)
        .single()
        .then(({ data }) => {
          if (data) setLatestSession(data.id)
        })
    }
  }, [user, latestSession])

  async function handleStart() {
    setStarted(true)
    await quiz.fetchExistingQuestions()
    if (quiz.questions.length === 0) {
      await quiz.generateQuiz()
    }
  }

  // Pre-quiz prompt
  if (!started) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent-100 dark:bg-accent-900/30">
          <Brain className="h-10 w-10 text-accent-600" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">
          Ready to test your knowledge?
        </h1>
        <p className="mt-2 text-center text-gray-500 dark:text-gray-400">
          Answer 5 questions based on today's briefing.
          <br />You have 15 seconds per question.
        </p>
        {latestSession ? (
          <button
            onClick={handleStart}
            className="mt-8 flex items-center gap-2 rounded-xl bg-accent-600 px-8 py-3 font-semibold text-white hover:bg-accent-700"
          >
            Start Quiz <ArrowRight className="h-5 w-5" />
          </button>
        ) : (
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-400">
              Listen to a briefing first to unlock the quiz.
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="mt-3 text-sm font-medium text-primary-600 hover:text-primary-500"
            >
              Go to Home
            </button>
          </div>
        )}
      </div>
    )
  }

  // Loading / generating
  if (quiz.loading || quiz.generating) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-accent-500 border-t-transparent" />
        <p className="mt-4 text-sm text-gray-500">
          {quiz.generating ? 'Generating quiz questions...' : 'Loading quiz...'}
        </p>
      </div>
    )
  }

  // No questions available
  if (quiz.questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <Brain className="h-12 w-12 text-gray-300" />
        <p className="mt-4 text-gray-500">No quiz questions available. Try listening to a briefing first.</p>
        <button
          onClick={() => navigate('/dashboard')}
          className="mt-4 text-sm font-medium text-primary-600"
        >
          Go to Home
        </button>
      </div>
    )
  }

  // Quiz finished
  if (quiz.finished) {
    const pct = Math.round((quiz.score / quiz.questions.length) * 100)
    return (
      <div className="mx-auto max-w-md py-12">
        <div className="text-center">
          <div className={cn(
            'mx-auto flex h-20 w-20 items-center justify-center rounded-full',
            pct >= 80 ? 'bg-success-100 dark:bg-success-900/30' : pct >= 50 ? 'bg-warning-100 dark:bg-warning-900/30' : 'bg-error-100 dark:bg-error-900/30'
          )}>
            <Trophy className={cn(
              'h-10 w-10',
              pct >= 80 ? 'text-success-600' : pct >= 50 ? 'text-warning-600' : 'text-error-600'
            )} />
          </div>
          <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-white">
            {pct >= 80 ? 'Excellent!' : pct >= 50 ? 'Good job!' : 'Keep learning!'}
          </h2>
          <p className="mt-1 text-4xl font-bold text-primary-600">
            {quiz.score}/{quiz.questions.length}
          </p>
          <p className="mt-1 text-sm text-gray-500">{pct}% correct</p>
        </div>

        {/* Answer breakdown */}
        <div className="mt-8 space-y-2">
          {quiz.answers.map((a, i) => (
            <div key={i} className={cn(
              'flex items-center gap-3 rounded-lg p-3 text-sm',
              a.correct
                ? 'bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-300'
                : 'bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-300'
            )}>
              {a.correct ? '✓' : '✗'} Question {i + 1}
            </div>
          ))}
        </div>

        <div className="mt-8 flex gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex-1 rounded-lg border border-gray-300 py-2.5 text-sm font-medium text-gray-700 dark:border-slate-600 dark:text-gray-300"
          >
            Home
          </button>
          <button
            onClick={() => { setStarted(false) }}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent-600 py-2.5 text-sm font-medium text-white"
          >
            <RotateCcw className="h-4 w-4" /> Try Again
          </button>
        </div>
      </div>
    )
  }

  // Active quiz
  const currentQ = quiz.questions[quiz.currentIndex]
  const currentAnswer = quiz.answers[quiz.currentIndex]

  return (
    <div className="mx-auto max-w-md py-6">
      {/* Progress dots */}
      <div className="mb-8 flex justify-center gap-2">
        {quiz.questions.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-2 w-2 rounded-full transition-colors',
              i === quiz.currentIndex ? 'bg-accent-600 w-6' : i < quiz.currentIndex
                ? quiz.answers[i]?.correct ? 'bg-success-500' : 'bg-error-500'
                : 'bg-gray-300 dark:bg-slate-600'
            )}
          />
        ))}
      </div>

      <QuizCard
        question={currentQ}
        onAnswer={quiz.answerQuestion}
        answered={currentAnswer}
      />
    </div>
  )
}
