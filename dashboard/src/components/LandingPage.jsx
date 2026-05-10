import { useEffect, useRef, useState } from 'react'

function useInView(threshold = 0.3) {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true) },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return [ref, inView]
}

function useCountUp(target, duration, inView) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (!inView) return
    let start = null
    let raf
    function step(ts) {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.floor(eased * target))
      if (progress < 1) { raf = requestAnimationFrame(step) }
      else setCount(target)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [inView, target, duration])
  return count
}

const PROOF_STATS = [
  { label: 'Calls handled', target: 1247, fmt: n => n.toLocaleString() },
  { label: 'Jobs booked',   target: 1089, fmt: n => n.toLocaleString() },
  { label: 'Conversion',    target: 87,   fmt: n => `${n}%` },
  { label: 'Avg response',  target: 8,    fmt: n => `< ${n}s` },
]

function AnimatedStatCard({ label, target, fmt, duration, inView }) {
  const count = useCountUp(target, duration, inView)
  return (
    <div className="rounded-[24px] border border-[#e8e0d4] bg-white p-5 shadow-[0_18px_55px_rgba(30,22,12,0.06)]">
      <p className="text-xs font-semibold uppercase text-[#9b9288]">{label}</p>
      <p className="mt-5 text-4xl font-bold text-[#171717]">{fmt(count)}</p>
    </div>
  )
}

const workflowSteps = [
  {
    label: 'Capture',
    title: 'New call arrives',
    copy: 'Phone, contact, and call context stream into the live board.',
    meta: 'GHL webhook',
  },
  {
    label: 'Classify',
    title: 'AI reads intent',
    copy: 'Service type, urgency, summary, and timing are extracted.',
    meta: 'OpenAI',
  },
  {
    label: 'Dispatch',
    title: 'Book and notify',
    copy: 'Appointment, CRM update, SMS, and Miro sync happen together.',
    meta: 'Calendar + SMS',
  },
]

const automationCards = [
  {
    eyebrow: 'Inbound calls',
    title: 'Every call becomes a live work item',
    copy: 'Cards move from incoming to booked as the workflow completes, so an operator can scan the entire pipeline at a glance.',
  },
  {
    eyebrow: 'AI triage',
    title: 'Urgency, service type, and summary',
    copy: 'Urgent service requests surface with stronger visual priority while routine jobs stay calm and easy to queue.',
  },
  {
    eyebrow: 'CRM actions',
    title: 'GHL updates without tab switching',
    copy: 'Contact lookup, appointment booking, and customer notification stay inside one automated run.',
  },
  {
    eyebrow: 'Visual ops',
    title: 'Dashboard plus Miro mirror',
    copy: 'Your custom console stays fast for dispatch, while Miro gives teams a big-room workflow view.',
  },
]


function OpenAiSvg() {
  return (
    <svg className="h-6 w-6 shrink-0 fill-[#6b7280]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .511 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071 0l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.141.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  )
}

function ApifySvg() {
  return (
    <svg className="h-6 w-6 shrink-0 fill-[#6b7280]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0L1.608 6v12L12 24l10.392-6V6zm-1.073 4.3l1.073-1.86 1.073 1.86-.003 3.62-1.07 1.853-1.073-1.853zm-4.9 2.83l2.13.014 1.89 3.271-.002.002-1.067 1.85-2.143-3.71zm.008 9.537l-1.08-1.87 1.073-1.861 2.147 3.717h-2.14zm5.965 3.303l-1.073 1.86-1.073-1.86.003-3.62 1.07-1.853 1.073 1.853zm4.9-2.83l-2.13-.014-1.89-3.271.002-.002 1.067-1.85 2.143 3.71zm-2.147-9.54l1.08 1.872-1.073 1.86-2.147-3.717h2.14z" />
    </svg>
  )
}

function TwilioSvg() {
  return (
    <svg className="h-6 w-6 shrink-0 fill-[#6b7280]" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 20.8c-4.852 0-8.8-3.948-8.8-8.8S7.148 3.2 12 3.2s8.8 3.948 8.8 8.8-3.948 8.8-8.8 8.8zM9.6 10.4a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zm4.8 0a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zm-4.8 4.8a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2zm4.8 0a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2z" />
    </svg>
  )
}

function ProofStats() {
  const [ref, inView] = useInView(0.2)
  return (
    <div ref={ref} className="grid gap-3 sm:grid-cols-4">
      {PROOF_STATS.map((stat, i) => (
        <AnimatedStatCard
          key={stat.label}
          {...stat}
          duration={1600 + i * 100}
          inView={inView}
        />
      ))}
    </div>
  )
}

function LogoItem({ src, svg, name, textOnly }) {
  return (
    <div className="flex items-center gap-2.5 opacity-50 grayscale transition hover:opacity-80">
      {!textOnly && svg}
      {!textOnly && !svg && src && (
        <img src={src} alt="" className="h-6 w-6 shrink-0" />
      )}
      <span className={`font-bold text-[#6b7280] ${textOnly ? 'text-base tracking-tight' : 'text-sm'}`}>
        {name}
      </span>
    </div>
  )
}

export default function LandingPage({
  connected,
  stats,
  onOpenDashboard,
}) {
  const conversion = stats.conv || '0%'

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#161616]">
      <section className="relative min-h-[88vh] overflow-hidden bg-[#111316] text-white">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-glow hero-glow-one" aria-hidden="true" />
        <div className="hero-glow hero-glow-two" aria-hidden="true" />

        <nav className="relative z-20 mx-auto flex w-full max-w-[1220px] items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
          <img src="/logo.png" alt="AI Front Desk logo" className="h-14 w-auto object-contain" />
          <div className="hidden items-center gap-7 text-sm font-semibold text-white/70 md:flex">
            <a href="#automation" className="transition hover:text-white">Automation</a>
            <a href="#integrations" className="transition hover:text-white">Integrations</a>
            <a href="#proof" className="transition hover:text-white">Live metrics</a>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="hidden min-h-10 items-center rounded-full border border-white/14 px-4 text-sm font-bold text-white/88 transition hover:bg-white/10 sm:inline-flex"
            >
              Open dashboard
            </button>
          </div>
        </nav>

        <div className="relative z-10 mx-auto flex min-h-[calc(88vh-84px)] w-full max-w-[1220px] items-center px-4 pb-16 pt-8 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-3 py-1 text-xs font-semibold uppercase text-white/68">
              <span className={`h-2 w-2 rounded-full ${connected ? 'bg-[#23ce6b]' : 'bg-white/35'}`} />
              {connected ? '87% booking rate · zero missed calls' : 'AI dispatch · always on'}
            </div>
            <h1 className="max-w-5xl text-5xl font-bold leading-[1.04] text-white sm:text-6xl lg:text-7xl xl:text-8xl">
              AI front desk for service businesses
            </h1>
            <p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-white/68 sm:text-xl">
              Capture service calls, classify urgency, book appointments, send confirmations, and show the whole workflow in a live dispatch board.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-[#111316] shadow-[0_20px_60px_rgba(255,255,255,0.18)] transition hover:-translate-y-0.5 hover:bg-[#f4f0e9]"
              >
                Open live dashboard
              </button>
              <a
                href="#automation"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/18 bg-white/8 px-6 text-sm font-bold text-white backdrop-blur transition hover:bg-white/14"
              >
                See automation
              </a>
            </div>
          </div>
        </div>

        <div className="workflow-scene" aria-hidden="true">
          {workflowSteps.map((step, index) => (
            <div key={step.label} className={`workflow-card workflow-card-${index + 1}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[#0ea5e9]/12 px-2.5 py-1 text-[10px] font-semibold uppercase text-[#38bdf8]">
                  {step.label}
                </span>
                <span className="text-[11px] font-bold text-white/38">{step.meta}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-white/56">{step.copy}</p>
              <div className="mt-5 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-[#0ea5e9]" style={{ width: `${58 + index * 14}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <main>
        <section id="automation" className="mx-auto grid w-full max-w-[1220px] gap-5 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8">
          {automationCards.map((card) => (
            <article key={card.title} className="group rounded-[22px] border border-[#e8e0d4] bg-white p-5 shadow-[0_18px_55px_rgba(30,22,12,0.06)] transition hover:-translate-y-1 hover:border-[#7dd3fc]">
              <p className="text-[11px] font-semibold uppercase text-[#0ea5e9]">{card.eyebrow}</p>
              <h2 className="mt-4 text-xl font-bold leading-6 text-[#171717]">{card.title}</h2>
              <p className="mt-4 text-sm leading-6 text-[#6e675f]">{card.copy}</p>
              <div className="mt-6 flex h-10 items-center gap-2 rounded-full bg-[#f7f2ea] px-3 text-xs font-bold text-[#7b7166]">
                <span className="h-2 w-2 rounded-full bg-[#23ce6b]" />
                Ready for automation flow
              </div>
            </article>
          ))}
        </section>

        <section id="integrations" className="border-y border-[#e5ddd1] bg-white">
          <div className="mx-auto flex w-full max-w-[1220px] flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="text-xs font-semibold uppercase text-[#0ea5e9]">Integrations</p>
                <h2 className="mt-2 max-w-2xl text-3xl font-bold text-[#171717] sm:text-4xl">
                  Built around the tools a service team already uses.
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#171717] px-5 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#2a2825]"
              >
                View console
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-10">
              <LogoItem svg={<OpenAiSvg />} name="OpenAI" />
              <LogoItem name="GoHighLevel" textOnly />
              <LogoItem src="https://cdn.simpleicons.org/miro/9b9288" name="Miro" />
              <LogoItem svg={<TwilioSvg />} name="Twilio" />
              <LogoItem svg={<ApifySvg />} name="Apify" />
            </div>
          </div>
        </section>

        <section id="proof" className="mx-auto grid w-full max-w-[1220px] gap-5 px-4 py-14 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div className="rounded-[28px] bg-[#171717] p-7 text-white shadow-[0_26px_70px_rgba(20,16,12,0.16)]">
            <p className="text-xs font-semibold uppercase text-[#38bdf8]">Live operations snapshot</p>
            <h2 className="mt-4 text-4xl font-bold">Calls become outcomes, not tabs.</h2>
            <p className="mt-4 text-sm leading-6 text-white/58">
              The live board keeps the hackathon story simple: call received, intent understood, booking completed, customer notified.
            </p>
          </div>
          <ProofStats />
        </section>
      </main>
    </div>
  )
}
