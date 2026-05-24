import { useState } from 'react'

// 1. lépés: az ügynök URL-t vagy szöveget másol be
export default function InputStep({ onSubmit, loading }) {
  const [mode, setMode] = useState('url') // 'url' | 'text'
  const [urlValue, setUrlValue] = useState('')
  const [textValue, setTextValue] = useState('')
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    setFetchError(null)

    if (mode === 'text') {
      if (!textValue.trim()) return
      onSubmit(textValue.trim())
      return
    }

    // URL mód: először letöltjük a szöveget, aztán küldjük az extract-nak
    if (!urlValue.trim()) return
    setFetching(true)
    try {
      const res = await fetch('/api/fetch-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlValue.trim() }),
      })
      if (!res.ok) {
        const err = await res.text()
        throw new Error(err)
      }
      const { text } = await res.json()
      onSubmit(text)
    } catch (err) {
      setFetchError(
        'Az URL letöltése nem sikerült. Másold be a hirdetés szövegét kézzel!'
      )
      setMode('text')
    } finally {
      setFetching(false)
    }
  }

  const busy = fetching || loading

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-800 mb-1">
        Hirdetés beküldése
      </h2>
      <p className="text-sm text-gray-500 mb-5">
        Másold be a meglévő hirdetés linkjét, vagy közvetlenül a szövegét.
      </p>

      {/* Mód váltó */}
      <div className="flex gap-2 mb-5">
        <button
          type="button"
          onClick={() => { setMode('url'); setFetchError(null) }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === 'url'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          URL beillesztése
        </button>
        <button
          type="button"
          onClick={() => { setMode('text'); setFetchError(null) }}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
            mode === 'text'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Szöveg beillesztése
        </button>
      </div>

      {fetchError && (
        <div className="mb-4 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm">
          {fetchError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'url' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hirdetés URL-je
            </label>
            <input
              type="url"
              value={urlValue}
              onChange={e => setUrlValue(e.target.value)}
              placeholder="https://ingatlan.com/..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={busy}
            />
            <p className="mt-1 text-xs text-gray-400">
              Egyes oldalak blokkolják az automatikus letöltést — ha nem sikerül, a szöveges módot ajánljuk.
            </p>
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Hirdetés szövege
            </label>
            <textarea
              value={textValue}
              onChange={e => setTextValue(e.target.value)}
              placeholder="Másold ide a hirdetés teljes szövegét..."
              rows={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-y"
              disabled={busy}
            />
          </div>
        )}

        <button
          type="submit"
          disabled={busy || (mode === 'url' ? !urlValue.trim() : !textValue.trim())}
          className="w-full py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {busy ? 'Feldolgozás...' : 'Adatok kinyerése →'}
        </button>
      </form>
    </div>
  )
}
