// Vercel serverless function: 1. Claude-hívás — nyers szöveg → strukturált JSON
import Anthropic from '@anthropic-ai/sdk'
import { EXTRACT_SYSTEM, extractUserMessage } from '../prompts/extract.js'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { text } = req.body
  if (!text || text.trim().length < 50) {
    return res.status(400).json({ error: 'A szöveg túl rövid vagy hiányzik' })
  }

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: EXTRACT_SYSTEM,
      messages: [
        { role: 'user', content: extractUserMessage(text) },
      ],
    })

    const raw = message.content[0].text.trim()

    // Biztonsági parse: ha mégis markdown kerítésbe csomagolná
    const jsonStr = raw.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim()

    let data
    try {
      data = JSON.parse(jsonStr)
    } catch {
      return res.status(422).json({
        error: 'A modell érvénytelen JSON-t adott vissza',
        raw,
      })
    }

    if (data.nem_hirdetes) {
      return res.status(422).json({
        error: 'A szöveg nem tűnik ingatlanhirdetésnek. Ellenőrizd, hogy a megfelelő tartalmat illesztetted-e be.',
      })
    }

    return res.status(200).json(data)
  } catch (e) {
    return res.status(500).json({ error: 'API hiba: ' + e.message })
  }
}
