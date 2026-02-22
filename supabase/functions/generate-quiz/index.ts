import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const openaiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiKey) throw new Error('OPENAI_API_KEY not set')

    const { session_id } = await req.json()
    if (!session_id) throw new Error('session_id required')

    // Get session articles
    const { data: session } = await supabase
      .from('briefing_sessions')
      .select('article_ids')
      .eq('id', session_id)
      .single()

    if (!session?.article_ids?.length) {
      throw new Error('No articles found for session')
    }

    const { data: articles } = await supabase
      .from('news_articles')
      .select('id, title, summary_short, summary_long, category, source')
      .in('id', session.article_ids)

    if (!articles?.length) throw new Error('Articles not found')

    const prompt = articles.map((a, i) =>
      `Article ${i + 1} (ID: ${a.id}):\nTitle: ${a.title}\nSummary: ${a.summary_short || a.title}\nCategory: ${a.category}`
    ).join('\n\n')

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `Generate 5 multiple-choice quiz questions based on the news articles provided. Each question should test comprehension of the key facts.

For each question, provide:
- article_id: the UUID of the article the question is about
- question: a clear question about the article
- options: exactly 4 answer options as a string array
- correct_answer: index (0-3) of the correct option
- explanation: 1-2 sentence explanation of the correct answer

Respond with a JSON array. Only return valid JSON, no markdown.`,
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.5,
      }),
    })

    if (!response.ok) throw new Error('OpenAI API error')

    const data = await response.json()
    const content = data.choices[0]?.message?.content
    if (!content) throw new Error('No response from OpenAI')

    const questions = JSON.parse(content)
    const rows = questions.map((q: { article_id: string; question: string; options: string[]; correct_answer: number; explanation: string }) => ({
      article_id: q.article_id,
      question: q.question,
      options: q.options,
      correct_answer: q.correct_answer,
      explanation: q.explanation,
    }))

    const { error: insertError } = await supabase
      .from('quiz_questions')
      .insert(rows)

    if (insertError) throw insertError

    return new Response(
      JSON.stringify({ success: true, questions: rows.length }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
