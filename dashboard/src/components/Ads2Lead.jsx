import { useEffect, useState } from 'react'

const FORMATS = [
  { id: 'square', label: 'Square', desc: '1080 × 1080', aspect: '1 / 1'  },
  { id: 'story',  label: 'Story',  desc: '1080 × 1920', aspect: '9 / 16' },
  { id: 'banner', label: 'Banner', desc: '1200 × 628',  aspect: '16 / 9' },
]

const THEMES = [
  { id: 'bold',     bg: '#111316', text: '#ffffff', sub: 'rgba(255,255,255,0.55)', accent: '#0ea5e9', accentText: '#ffffff', label: 'Bold Dark'  },
  { id: 'clean',    bg: '#ffffff', text: '#171717', sub: '#6e675f',                accent: '#0ea5e9', accentText: '#ffffff', label: 'Clean'      },
  { id: 'sky',      bg: '#0ea5e9', text: '#ffffff', sub: 'rgba(255,255,255,0.72)', accent: '#ffffff', accentText: '#0ea5e9', label: 'Sky'        },
  { id: 'warm',     bg: '#f7f3ed', text: '#171717', sub: '#82786d',                accent: '#171717', accentText: '#f7f3ed', label: 'Warm'       },
  { id: 'midnight', bg: '#0f172a', text: '#e2e8f0', sub: 'rgba(226,232,240,0.55)', accent: '#38bdf8', accentText: '#0f172a', label: 'Midnight'   },
]

const INPUT = 'w-full resize-none rounded-xl border border-[#e3dacd] bg-[#fbf7f0] px-3 py-2 text-sm text-[#171717] placeholder:text-[#c4bbaf] focus:border-[#0ea5e9] focus:outline-none focus:ring-1 focus:ring-[#0ea5e9]/30 transition'

function Label({ children }) {
  return <p className="mb-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">{children}</p>
}

export default function Ads2Lead({ bizConfig, adsSeed }) {
  const [formatId, setFormatId] = useState('square')
  const [themeId,  setThemeId]  = useState('bold')
  const [headline, setHeadline] = useState('Fast. Local. Reliable.')
  const [subline,  setSubline]  = useState('Book your appointment today — we come to you.')
  const [cta,      setCta]      = useState('Book Now')

  useEffect(() => {
    if (!adsSeed) return
    if (adsSeed.headline) setHeadline(adsSeed.headline)
    if (adsSeed.subline)  setSubline(adsSeed.subline)
    if (adsSeed.cta)      setCta(adsSeed.cta)
  }, [adsSeed])

  const format = FORMATS.find(f => f.id === formatId)
  const theme  = THEMES.find(t => t.id === themeId)
  const brandName = bizConfig?.name || 'AI Front Desk'

  return (
    <div className="flex min-h-[calc(100vh-69px)]">

      {/* ── Sidebar ──────────────────────────────────── */}
      <aside className="flex w-72 shrink-0 flex-col overflow-y-auto border-r border-[#e3dacd] bg-white">

        {/* Format */}
        <div className="border-b border-[#e3dacd] px-5 py-4">
          <Label>Format</Label>
          <div className="grid grid-cols-3 gap-2">
            {FORMATS.map(f => (
              <button
                key={f.id}
                onClick={() => setFormatId(f.id)}
                className={`rounded-xl border px-2 py-2.5 text-center transition ${
                  formatId === f.id
                    ? 'border-[#0ea5e9] bg-[#f0f9ff]'
                    : 'border-[#e3dacd] hover:border-[#bae6fd]'
                }`}
              >
                <div
                  className={`mx-auto mb-2 rounded border-2 ${formatId === f.id ? 'border-[#0ea5e9]' : 'border-[#c4bbaf]'}`}
                  style={{
                    width:  f.id === 'story' ? 12 : f.id === 'banner' ? 28 : 20,
                    height: f.id === 'story' ? 22 : f.id === 'banner' ? 16 : 20,
                  }}
                />
                <p className={`text-[11px] font-black ${formatId === f.id ? 'text-[#0284c7]' : 'text-[#4b443d]'}`}>{f.label}</p>
                <p className="text-[9px] text-[#a0978d]">{f.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Theme */}
        <div className="border-b border-[#e3dacd] px-5 py-4">
          <Label>Theme</Label>
          <div className="flex gap-2">
            {THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => setThemeId(t.id)}
                title={t.label}
                className={`h-8 w-8 rounded-lg border-2 transition hover:scale-105 ${
                  themeId === t.id ? 'border-[#0ea5e9] scale-110' : 'border-transparent'
                }`}
                style={{ background: t.bg }}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-[#a0978d]">{theme.label}</p>
        </div>

        {/* Text */}
        <div className="flex flex-col gap-4 px-5 py-4">
          <div>
            <Label>Headline</Label>
            <textarea rows={2} value={headline} onChange={e => setHeadline(e.target.value)}
              className={INPUT} placeholder="Main headline..." />
          </div>
          <div>
            <Label>Subline</Label>
            <textarea rows={3} value={subline} onChange={e => setSubline(e.target.value)}
              className={INPUT} placeholder="Supporting copy..." />
          </div>
          <div>
            <Label>CTA Button</Label>
            <input type="text" value={cta} onChange={e => setCta(e.target.value)}
              className={INPUT} placeholder="Call to action..." />
          </div>
        </div>

        {/* Export */}
        <div className="mt-auto border-t border-[#e3dacd] px-5 py-4">
          <button className="w-full rounded-full bg-[#0ea5e9] py-2.5 text-sm font-black text-white shadow-[0_8px_24px_rgba(14,165,233,0.28)] transition hover:-translate-y-0.5 hover:bg-[#0284c7]">
            Export ad
          </button>
          <p className="mt-2 text-center text-[10px] text-[#a0978d]">PNG / JPG — coming soon</p>
        </div>
      </aside>

      {/* ── Canvas area ──────────────────────────────── */}
      <main className="flex flex-1 flex-col items-center justify-center gap-5 bg-[#ede9e1] px-10 py-10">
        <div
          className="w-full overflow-hidden rounded-[24px] shadow-[0_40px_100px_rgba(20,16,12,0.22)]"
          style={{
            maxWidth: formatId === 'story' ? 280 : formatId === 'banner' ? 580 : 420,
            aspectRatio: format.aspect,
            background: theme.bg,
          }}
        >
          <div className="flex h-full flex-col p-[7%]">

            {/* Brand bar */}
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-[0.16em]" style={{ color: theme.sub }}>
                {brandName}
              </span>
              <span
                className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-black"
                style={{ background: theme.accent, color: theme.accentText }}
              >
                {brandName[0]}
              </span>
            </div>

            {/* Main copy */}
            <div className="flex flex-1 flex-col justify-center gap-3">
              {headline && (
                <h2
                  className="font-black leading-tight"
                  style={{
                    color: theme.text,
                    fontSize: formatId === 'banner' ? 'clamp(14px, 3.2vw, 22px)' : 'clamp(16px, 4vw, 26px)',
                  }}
                >
                  {headline}
                </h2>
              )}
              {subline && (
                <p
                  className="font-medium leading-5"
                  style={{
                    color: theme.sub,
                    fontSize: formatId === 'banner' ? 'clamp(10px, 1.6vw, 13px)' : 'clamp(11px, 2vw, 13px)',
                  }}
                >
                  {subline}
                </p>
              )}
            </div>

            {/* CTA */}
            {cta && (
              <div>
                <span
                  className="inline-flex items-center rounded-full px-4 py-2 text-xs font-black"
                  style={{ background: theme.accent, color: theme.accentText }}
                >
                  {cta} →
                </span>
              </div>
            )}
          </div>
        </div>

        <p className="text-[11px] font-medium text-[#a0978d]">
          {format.label} · {format.desc} · {theme.label}
        </p>
      </main>
    </div>
  )
}
