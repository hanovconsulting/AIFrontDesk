import { useCallback, useState } from 'react'

const EFFORT_STYLE = {
  Easy:   'bg-[#dcfce7] text-[#15803d]',
  Medium: 'bg-[#fef3c7] text-[#a16207]',
  Hard:   'bg-[#fee2e2] text-[#b91c1c]',
}

const ROI_STYLE = {
  High:   'bg-[#e0f2fe] text-[#0369a1]',
  Medium: 'bg-[#f3e8ff] text-[#7e22ce]',
  Low:    'bg-[#f2ede6] text-[#6f665c]',
}

function Skeleton({ className }) {
  return <div className={`animate-pulse rounded-xl bg-[#e8e0d6] ${className}`} />
}

function TrendPill({ trend, liveData, onSelectForAds }) {
  const pct = Math.max(8, trend.trendScore || 50)
  return (
    <div className="group flex flex-col gap-1.5 rounded-2xl border border-[#e3dacd] bg-white px-4 py-3 shadow-sm transition hover:border-[#0ea5e9]/40 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-bold text-[#171717] leading-tight">{trend.title}</span>
        <span className="shrink-0 text-xs font-black text-[#0ea5e9]">{pct}</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-[#e8e0d6]">
        <div className="h-1.5 rounded-full bg-[#0ea5e9] transition-all duration-700" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-[11px] font-medium leading-4 text-[#82786d]">{trend.description}</p>
      <div className="flex items-center justify-between gap-2 pt-1">
        {liveData && (
          <span className="w-fit rounded-full bg-[#dcfce7] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-[#15803d]">
            Live
          </span>
        )}
        <button
          type="button"
          onClick={() => onSelectForAds({ headline: trend.title, subline: trend.description, cta: 'Book Now' })}
          className="ml-auto rounded-full bg-[#0ea5e9]/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#0284c7] opacity-0 transition hover:bg-[#0ea5e9] hover:text-white group-hover:opacity-100"
        >
          → Ad
        </button>
      </div>
    </div>
  )
}

function IdeaCard({ idea, onSelectForAds }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-2xl border border-[#e3dacd] bg-white shadow-[0_4px_20px_rgba(30,22,12,0.05)] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="w-full px-5 py-4 text-left transition hover:bg-[#fbf7f0]"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="text-2xl shrink-0 mt-0.5">{idea.emoji}</span>
            <div className="min-w-0">
              <h3 className="text-sm font-black text-[#171717] leading-snug">{idea.title}</h3>
              <p className="mt-1 text-xs font-medium text-[#82786d] leading-4">{idea.problem}</p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1.5">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${EFFORT_STYLE[idea.effort] || EFFORT_STYLE.Medium}`}>
              {idea.effort}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${ROI_STYLE[idea.roi] || ROI_STYLE.Medium}`}>
              {idea.roi} ROI
            </span>
          </div>
        </div>
      </button>

      {open && (
        <div className="border-t border-[#f2ede6] px-5 pb-5 pt-4">
          <p className="text-sm font-medium leading-5 text-[#3c3731]">{idea.aiSolution}</p>

          {idea.implementationSteps?.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-black uppercase tracking-[0.14em] text-[#a0978d]">Implementation</p>
              <ol className="flex flex-col gap-1.5">
                {idea.implementationSteps.map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs font-medium text-[#6f665c]">
                    <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#0ea5e9]/10 text-[10px] font-black text-[#0369a1]">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {idea.expectedBenefit && (
            <div className="mt-4 rounded-xl bg-[#f0fdf4] border border-[#a8e7c2] px-4 py-3">
              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-[#15803d]">Expected benefit</p>
              <p className="mt-1 text-sm font-bold text-[#166534]">{idea.expectedBenefit}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => onSelectForAds({
              headline: `${idea.emoji} ${idea.title}`,
              subline: idea.problem,
              cta: 'Book Now',
            })}
            className="mt-4 w-full rounded-full bg-[#171717] py-2 text-xs font-black text-white transition hover:bg-[#0ea5e9]"
          >
            Create Ad from this idea →
          </button>
        </div>
      )}
    </div>
  )
}

export default function BrainstormPage({ bizConfig, brainstorm, onBrainstormChange, onSelectForAds }) {
  const industry = brainstorm?.industry ?? (bizConfig?.industry || 'HVAC')
  const location = brainstorm?.location ?? 'Austin, TX'
  const result = brainstorm?.result ?? null

  const setIndustry = (v) => onBrainstormChange(prev => ({ ...prev, industry: v }))
  const setLocation = (v) => onBrainstormChange(prev => ({ ...prev, location: v }))

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const generate = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/brainstorm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ industry, location }),
      })
      if (!res.ok) throw new Error('Server error')
      const data = await res.json()
      onBrainstormChange(prev => ({ ...prev, result: data }))
    } catch {
      setError('Could not generate brainstorm. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }, [industry, location, onBrainstormChange])

  const INPUT = 'rounded-xl border border-[#e3dacd] bg-white px-3 py-2.5 text-sm text-[#171717] placeholder:text-[#c4bbaf] focus:border-[#0ea5e9] focus:outline-none focus:ring-1 focus:ring-[#0ea5e9]/30 transition'

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">

      {/* Page heading */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">✦</span>
          <h1 className="text-2xl font-black text-[#171717]">AI Brainstorm</h1>
        </div>
        <p className="text-sm font-medium text-[#82786d]">
          Discover AI automation opportunities for your business — grounded in live trend data.
        </p>
      </div>

      {/* Controls */}
      <div className="mb-8 flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase tracking-[0.14em] text-[#a0978d]">Industry</label>
          <input
            type="text"
            value={industry}
            onChange={e => setIndustry(e.target.value)}
            placeholder="e.g. HVAC, Plumbing, Roofing"
            className={`${INPUT} w-48`}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] font-black uppercase tracking-[0.14em] text-[#a0978d]">Location</label>
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="e.g. Austin, TX"
            className={`${INPUT} w-44`}
          />
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="rounded-full bg-[#171717] px-6 py-2.5 text-sm font-black text-white transition hover:bg-[#2a2825] disabled:cursor-wait disabled:opacity-60"
        >
          {loading ? 'Generating…' : 'Generate →'}
        </button>
      </div>

      {error && (
        <div className="mb-6 rounded-2xl border border-[#fca5a5] bg-[#fff5f5] px-5 py-4 text-sm font-medium text-[#b91c1c]">
          {error}
        </div>
      )}

      {/* Skeleton loading */}
      {loading && (
        <div className="flex flex-col gap-8">
          <section>
            <Skeleton className="mb-4 h-4 w-32" />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />)}
            </div>
          </section>
          <section>
            <Skeleton className="mb-4 h-4 w-40" />
            <div className="flex flex-col gap-3">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-20" />)}
            </div>
          </section>
          <section>
            <Skeleton className="mb-4 h-4 w-36" />
            <div className="flex flex-col gap-3">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-14" />)}
            </div>
          </section>
        </div>
      )}

      {/* Results */}
      {!loading && result && (
        <div className="flex flex-col gap-10">

          {/* Trends */}
          <section>
            <div className="mb-4 flex items-center gap-3">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">
                📈 Trending Now
              </p>
              {result.liveData && (
                <span className="rounded-full bg-[#dcfce7] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#15803d]">
                  Apify Live Data
                </span>
              )}
              {!result.liveData && (
                <span className="rounded-full bg-[#f2ede6] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#a0978d]">
                  AI Estimated
                </span>
              )}
              {result.cached && (
                <span className="rounded-full bg-[#e0f2fe] px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#0369a1]">
                  Cached
                </span>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {result.trends?.map((t, i) => (
                <TrendPill key={i} trend={t} liveData={result.liveData} onSelectForAds={onSelectForAds} />
              ))}
            </div>
          </section>

          {/* Ideas */}
          <section>
            <p className="mb-4 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">
              💡 AI Opportunities — click to expand
            </p>
            <div className="flex flex-col gap-3">
              {result.ideas?.map((idea, i) => (
                <IdeaCard key={i} idea={idea} onSelectForAds={onSelectForAds} />
              ))}
            </div>
          </section>

          {/* Local insights */}
          {result.localInsights?.length > 0 && (
            <section>
              <p className="mb-4 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">
                📍 Local Insights — {location}
              </p>
              <div className="rounded-2xl border border-[#e3dacd] bg-white p-5 shadow-[0_4px_20px_rgba(30,22,12,0.05)]">
                <div className="flex flex-col divide-y divide-[#f2ede6]">
                  {result.localInsights.map((item, i) => (
                    <div key={i} className="group flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#171717]">{item.insight}</p>
                        <p className="mt-0.5 text-xs font-medium leading-4 text-[#82786d]">{item.why}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectForAds({ headline: item.insight, subline: item.why, cta: 'Book Now' })}
                        className="shrink-0 rounded-full bg-[#0ea5e9]/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-widest text-[#0284c7] opacity-0 transition hover:bg-[#0ea5e9] hover:text-white group-hover:opacity-100"
                      >
                        → Ad
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </main>
  )
}
