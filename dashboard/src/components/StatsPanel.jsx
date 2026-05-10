function PhoneIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 6.75z" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  )
}

function TrendingIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941" />
    </svg>
  )
}

function AlertIcon() {
  return (
    <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  )
}

const tiles = [
  { key: 'calls',  label: 'Total Calls', color: 'text-[#0ea5e9]', Icon: PhoneIcon   },
  { key: 'booked', label: 'Booked',      color: 'text-[#23ce6b]', Icon: CheckIcon   },
  { key: 'conv',   label: 'Conversion',  color: 'text-[#2785ff]', Icon: TrendingIcon },
  { key: 'urgent', label: 'Urgent',      color: 'text-[#ef4444]', Icon: AlertIcon   },
]

export default function StatsPanel({ stats }) {
  return (
    <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(({ key, label, color, Icon }) => (
        <article
          key={key}
          className="min-h-28 rounded-[22px] border border-[#e5ddd1] bg-white p-4 shadow-[0_16px_45px_rgba(29,21,12,0.06)] sm:p-5"
        >
          <div className="flex items-center gap-1.5">
            <span className={color}><Icon /></span>
            <p className="text-[11px] font-semibold uppercase text-[#8a8177]">{label}</p>
          </div>
          <p className="mt-5 truncate text-4xl font-bold text-[#171717]">{stats[key] ?? 0}</p>
        </article>
      ))}
    </section>
  )
}
