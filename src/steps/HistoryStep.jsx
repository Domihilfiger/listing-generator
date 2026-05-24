import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Egy sor rövid összefoglalója a listában
function ListingRow({ listing, onOpen }) {
  const p = listing.property_data || {}
  const tipus = p.tipus || '—'
  const telepules = [p.telepules, p.varosresz].filter(Boolean).join(', ') || '—'
  const ar = p.ar
    ? `${Number(p.ar).toLocaleString('hu-HU')} ${p.ar_deviza === 'EUR' ? '€' : 'Ft'}`
    : '—'
  const datum = new Date(listing.created_at).toLocaleDateString('hu-HU', {
    year: 'numeric', month: 'short', day: 'numeric',
  })

  return (
    <button
      onClick={() => onOpen(listing)}
      className="w-full text-left p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-300 hover:shadow-sm transition-all"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="text-sm font-medium text-gray-800 capitalize">{tipus}</span>
          {p.tranzakcio && (
            <span className="ml-2 px-1.5 py-0.5 bg-gray-100 text-gray-500 text-xs rounded">
              {p.tranzakcio}
            </span>
          )}
          <p className="text-sm text-gray-500 mt-0.5">{telepules}</p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-medium text-gray-700">{ar}</p>
          <p className="text-xs text-gray-400 mt-0.5">{datum}</p>
        </div>
      </div>
    </button>
  )
}

// Korábbi hirdetések listája, újra megnyithatóak
export default function HistoryStep({ onOpen, onBack }) {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('listings')
        .select('id, created_at, property_data')
        .order('created_at', { ascending: false })
        .limit(50)

      if (error) {
        setError('Nem sikerült betölteni a hirdetéseket.')
      } else {
        setListings(data || [])
      }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Korábbi hirdetések</h2>
          <p className="text-sm text-gray-500">Kattints bármelyikre az újrageneráláshoz</p>
        </div>
        <button
          onClick={onBack}
          className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          ← Vissza
        </button>
      </div>

      {loading && (
        <p className="text-sm text-gray-400 text-center py-8">Betöltés...</p>
      )}

      {error && (
        <p className="text-sm text-red-500 text-center py-8">{error}</p>
      )}

      {!loading && !error && listings.length === 0 && (
        <p className="text-sm text-gray-400 text-center py-8">
          Még nincs mentett hirdetés.
        </p>
      )}

      <div className="space-y-2">
        {listings.map(l => (
          <ListingRow key={l.id} listing={l} onOpen={onOpen} />
        ))}
      </div>
    </div>
  )
}
