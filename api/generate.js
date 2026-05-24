// Vercel serverless function: 2. Claude-hívás — megerősített adatok → szövegek + mentés Supabase-be
import Anthropic from '@anthropic-ai/sdk'
import { createClient } from '@supabase/supabase-js'
import { GENERATE_SYSTEM, generateUserMessage } from '../prompts/generate.js'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { data, sourceType, sourceUrl } = req.body
  if (!data) {
    return res.status(400).json({ error: 'Hiányzó ingatlanadatok' })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      system: [
        {
          // A system prompt cache-elhető — nem változik hívásról hívásra
          type: 'text',
          text: GENERATE_SYSTEM,
          cache_control: { type: 'ephemeral' },
        },
      ],
      messages: [
        { role: 'user', content: generateUserMessage(data) },
      ],
    })

    const raw = message.content[0].text.trim()

    // Biztonsági parse
    const jsonStr = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()

    let texts
    try {
      texts = JSON.parse(jsonStr)
    } catch {
      return res.status(422).json({
        error: 'A modell érvénytelen JSON-t adott vissza',
        raw,
      })
    }

    // Mentés Supabase-be — nem blokkoló hiba: ha nem sikerül, a szövegek akkor is visszajönnek
    let savedId = null
    try {
      const { data: row } = await supabase
        .from('listings')
        .insert({
          property_data: data,
          generated_texts: texts,
          source_type: sourceType || null,
          source_url: sourceUrl || null,
        })
        .select('id')
        .single()
      savedId = row?.id ?? null
    } catch {
      // mentési hiba nem akadályozza a választ
    }

    return res.status(200).json({ ...texts, _id: savedId })
  } catch (e) {
    return res.status(500).json({ error: 'API hiba: ' + e.message })
  }
}
