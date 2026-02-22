import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async () => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const openaiKey = Deno.env.get('OPENAI_API_KEY')
    if (!openaiKey) throw new Error('OPENAI_API_KEY not set')

    // Fetch articles without summaries
    const { data: articles, error: fetchError } = await supabase
      .from('news_articles')
      .select('id, title, source, source_url, category')
      .is('summary_short', null)
      .order('published_at', { ascending: false })
      .limit(20)

    if (fetchError) throw fetchError
    if (!articles?.length) {
      return new Response(JSON.stringify({ success: true, summarized: 0 }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // Process in batches of 5
    let summarized = 0
    for (let i = 0; i < articles.length; i += 5) {
      const batch = articles.slice(i, i + 5)
      const prompt = batch.map((a, idx) =>
        `Article ${idx + 1}:\nTitle: ${a.title}\nSource: ${a.source}\nCategory: ${a.category}\nURL: ${a.source_url}`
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
              content: `You are a news summarizer for a voice briefing app. For each article, generate:
1. summary_short: A concise 2-3 sentence summary suitable for text-to-speech reading (60-80 words). Write in a clear, broadcast-news style.
2. summary_long: A detailed 8-10 sentence deep dive (200-300 words) with context and analysis.

Respond with a JSON array where each object has: article_index (0-based), summary_short, summary_long.
Only return valid JSON, no markdown.`,
            },
            { role: 'user', content: prompt },
          ],
          temperature: 0.3,
        }),
      })

      if (!response.ok) {
        const errText = await response.text()
        console.error('OpenAI error:', errText)
        continue
      }

      const data = await response.json()
      const content = data.choices[0]?.message?.content
      if (!content) continue

      try {
        const summaries = JSON.parse(content)
        for (const summary of summaries) {
          const article = batch[summary.article_index]
          if (!article) continue

          const { error: updateError } = await supabase
            .from('news_articles')
            .update({
              summary_short: summary.summary_short,
              summary_long: summary.summary_long,
            })
            .eq('id', article.id)

          if (!updateError) summarized++
        }
      } catch (parseError) {
        console.error('Failed to parse summaries:', parseError)
      }
    }

    return new Response(
      JSON.stringify({ success: true, summarized }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
