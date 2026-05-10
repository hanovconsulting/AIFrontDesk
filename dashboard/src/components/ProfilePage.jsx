import { useEffect, useState } from 'react'

const LOGO_COLORS = [
  { value: '#171717', label: 'Charcoal' },
  { value: '#0ea5e9', label: 'Sky'      },
  { value: '#23ce6b', label: 'Green'    },
  { value: '#6366f1', label: 'Indigo'   },
  { value: '#f59e0b', label: 'Amber'    },
  { value: '#f43f5e', label: 'Rose'     },
]

const INPUT = 'w-full rounded-xl border border-[#e3dacd] bg-[#fbf7f0] px-3 py-2.5 text-sm text-[#171717] placeholder:text-[#c4bbaf] focus:border-[#0ea5e9] focus:outline-none focus:ring-1 focus:ring-[#0ea5e9]/30 transition'

function StatusRow({ label, connected, icon }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div className="flex items-center gap-3">
        <span className="text-xl">{icon}</span>
        <span className="text-sm font-semibold text-[#3c3731]">{label}</span>
      </div>
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] ${
        connected ? 'bg-[#dcfce7] text-[#15803d]' : 'bg-[#fee2e2] text-[#b91c1c]'
      }`}>
        <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-[#23ce6b]' : 'bg-[#f87171]'}`} />
        {connected ? 'Connected' : 'Not set'}
      </span>
    </div>
  )
}

export default function ProfilePage({ bizConfig, logoColor, onLogoColorChange, onSave }) {
  const [name, setName]       = useState(bizConfig.name || '')
  const [tagline, setTagline] = useState(bizConfig.tagline || '')
  const [status, setStatus]   = useState(null)
  const [saving, setSaving]   = useState(false)

  useEffect(() => {
    fetch('/api/status').then(r => r.json()).then(setStatus).catch(() => {})
  }, [])

  async function handleSave() {
    setSaving(true)
    await onSave({ name, tagline })
    setSaving(false)
  }

  const initial = (name || 'A')[0].toUpperCase()

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">

      {/* Page heading */}
      <div className="mb-8">
        <h1 className="text-2xl font-black text-[#171717]">Company Profile</h1>
        <p className="mt-1 text-sm font-medium text-[#82786d]">Manage your brand settings and integration connections.</p>
      </div>

      <div className="flex flex-col gap-5">

        {/* Logo section */}
        <section className="rounded-2xl border border-[#e3dacd] bg-white p-6 shadow-[0_4px_20px_rgba(30,22,12,0.05)]">
          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">Brand Logo</p>
          <div className="flex items-center gap-6">
            <div className="h-20 w-20 shrink-0 rounded-2xl bg-[#000000] shadow-[0_8px_24px_rgba(0,0,0,0.18)]" />
            <div>
              <p className="mb-3 text-sm font-semibold text-[#6f665c]">Brand color</p>
              <div className="flex gap-2.5">
                {LOGO_COLORS.map(c => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.label}
                    onClick={() => onLogoColorChange(c.value)}
                    className={`h-8 w-8 rounded-full border-2 transition hover:scale-110 ${
                      logoColor === c.value ? 'border-[#171717] scale-110' : 'border-transparent'
                    }`}
                    style={{ background: c.value }}
                  />
                ))}
              </div>
              <p className="mt-2 text-xs text-[#a0978d]">Reflects in the header avatar instantly</p>
            </div>
          </div>
        </section>

        {/* Company details */}
        <section className="rounded-2xl border border-[#e3dacd] bg-white p-6 shadow-[0_4px_20px_rgba(30,22,12,0.05)]">
          <p className="mb-4 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">Company Details</p>
          <div className="flex flex-col gap-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#6f665c]">Company name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className={INPUT}
                placeholder="Your company name"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#6f665c]">Tagline</label>
              <input
                type="text"
                value={tagline}
                onChange={e => setTagline(e.target.value)}
                className={INPUT}
                placeholder="AI Dispatch Dashboard"
              />
            </div>
          </div>
        </section>

        {/* Integrations */}
        <section className="rounded-2xl border border-[#e3dacd] bg-white p-6 shadow-[0_4px_20px_rgba(30,22,12,0.05)]">
          <p className="mb-2 text-[10px] font-black uppercase tracking-[0.18em] text-[#a0978d]">Integrations</p>
          <div className="divide-y divide-[#f2ede6]">
            <StatusRow
              label="GoHighLevel"
              icon="🔗"
              connected={status?.ghl?.connected ?? false}
            />
            <StatusRow
              label="Miro"
              icon="🎨"
              connected={status?.miro?.connected ?? false}
            />
            <StatusRow
              label="OpenAI"
              icon="🤖"
              connected={status?.openai?.connected ?? false}
            />
          </div>
        </section>

        {/* Save */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="rounded-full bg-[#171717] px-8 py-3 text-sm font-black text-white transition hover:bg-[#2a2825] disabled:cursor-wait disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </div>
    </main>
  )
}
