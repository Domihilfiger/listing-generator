import { useState } from 'react'
import InputStep from './steps/InputStep'
import ReviewStep from './steps/ReviewStep'
import ResultStep from './steps/ResultStep'
import HistoryStep from './steps/HistoryStep'
import './index.css'

// Lépések: 'input' → 'loading-extract' → 'review' → 'loading-generate' → 'result' | 'history'
export default function App() {
  const [step, setStep] = useState('input')
  const [extractedData, setExtractedData] = useState(null)
  const [generatedTexts, setGeneratedTexts] = useState(null)
  const [sourceType, setSourceType] = useState(null)
  const [error, setError] = useState(null)

  // 1. lépés → 2. lépés: nyers szöveget küldünk az extract API-nak
  async function handleExtract(rawText, type = 'text') {
    setError(null)
    setSourceType(type)
    setStep('loading-extract')
    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: rawText }),
      })
      if (!res.ok) throw new Error(await res.text())
      const data = await res.json()
      setExtractedData(data)
      setStep('review')
    } catch (e) {
      setError('Adatkinyerés sikertelen: ' + e.message)
      setStep('input')
    }
  }

  // 3. lépés → 4. lépés: megerősített adatból generálunk, mentjük Supabase-be
  async function handleGenerate(confirmedData) {
    setError(null)
    setStep('loading-generate')
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: confirmedData, sourceType }),
      })
      if (!res.ok) throw new Error(await res.text())
      const texts = await res.json()
      setGeneratedTexts(texts)
      setStep('result')
    } catch (e) {
      setError('Generálás sikertelen: ' + e.message)
      setStep('review')
    }
  }

  // Korábbi hirdetés újranyitása: betölti az adatait a ReviewStep-be
  function handleReopenListing(listing) {
    setExtractedData(listing.property_data)
    setSourceType('history')
    setGeneratedTexts(null)
    setError(null)
    setStep('review')
  }

  function handleRestart() {
    setStep('input')
    setExtractedData(null)
    setGeneratedTexts(null)
    setSourceType(null)
    setError(null)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-800">
              Ingatlanhirdetés-generátor
            </h1>
            <p className="text-sm text-gray-500">
              Másold be a hirdetés linkjét vagy szövegét — kész szövegeket kapsz 5 platformra
            </p>
          </div>
          {step !== 'history' && (
            <button
              onClick={() => setStep('history')}
              className="px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Előzmények
            </button>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            {error}
          </div>
        )}

        {(step === 'input' || step === 'loading-extract') && (
          <InputStep onSubmit={handleExtract} loading={step === 'loading-extract'} />
        )}

        {(step === 'review' || step === 'loading-generate') && extractedData && (
          <ReviewStep
            data={extractedData}
            onConfirm={handleGenerate}
            onBack={() => setStep('input')}
            loading={step === 'loading-generate'}
          />
        )}

        {step === 'result' && generatedTexts && (
          <ResultStep
            texts={generatedTexts}
            onRestart={handleRestart}
          />
        )}

        {step === 'history' && (
          <HistoryStep
            onOpen={handleReopenListing}
            onBack={() => setStep('input')}
          />
        )}
      </main>
    </div>
  )
}
