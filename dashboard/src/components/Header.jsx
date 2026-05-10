export default function Header({ bizConfig, connected, activeView, onBack, onOpenDashboard, onOpenAds, onOpenBrainstorm, logoColor, onOpenProfile }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e3dacd] bg-[#fbf7f0]/92 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-[1480px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">

        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={onBack} className="shrink-0 transition hover:opacity-80">
            <img src="/logo.png" alt="AI Front Desk logo" className="h-12 w-12 rounded-2xl object-contain" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-bold text-[#171717]">{bizConfig.name}</h1>
              <span className="rounded-full bg-[#0ea5e9]/10 px-2.5 py-1 text-[10px] font-semibold uppercase text-[#0284c7]">
                Dispatch
              </span>
            </div>
            <p className="mt-0.5 text-xs font-medium text-[#82786d]">{bizConfig.tagline}</p>
          </div>
        </div>

        {/* Nav tabs */}
        <nav className="hidden items-center gap-1 rounded-full border border-[#e3dacd] bg-white p-1 sm:flex">
          <button
            type="button"
            onClick={onOpenBrainstorm}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              activeView === 'brainstorm'
                ? 'bg-[#171717] text-white shadow-sm'
                : 'text-[#6f665c] hover:text-[#171717]'
            }`}
          >
            Brainstorm
          </button>
          <button
            type="button"
            onClick={onOpenAds}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              activeView === 'ads2lead'
                ? 'bg-[#171717] text-white shadow-sm'
                : 'text-[#6f665c] hover:text-[#171717]'
            }`}
          >
            Advertise
          </button>
          <button
            type="button"
            onClick={onOpenDashboard}
            className={`rounded-full px-4 py-1.5 text-sm font-bold transition ${
              activeView === 'dashboard'
                ? 'bg-[#171717] text-white shadow-sm'
                : 'text-[#6f665c] hover:text-[#171717]'
            }`}
          >
            Book
          </button>
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <div className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#e3dacd] bg-white px-3 text-xs font-bold text-[#6f665c]">
            <span className={`h-2.5 w-2.5 rounded-full ${connected ? 'bg-[#23ce6b] shadow-[0_0_0_4px_rgba(35,206,107,0.14)]' : 'bg-[#bdb4aa]'}`} />
            <span className="hidden sm:inline">{connected ? 'Live' : 'Connecting'}</span>
          </div>
          <button
            type="button"
            onClick={onOpenProfile}
            title="Company profile"
            className="h-10 w-10 shrink-0 rounded-full bg-[#000000] shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition hover:scale-105 hover:shadow-[0_6px_18px_rgba(0,0,0,0.2)]"
          />
        </div>
      </div>
    </header>
  )
}
