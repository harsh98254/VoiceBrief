import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const RSS_FEEDS: { url: string; source: string; category: string }[] = [
  { url: 'https://feeds.bbci.co.uk/news/world/rss.xml', source: 'BBC News', category: 'world' },
  { url: 'https://feeds.bbci.co.uk/news/politics/rss.xml', source: 'BBC News', category: 'politics' },
  { url: 'https://feeds.bbci.co.uk/news/business/rss.xml', source: 'BBC News', category: 'business' },
  { url: 'https://feeds.bbci.co.uk/news/technology/rss.xml', source: 'BBC News', category: 'technology' },
  { url: 'https://feeds.bbci.co.uk/news/science_and_environment/rss.xml', source: 'BBC News', category: 'science' },
  { url: 'https://feeds.bbci.co.uk/news/health/rss.xml', source: 'BBC News', category: 'health' },
  { url: 'https://feeds.bbci.co.uk/sport/rss.xml', source: 'BBC Sport', category: 'sports' },
  { url: 'https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml', source: 'BBC News', category: 'entertainment' },
  { url: 'https://feeds.feedburner.com/TechCrunch/', source: 'TechCrunch', category: 'technology' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', source: 'NY Times', category: 'world' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml', source: 'NY Times', category: 'science' },
  { url: 'https://rss.nytimes.com/services/xml/rss/nyt/Environment.xml', source: 'NY Times', category: 'environment' },
]

interface ParsedItem {
  title: string
  source: string
  source_url: string
  category: string
  image_url: string | null
  published_at: string
}

function parseRSS(xml: string, source: string, category: string): ParsedItem[] {
  const items: ParsedItem[] = []
  const itemRegex = /<item>([\s\S]*?)<\/item>/g
  let match

  while ((match = itemRegex.exec(xml)) !== null) {
    const content = match[1]
    const title = content.match(/<title><!\[CDATA\[(.*?)\]\]>|<title>(.*?)<\/title>/)?.[1] || content.match(/<title>(.*?)<\/title>/)?.[1] || ''
    const link = content.match(/<link>(.*?)<\/link>/)?.[1] || ''
    const pubDate = content.match(/<pubDate>(.*?)<\/pubDate>/)?.[1] || new Date().toISOString()
    const mediaUrl = content.match(/<media:thumbnail[^>]*url="([^"]+)"/)?.[1]
      || content.match(/<enclosure[^>]*url="([^"]+)"/)?.[1]
      || null

    if (title.trim()) {
      items.push({
        title: title.trim().replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"'),
        source,
        source_url: link.trim(),
        category,
        image_url: mediaUrl,
        published_at: new Date(pubDate).toISOString(),
      })
    }
  }

  return items
}

function similarity(a: string, b: string): number {
  const setA = new Set(a.toLowerCase().split(/\s+/))
  const setB = new Set(b.toLowerCase().split(/\s+/))
  const intersection = new Set([...setA].filter((x) => setB.has(x)))
  return intersection.size / Math.max(setA.size, setB.size)
}

Deno.serve(async (req) => {
  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const allItems: ParsedItem[] = []

    for (const feed of RSS_FEEDS) {
      try {
        const resp = await fetch(feed.url, {
          headers: { 'User-Agent': 'VoiceBrief/1.0' },
        })
        if (!resp.ok) continue
        const xml = await resp.text()
        const items = parseRSS(xml, feed.source, feed.category)
        allItems.push(...items.slice(0, 10)) // top 10 per feed
      } catch {
        // Skip failed feeds
      }
    }

    // Deduplicate by title similarity
    const unique: ParsedItem[] = []
    for (const item of allItems) {
      const isDuplicate = unique.some((u) => similarity(u.title, item.title) > 0.7)
      if (!isDuplicate) unique.push(item)
    }

    if (unique.length > 0) {
      const { error } = await supabase
        .from('news_articles')
        .upsert(
          unique.map((item) => ({
            title: item.title,
            source: item.source,
            source_url: item.source_url,
            category: item.category,
            image_url: item.image_url,
            published_at: item.published_at,
          })),
          { onConflict: 'source_url' }
        )

      if (error) throw error
    }

    return new Response(
      JSON.stringify({ success: true, fetched: allItems.length, stored: unique.length }),
      { headers: { 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    )
  }
})
