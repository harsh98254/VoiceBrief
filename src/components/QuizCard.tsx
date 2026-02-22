import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'
import type { QuizQuestion } from '@/types'
import { CheckCircle, XCircle, Timer } from 'lucide-react'

interface QuizCardProps {
  question: QuizQuestion
  onAnswer: (selected: number) => void
  answered?: { selected: number; correct: boolean }
}

export default function QuizCard({ question, onAnswer, answered }: QuizCardProps) {
  const [timer, setTimer] = useState(15)

  useEffect(() => {
    if (answered) return
    setTimer(15)
    const interval = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          clearInterval(interval)
          onAnswer(-1) // time's up
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [question.id]) // eslint-disable-line react-hooks/exhaustive-deps

  const options = question.options as string[]

  return (
    <div className="space-y-6">
      {/* Timer */}
      {!answered && (
        <div className="flex items-center justify-center gap-2">
          <Timer className={cn('h-4 w-4', timer <= 5 ? 'text-error-500' : 'text-gray-400')} />
          <span className={cn('text-sm font-medium', timer <= 5 ? 'text-error-500' : 'text-gray-500')}>
            {timer}s
          </span>
        </div>
      )}

      <h3 className="text-center text-lg font-semibold text-gray-900 dark:text-white">
        {question.question}
      </h3>

      <div className="space-y-3">
        {options.map((option, i) => {
          const isSelected = answered?.selected === i
          const isCorrect = i === question.correct_answer

          return (
            <button
              key={i}
              onClick={() => !answered && onAnswer(i)}
              disabled={!!answered}
              className={cn(
                'flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-medium transition-all',
                answered
                  ? isCorrect
                    ? 'border-success-500 bg-success-50 text-success-700 dark:bg-success-500/10 dark:text-success-300'
                    : isSelected
                      ? 'border-error-500 bg-error-50 text-error-700 dark:bg-error-500/10 dark:text-error-300'
                      : 'border-gray-200 text-gray-400 dark:border-slate-700'
                  : 'border-gray-200 text-gray-700 hover:border-primary-300 hover:bg-primary-50 dark:border-slate-700 dark:text-gray-300 dark:hover:border-primary-600'
              )}
            >
              <span className={cn(
                'flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold',
                answered && isCorrect
                  ? 'bg-success-500 text-white'
                  : answered && isSelected
                    ? 'bg-error-500 text-white'
                    : 'bg-gray-100 text-gray-500 dark:bg-slate-700'
              )}>
                {answered ? (
                  isCorrect ? <CheckCircle className="h-4 w-4" /> : isSelected ? <XCircle className="h-4 w-4" /> : String.fromCharCode(65 + i)
                ) : String.fromCharCode(65 + i)}
              </span>
              {option}
            </button>
          )
        })}
      </div>

      {answered && question.explanation && (
        <div className="rounded-lg bg-primary-50 p-4 text-sm text-primary-800 dark:bg-primary-900/20 dark:text-primary-200">
          {question.explanation}
        </div>
      )}
    </div>
  )
}
