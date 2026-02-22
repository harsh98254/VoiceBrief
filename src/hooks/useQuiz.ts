import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { QuizQuestion } from '@/types'

export function useQuiz(sessionId: string | null) {
  const { user } = useAuth()
  const [questions, setQuestions] = useState<QuizQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<{ question_id: string; selected: number; correct: boolean }[]>([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [finished, setFinished] = useState(false)

  const generateQuiz = useCallback(async () => {
    if (!sessionId) return
    setGenerating(true)

    // Call the generate-quiz edge function
    const { data: { session } } = await supabase.auth.getSession()
    await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-quiz`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${session?.access_token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ session_id: sessionId }),
    })

    // Fetch the generated questions
    const { data: sessionData } = await supabase
      .from('briefing_sessions')
      .select('article_ids')
      .eq('id', sessionId)
      .single()

    if (sessionData?.article_ids) {
      const { data } = await supabase
        .from('quiz_questions')
        .select('*')
        .in('article_id', sessionData.article_ids)
        .order('created_at', { ascending: false })
        .limit(5)

      setQuestions(data ?? [])
    }
    setGenerating(false)
  }, [sessionId])

  const fetchExistingQuestions = useCallback(async () => {
    if (!sessionId) return
    setLoading(true)
    const { data: sessionData } = await supabase
      .from('briefing_sessions')
      .select('article_ids')
      .eq('id', sessionId)
      .single()

    if (sessionData?.article_ids) {
      const { data } = await supabase
        .from('quiz_questions')
        .select('*')
        .in('article_id', sessionData.article_ids)
        .order('created_at', { ascending: false })
        .limit(5)

      setQuestions(data ?? [])
    }
    setLoading(false)
  }, [sessionId])

  function answerQuestion(selected: number) {
    const q = questions[currentIndex]
    if (!q) return
    const correct = selected === q.correct_answer
    const newAnswers = [...answers, { question_id: q.id, selected, correct }]
    setAnswers(newAnswers)

    if (currentIndex < questions.length - 1) {
      setTimeout(() => setCurrentIndex((i) => i + 1), 1500)
    } else {
      // Save results
      setFinished(true)
      if (user && sessionId) {
        supabase.from('quiz_results').insert({
          user_id: user.id,
          session_id: sessionId,
          score: newAnswers.filter((a) => a.correct).length,
          total: questions.length,
          answers: newAnswers,
        })
      }
    }
  }

  const score = answers.filter((a) => a.correct).length

  return {
    questions,
    currentIndex,
    answers,
    loading,
    generating,
    finished,
    score,
    generateQuiz,
    fetchExistingQuestions,
    answerQuestion,
  }
}
