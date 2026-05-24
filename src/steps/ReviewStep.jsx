import { useState } from 'react'

// Mező konfiguráció: kulcs, label, típus, opciók (ha select)
const FIELDS = [
  { key: 'tipus', label: 'Ingatlan típusa', type: 'select',
    options: ['lakás', 'ház', 'telek', 'üzlethelyiség', 'nyaraló', 'egyéb'] },
  { key: 'tranzakcio', label: 'Tranzakció', type: 'select',
    options: ['eladó', 'kiadó'] },
  { key: 'telepules', label: 'Település', type: 'text' },
  { key: 'varosresz', label: 'Kerület / városrész', type: 'text' },
  { key: 'alapterulet_m2', label: 'Alapterület (m²)', type: 'number' },
  { key: 'szobaszam', label: 'Szobaszám', type: 'number' },
  { key: 'felszoba', label: 'Félszoba', type: 'number' },
  { key: 'emelet', label: 'Emelet', type: 'text' },
  { key: 'epites_eve', label: 'Építés éve', type: 'number' },
  { key: 'allapot', label: 'Állapot', type: 'select',
    options: ['új', 'újszerű', 'felújított', 'jó', 'felújítandó'] },
  { key: 'ar', label: 'Ár', type: 'number' },
  { key: 'ar_deviza', label: 'Deviza', type: 'select',
    options: ['HUF', 'EUR'] },
  { key: 'futes', label: 'Fűtés', type: 'text' },
]

// 2. lépés: a kinyert adatok ellenőrzése és szerkesztése
export default function ReviewStep({ data, onConfirm, onBack, loading }) {
  const [fields, setFields] = useState(() => {
    // Minden mezőt stringre konvertálunk a form kezeléshez
    const init = {}
    FIELDS.forEach(f => {
      const val = data[f.key]
      init[f.key] = val !== null && val !== undefined ? String(val) : ''
    })
    return init
  })
  const [jellemzok, setJellemzok] = useState(
    Array.isArray(data.jellemzok) ? data.jellemzok.join(', ') : ''
  )

  function handleChange(key, value) {
    setFields(prev => ({ ...prev, [key]: value }))
  }

  function handleConfirm() {
    // Visszaalakítjuk a megfelelő típusokra
    const confirmed = {}
    FIELDS.forEach(f => {
      const v = fields[f.key].trim()
      if (!v) {
        confirmed[f.key] = null
        return
      }
      if (f.type === 'number') {
        confirmed[f.key] = Number(v) || null
      } else {
        confirmed[f.key] = v
      }
    })
    confirmed.jellemzok = jellemzok
      .split(',')
      .map(s => s.trim())
      .filter(Boolean)
    onConfirm(confirmed)
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-800 mb-1">
        Ellenőrizd a kinyert adatokat
      </h2>
      <p className="text-sm text-gray-500 mb-6">
        Javítsd vagy egészítsd ki a mezőket — a generálás ebből az adatból indul.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {FIELDS.map(f => (
          <div key={f.key}>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              {f.label}
            </label>
            {f.type === 'select' ? (
              <select
                value={fields[f.key]}
                onChange={e => handleChange(f.key, e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              >
                <option value="">— nincs adat —</option>
                {f.options.map(o => (
                  <option key={o} value={o}>{o}</option>
                ))}
              </select>
            ) : (
              <input
                type={f.type}
                value={fields[f.key]}
                onChange={e => handleChange(f.key, e.target.value)}
                placeholder="nincs adat"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              />
            )}
          </div>
        ))}
      </div>

      {/* Jellemzők — vesszővel elválasztva */}
      <div className="mb-6">
        <label className="block text-xs font-medium text-gray-600 mb-1">
          Kiemelendő jellemzők (vesszővel elválasztva)
        </label>
        <input
          type="text"
          value={jellemzok}
          onChange={e => setJellemzok(e.target.value)}
          placeholder="pl. erkély, garázs, panoráma, kert"
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          disabled={loading}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className="px-4 py-2.5 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          ← Vissza
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={loading}
          className="flex-1 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Szövegek generálása...' : 'Szövegek generálása →'}
        </button>
      </div>
    </div>
  )
}
