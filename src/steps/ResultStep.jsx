import CopyButton from '../components/CopyButton'

// A generált szövegek megjelenítési konfigurációja
const SECTIONS = [
  {
    group: 'Hosszú szövegek',
    items: [
      { key: 'hosszu_csalad', label: 'Családoknak', badge: 'ingatlan.com' },
      { key: 'hosszu_befekteto', label: 'Befektetőknek', badge: 'ingatlan.com' },
      { key: 'hosszu_fiatal', label: 'Fiataloknak / első lakás', badge: 'ingatlan.com' },
    ],
  },
  {
    group: 'Közösségi média',
    items: [
      { key: 'facebook', label: 'Facebook Marketplace', badge: 'Facebook' },
      { key: 'instagram', label: 'Instagram poszt', badge: 'Instagram' },
    ],
  },
  {
    group: 'Egyéb',
    items: [
      { key: 'hirlevel', label: 'Hírlevél-bekezdés', badge: 'Email' },
    ],
  },
  {
    group: 'Fordítások',
    items: [
      { key: 'angol', label: 'Angol fordítás', badge: 'EN' },
      { key: 'nemet', label: 'Német fordítás', badge: 'DE' },
    ],
  },
]

// 3. lépés: generált szövegek megjelenítése, copy gombokkal
export default function ResultStep({ texts, onRestart }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Kész szövegek</h2>
          <p className="text-sm text-gray-500">8 szöveg, 5 platformra — kattints a Másolás gombra</p>
        </div>
        <button
          onClick={onRestart}
          className="px-4 py-2 border border-gray-300 text-gray-600 rounded-lg text-sm hover:bg-gray-50 transition-colors"
        >
          Új hirdetés
        </button>
      </div>

      {SECTIONS.map(section => (
        <div key={section.group}>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
            {section.group}
          </h3>
          <div className="space-y-3">
            {section.items.map(item => {
              const content = texts[item.key]
              if (!content) return null
              return (
                <div key={item.key} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">{item.label}</span>
                      <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
                        {item.badge}
                      </span>
                    </div>
                    <CopyButton text={content} />
                  </div>
                  <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
                    {content}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      ))}

      <div className="pt-2 pb-4 text-center">
        <button
          onClick={onRestart}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          Új hirdetés generálása
        </button>
      </div>
    </div>
  )
}
