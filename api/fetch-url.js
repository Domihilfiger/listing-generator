// Vercel serverless function: URL letöltés + fő szöveg kinyerése
// Best-effort: ha nem sikerül, a frontend szöveges módra vált

import { load } from 'cheerio'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { url } = req.body
  if (!url) {
    return res.status(400).json({ error: 'URL megadása kötelező' })
  }

  // Csak http(s) URL-eket engedünk
  if (!/^https?:\/\//i.test(url)) {
    return res.status(400).json({ error: 'Érvénytelen URL' })
  }

  let html
  try {
    const response = await fetch(url, {
      headers: {
        // Böngészőnek látszunk, de bot-védelmet NEM kerülünk meg szándékosan
        'User-Agent': 'Mozilla/5.0 (compatible; ListingBot/1.0)',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'hu-HU,hu;q=0.9,en;q=0.8',
      },
      signal: AbortSignal.timeout(8000), // 8 mp timeout
    })

    if (!response.ok) {
      return res.status(422).json({
        error: `A weboldal ${response.status} hibával válaszolt`,
      })
    }

    html = await response.text()
  } catch (e) {
    return res.status(422).json({
      error: 'Az URL nem érhető el: ' + e.message,
    })
  }

  // HTML → tiszta szöveg Cheerio-val
  const $ = load(html)

  // Navigáció, fejléc, lábléc, scriptek eltávolítása
  $('nav, header, footer, script, style, noscript, iframe, [role="navigation"]').remove()

  // Ingatlanoldalakon a fő tartalom jellemző szelektorai
  const candidates = [
    '[class*="description"]',
    '[class*="content"]',
    '[class*="listing"]',
    '[class*="property"]',
    'article',
    'main',
    '.details',
    '#details',
  ]

  let text = ''
  for (const sel of candidates) {
    const el = $(sel).first()
    if (el.length && el.text().trim().length > 200) {
      text = el.text()
      break
    }
  }

  // Ha semmi specifikus nem talált, az egész body szövege
  if (!text) {
    text = $('body').text()
  }

  // Whitespace normalizálás
  text = text.replace(/\s+/g, ' ').trim()

  if (text.length < 100) {
    return res.status(422).json({
      error: 'Nem sikerült értelmes szöveget kinyerni az oldalból',
    })
  }

  // Max 8000 karakter (elég az adatkinyeréshez, token-takarékos)
  return res.status(200).json({ text: text.slice(0, 8000) })
}
