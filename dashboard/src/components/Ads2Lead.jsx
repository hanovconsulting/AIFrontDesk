import { useCallback, useEffect, useRef, useState } from 'react'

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

const RESOLUTIONS = ['480p', '720p', '1080p']

const INPUT = 'w-full resize-none rounded-xl border border-[#e3dacd] bg-[#fbf7f0] px-3 py-2 text-sm text-[#171717] placeholder:text-[#c4bbaf] focus:border-[#0ea5e9] focus:outline-none focus:ring-1 focus:ring-[#0ea5e9]/30 transition'

// Progress targets per status — we ease toward these, never past
const STATUS_TARGET = { waiting: 12, queuing: 28, generating: 88 }
const STATUS_LABEL  = { waiting: 'Queued', queuing: 'In queue', generating: 'Generating video…', success: 'Done', fail: 'Failed' }

function Label({ children }) {
  return <p className="mb-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">{children}</p>
}

function FrameUpload({ label, preview, onSelect, onClear }) {
  const ref = useRef(null)
  const [dragging, setDragging] = useState(false)
  return (
    <div className="flex-1 min-w-0">
      <p className="mb-1 text-[9px] font-black uppercase tracking-[0.14em] text-[#c4bbaf]">{label}</p>
      <div
        onClick={() => ref.current?.click()}
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => {
          e.preventDefault(); setDragging(false)
          const f = e.dataTransfer.files[0]
          if (f?.type.startsWith('image/')) onSelect(f)
        }}
        className={`relative flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed transition
          ${dragging ? 'border-[#0ea5e9] bg-[#f0f9ff]' : 'border-[#e3dacd] bg-[#fbf7f0] hover:border-[#0ea5e9]/50'}
          ${preview ? 'p-1' : 'py-4'}`}
      >
        {preview ? (
          <img src={preview} alt={label} className="h-20 w-full rounded-lg object-cover" />
        ) : (
          <>
            <svg className="mb-1 h-5 w-5 text-[#c4bbaf]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909" />
            </svg>
            <p className="text-[10px] font-bold text-[#a0978d]">Drop or click</p>
          </>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" className="hidden"
        onChange={e => { const f = e.target.files[0]; if (f) onSelect(f) }} />
      {preview && (
        <button type="button" onClick={onClear}
          className="mt-1 w-full text-center text-[9px] font-bold text-[#c4bbaf] hover:text-[#b91c1c] transition">
          Remove
        </button>
      )}
    </div>
  )
}

function CookingView({ status, progress, firstPreview, lastPreview, videoUrl, onReset }) {
  const isDone   = status === 'success'
  const isFailed = status === 'fail'

  if (isDone && videoUrl) {
    return (
      <div className="flex w-full max-w-[340px] flex-col items-center gap-4">
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-black text-[#171717]">Cooked</span>
            <span className="rounded-full bg-[#dcfce7] px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-[#15803d]">
              Seedance 2
            </span>
          </div>
          <button type="button" onClick={onReset}
            className="text-[10px] font-bold text-[#a0978d] hover:text-[#171717] transition">
            New video
          </button>
        </div>
        <div className="w-full overflow-hidden rounded-[20px] shadow-[0_32px_80px_rgba(20,16,12,0.28)]">
          <video
            src={videoUrl}
            controls
            autoPlay
            loop
            playsInline
            className="w-full object-cover"
          />
        </div>
        <a href={videoUrl} download
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171717] py-2.5 text-xs font-black text-white transition hover:bg-[#0ea5e9]">
          Download video
        </a>
      </div>
    )
  }

  return (
    <div className="flex w-full max-w-[340px] flex-col items-center gap-6">
      {/* Frame previews */}
      {(firstPreview || lastPreview) && (
        <div className="flex w-full gap-3">
          {firstPreview && (
            <div className="flex-1 overflow-hidden rounded-xl shadow-md">
              <img src={firstPreview} alt="First frame" className="h-24 w-full object-cover opacity-60" />
              <p className="bg-[#111316] py-1 text-center text-[9px] font-black uppercase tracking-widest text-[#6f665c]">Start</p>
            </div>
          )}
          {lastPreview && (
            <div className="flex-1 overflow-hidden rounded-xl shadow-md">
              <img src={lastPreview} alt="Last frame" className="h-24 w-full object-cover opacity-60" />
              <p className="bg-[#111316] py-1 text-center text-[9px] font-black uppercase tracking-widest text-[#6f665c]">End</p>
            </div>
          )}
        </div>
      )}

      {/* Progress card */}
      <div className="w-full rounded-[24px] bg-[#111316] px-8 py-10 shadow-[0_40px_100px_rgba(0,0,0,0.32)]">
        {isFailed ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <span className="text-4xl">✕</span>
            <p className="text-sm font-black text-[#fca5a5]">Generation failed</p>
            <button type="button" onClick={onReset}
              className="mt-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20 transition">
              Try again
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-5">
            {/* Percentage */}
            <div className="relative flex items-center justify-center">
              <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" fill="none" stroke="#1e293b" strokeWidth="8" />
                <circle
                  cx="50" cy="50" r="44" fill="none"
                  stroke="#0ea5e9" strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 44}`}
                  strokeDashoffset={`${2 * Math.PI * 44 * (1 - progress / 100)}`}
                  style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                />
              </svg>
              <span className="absolute text-2xl font-black text-white">{Math.round(progress)}%</span>
            </div>

            {/* Status */}
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm font-black text-white">{STATUS_LABEL[status] || 'Processing…'}</p>
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <span key={i} className="h-1.5 w-1.5 rounded-full bg-[#0ea5e9]"
                    style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                ))}
              </div>
            </div>

            {/* Linear progress bar */}
            <div className="w-full rounded-full bg-[#1e293b] h-1.5">
              <div
                className="h-1.5 rounded-full bg-[#0ea5e9]"
                style={{ width: `${progress}%`, transition: 'width 0.6s ease' }}
              />
            </div>

            <p className="text-[10px] font-medium text-[#475569]">
              Powered by Seedance 2 · this may take 30–60s
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Ads2Lead({ bizConfig, adsSeed }) {
  // Ad canvas
  const [formatId, setFormatId] = useState('square')
  const [themeId,  setThemeId]  = useState('bold')
  const [headline, setHeadline] = useState('Fast. Local. Reliable.')
  const [subline,  setSubline]  = useState('Book your appointment today — we come to you.')
  const [cta,      setCta]      = useState('Book Now')

  // Video studio
  const [videoPrompt,  setVideoPrompt]  = useState('')
  const [duration,     setDuration]     = useState(5)
  const [resolution,   setResolution]   = useState('720p')
  const [firstFile,    setFirstFile]    = useState(null)
  const [firstPreview, setFirstPreview] = useState(null)
  const [lastFile,     setLastFile]     = useState(null)
  const [lastPreview,  setLastPreview]  = useState(null)

  // Cook state
  const [videoLoading, setVideoLoading] = useState(false)
  const [videoTaskId,  setVideoTaskId]  = useState(null)
  const [videoStatus,  setVideoStatus]  = useState(null)
  const [videoUrl,     setVideoUrl]     = useState(null)
  const [videoError,   setVideoError]   = useState(null)
  const [progress,     setProgress]     = useState(0)

  // Seed from brainstorm trend
  useEffect(() => {
    if (!adsSeed) return
    if (adsSeed.headline) setHeadline(adsSeed.headline)
    if (adsSeed.subline)  setSubline(adsSeed.subline)
    if (adsSeed.cta)      setCta(adsSeed.cta)
    const parts = [adsSeed.headline, adsSeed.subline, adsSeed.cta].filter(Boolean)
    setVideoPrompt(parts.join('. '))
    resetCook()
  }, [adsSeed])

  // Ease progress toward target for current status
  useEffect(() => {
    if (!videoTaskId || videoStatus === 'success' || videoStatus === 'fail') return
    const target = STATUS_TARGET[videoStatus] ?? 10
    const id = setInterval(() => {
      setProgress(prev => {
        if (prev >= target) return prev
        const step = Math.max(0.2, (target - prev) * 0.04)
        return Math.min(target, prev + step)
      })
    }, 200)
    return () => clearInterval(id)
  }, [videoTaskId, videoStatus])

  // Snap to 100 on success
  useEffect(() => {
    if (videoStatus === 'success') setProgress(100)
  }, [videoStatus])

  // Poll task status
  useEffect(() => {
    if (!videoTaskId || videoStatus === 'success' || videoStatus === 'fail') return
    const id = setInterval(async () => {
      try {
        const res  = await fetch(`/api/avatar-ad/${videoTaskId}`)
        const data = await res.json()
        setVideoStatus(data.status)
        if (data.videoUrl) setVideoUrl(data.videoUrl)
      } catch {}
    }, 3000)
    return () => clearInterval(id)
  }, [videoTaskId, videoStatus])

  const resetCook = () => {
    setVideoTaskId(null); setVideoStatus(null)
    setVideoUrl(null); setVideoError(null); setProgress(0)
  }

  const selectFirst = useCallback(f => { setFirstFile(f); setFirstPreview(URL.createObjectURL(f)) }, [])
  const selectLast  = useCallback(f => { setLastFile(f);  setLastPreview(URL.createObjectURL(f))  }, [])
  const clearFirst  = useCallback(() => { setFirstFile(null); setFirstPreview(null) }, [])
  const clearLast   = useCallback(() => { setLastFile(null);  setLastPreview(null)  }, [])

  const cook = useCallback(async () => {
    if (!videoPrompt.trim()) return
    setVideoLoading(true); setVideoError(null)
    resetCook()
    setProgress(2)

    try {
      const form = new FormData()
      form.append('prompt',     videoPrompt)
      form.append('duration',   String(duration))
      form.append('resolution', resolution)
      if (firstFile) form.append('firstFrame', firstFile)
      if (lastFile)  form.append('lastFrame',  lastFile)

      const res  = await fetch('/api/avatar-ad', { method: 'POST', body: form })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Server error')
      setVideoTaskId(data.taskId)
      setVideoStatus('waiting')
    } catch (err) {
      setVideoError(err.message)
      setProgress(0)
    } finally {
      setVideoLoading(false)
    }
  }, [videoPrompt, duration, resolution, firstFile, lastFile])

  const format    = FORMATS.find(f => f.id === formatId)
  const theme     = THEMES.find(t => t.id === themeId)
  const brandName = bizConfig?.name || 'AI Front Desk'
  const isCooking = !!videoTaskId && videoStatus !== 'success' && videoStatus !== 'fail'
  const showCook  = !!videoTaskId || videoStatus === 'fail'
  const canCook   = videoPrompt.trim().length > 0 && !videoLoading && !isCooking

  return (
    <div className="flex min-h-[calc(100vh-69px)]">

      {/* ── Sidebar ──────────────────────────────────── */}
      <aside className="flex w-72 shrink-0 flex-col overflow-y-auto border-r border-[#e3dacd] bg-white">

        {/* Format */}
        <div className="border-b border-[#e3dacd] px-5 py-4">
          <Label>Format</Label>
          <div className="grid grid-cols-3 gap-2">
            {FORMATS.map(f => (
              <button key={f.id} onClick={() => setFormatId(f.id)}
                className={`rounded-xl border px-2 py-2.5 text-center transition ${
                  formatId === f.id ? 'border-[#0ea5e9] bg-[#f0f9ff]' : 'border-[#e3dacd] hover:border-[#bae6fd]'
                }`}>
                <div className={`mx-auto mb-2 rounded border-2 ${formatId === f.id ? 'border-[#0ea5e9]' : 'border-[#c4bbaf]'}`}
                  style={{ width: f.id === 'story' ? 12 : f.id === 'banner' ? 28 : 20, height: f.id === 'story' ? 22 : f.id === 'banner' ? 16 : 20 }} />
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
              <button key={t.id} onClick={() => setThemeId(t.id)} title={t.label}
                className={`h-8 w-8 rounded-lg border-2 transition hover:scale-105 ${themeId === t.id ? 'border-[#0ea5e9] scale-110' : 'border-transparent'}`}
                style={{ background: t.bg }} />
            ))}
          </div>
          <p className="mt-2 text-xs text-[#a0978d]">{theme.label}</p>
        </div>

        {/* Text */}
        <div className="flex flex-col gap-4 border-b border-[#e3dacd] px-5 py-4">
          <div>
            <Label>Headline</Label>
            <textarea rows={2} value={headline} onChange={e => setHeadline(e.target.value)} className={INPUT} placeholder="Main headline..." />
          </div>
          <div>
            <Label>Subline</Label>
            <textarea rows={3} value={subline} onChange={e => setSubline(e.target.value)} className={INPUT} placeholder="Supporting copy..." />
          </div>
          <div>
            <Label>CTA Button</Label>
            <input type="text" value={cta} onChange={e => setCta(e.target.value)} className={INPUT} placeholder="Call to action..." />
          </div>
        </div>

        {/* Video Studio */}
        <div className="flex flex-col gap-4 border-b border-[#e3dacd] px-5 py-4">
          <div>
            <Label>Video Studio</Label>
            <p className="mb-3 text-[10px] font-medium leading-4 text-[#a0978d]">
              Set frames, write a prompt, and cook your Seedance 2 ad video.
            </p>
            <div className="flex gap-2">
              <FrameUpload label="First Frame" preview={firstPreview} onSelect={selectFirst} onClear={clearFirst} />
              <FrameUpload label="Last Frame"  preview={lastPreview}  onSelect={selectLast}  onClear={clearLast}  />
            </div>
          </div>

          <div>
            <Label>Prompt</Label>
            <textarea rows={4} value={videoPrompt} onChange={e => setVideoPrompt(e.target.value)}
              className={INPUT} placeholder="Describe the video… (auto-filled from trend)" />
            {!videoPrompt && (
              <p className="mt-1 text-[10px] text-[#c4bbaf]">Click → Ad on a trend to auto-fill</p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label>Duration</Label>
              <span className="text-[11px] font-black text-[#0284c7]">{duration}s</span>
            </div>
            <input type="range" min={4} max={15} step={1} value={duration}
              onChange={e => setDuration(Number(e.target.value))}
              className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-[#e3dacd] accent-[#0ea5e9]" />
            <div className="mt-1 flex justify-between text-[9px] text-[#c4bbaf]">
              <span>4s</span><span>15s</span>
            </div>
          </div>

          <div>
            <Label>Resolution</Label>
            <div className="flex gap-2">
              {RESOLUTIONS.map(r => (
                <button key={r} type="button" onClick={() => setResolution(r)}
                  className={`flex-1 rounded-lg border py-1.5 text-[11px] font-black transition ${
                    resolution === r ? 'border-[#0ea5e9] bg-[#f0f9ff] text-[#0284c7]' : 'border-[#e3dacd] text-[#82786d] hover:border-[#bae6fd]'
                  }`}>
                  {r}
                </button>
              ))}
            </div>
          </div>

          <button type="button" onClick={cook} disabled={!canCook}
            className="w-full rounded-full bg-[#171717] py-3 text-sm font-black text-white shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:bg-[#0ea5e9] hover:shadow-[0_8px_24px_rgba(14,165,233,0.28)] disabled:cursor-not-allowed disabled:opacity-40">
            {videoLoading ? 'Submitting…' : '🍳 Cook'}
          </button>

          {videoError && (
            <p className="rounded-xl bg-[#fff5f5] px-3 py-2 text-[11px] font-medium text-[#b91c1c]">{videoError}</p>
          )}
        </div>

        {/* Export */}
        <div className="mt-auto px-5 py-4">
          <button className="w-full rounded-full bg-[#0ea5e9] py-2.5 text-sm font-black text-white shadow-[0_8px_24px_rgba(14,165,233,0.28)] transition hover:-translate-y-0.5 hover:bg-[#0284c7]">
            Export ad
          </button>
          <p className="mt-2 text-center text-[10px] text-[#a0978d]">PNG / JPG — coming soon</p>
        </div>
      </aside>

      {/* ── Canvas area ──────────────────────────────── */}
      <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-[#ede9e1] px-10 py-10">

        {showCook ? (
          /* Cooking / done view */
          <CookingView
            status={videoStatus}
            progress={progress}
            firstPreview={firstPreview}
            lastPreview={lastPreview}
            videoUrl={videoUrl}
            onReset={resetCook}
          />
        ) : (
          /* Default ad canvas */
          <>
            <div
              className="w-full overflow-hidden rounded-[24px] shadow-[0_40px_100px_rgba(20,16,12,0.22)]"
              style={{
                maxWidth: formatId === 'story' ? 280 : formatId === 'banner' ? 580 : 420,
                aspectRatio: format.aspect,
                background: theme.bg,
              }}
            >
              <div className="flex h-full flex-col p-[7%]">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase tracking-[0.16em]" style={{ color: theme.sub }}>{brandName}</span>
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[11px] font-black"
                    style={{ background: theme.accent, color: theme.accentText }}>{brandName[0]}</span>
                </div>
                <div className="flex flex-1 flex-col justify-center gap-3">
                  {headline && (
                    <h2 className="font-black leading-tight"
                      style={{ color: theme.text, fontSize: formatId === 'banner' ? 'clamp(14px, 3.2vw, 22px)' : 'clamp(16px, 4vw, 26px)' }}>
                      {headline}
                    </h2>
                  )}
                  {subline && (
                    <p className="font-medium leading-5"
                      style={{ color: theme.sub, fontSize: formatId === 'banner' ? 'clamp(10px, 1.6vw, 13px)' : 'clamp(11px, 2vw, 13px)' }}>
                      {subline}
                    </p>
                  )}
                </div>
                {cta && (
                  <div>
                    <span className="inline-flex items-center rounded-full px-4 py-2 text-xs font-black"
                      style={{ background: theme.accent, color: theme.accentText }}>{cta} →</span>
                  </div>
                )}
              </div>
            </div>

            <p className="text-[11px] font-medium text-[#a0978d]">
              {format.label} · {format.desc} · {theme.label}
            </p>

            <div className="w-full max-w-[580px]">
              <p className="mb-3 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">Ad in action</p>
              <div className="overflow-hidden rounded-[20px] shadow-[0_24px_60px_rgba(20,16,12,0.18)]">
                <video src="/ad.mp4" autoPlay loop muted playsInline className="w-full object-cover" />
              </div>
            </div>
          </>
        )}
      </main>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50%       { opacity: 1;   transform: scale(1.2); }
        }
      `}</style>
    </div>
  )
}
