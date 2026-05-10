const URGENCY_MAP = {
  emergency: 'urgent',
  urgent: 'urgent',
  'same-day': 'high',
  sameday: 'high',
  high: 'high',
  medium: 'medium',
  flexible: 'low',
  low: 'low',
}

const URGENCY_STYLE = {
  urgent: {
    border: 'border-l-[#ef4444]',
    badge: 'bg-[#fee2e2] text-[#b91c1c]',
    label: 'Urgent',
  },
  high: {
    border: 'border-l-[#ff7a1a]',
    badge: 'bg-[#ffedd5] text-[#c2410c]',
    label: 'Same day',
  },
  medium: {
    border: 'border-l-[#eab308]',
    badge: 'bg-[#fef3c7] text-[#a16207]',
    label: 'Medium',
  },
  low: {
    border: 'border-l-[#2785ff]',
    badge: 'bg-[#dbeafe] text-[#1d4ed8]',
    label: 'Flexible',
  },
}

const STATUS_STYLE = {
  incoming:   { badge: 'bg-[#f2ede6] text-[#6f665c]',   label: 'Incoming'    },
  processing: { badge: 'bg-[#fff2cc] text-[#8a5a00]',   label: 'Processing'  },
  classified: { badge: 'bg-[#e0f2fe] text-[#0369a1]',   label: 'Classified'  },
  booked:     { badge: 'bg-[#dcfce7] text-[#15803d]',   label: 'Booked'      },
  inProgress: { badge: 'bg-[#e0e7ff] text-[#4338ca]',   label: 'In progress' },
  error:      { badge: 'bg-[#fee2e2] text-[#b91c1c]',   label: 'Needs review'},
}

function normalizeUrgency(value) {
  return URGENCY_MAP[(value || '').toLowerCase()] || 'low'
}

function Avatar({ name }) {
  const seed = encodeURIComponent(name || 'unknown')
  const src = `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,ffd5dc,ffdfbf`
  const fallback = (name || 'A').slice(0, 1).toUpperCase()

  return (
    <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-2xl bg-[#e8f4fd]">
      <img
        src={src}
        alt=""
        className="h-full w-full object-cover"
        onError={e => {
          e.currentTarget.style.display = 'none'
          e.currentTarget.nextElementSibling.style.display = 'flex'
        }}
      />
      <div
        className="absolute inset-0 hidden place-items-center rounded-2xl bg-[#171717] text-xs font-bold text-white"
        style={{ display: 'none' }}
      >
        {fallback}
      </div>
    </div>
  )
}

function timeAgo(ms) {
  if (!ms) return null
  const diff = Date.now() - ms
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  return `${Math.floor(diff / 3600000)}h ago`
}

export default function CallCard({ card, onDelete }) {
  const urgencyKey = normalizeUrgency(card.urgency)
  const urgency    = URGENCY_STYLE[urgencyKey]
  const statusKey  = card.status || card.zone || 'incoming'
  const status     = STATUS_STYLE[statusKey] || STATUS_STYLE.incoming
  const isActive   = statusKey === 'processing' || statusKey === 'classified'
  const isError    = statusKey === 'error'
  const ago        = timeAgo(card.updatedAt)

  const cardBg     = isError ? 'bg-[#fff5f5]' : 'bg-white'
  const cardBorder = isError ? 'border-[#fca5a5]' : 'border-[#e7ded2]'

  return (
    <article className={`group relative rounded-[20px] border ${cardBorder} border-l-4 ${urgency.border} ${cardBg} p-4 shadow-[0_14px_36px_rgba(30,22,12,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_44px_rgba(30,22,12,0.1)]`}>
      {onDelete && (
        <button
          type="button"
          onClick={() => onDelete(card.id)}
          aria-label="Delete card"
          className="absolute right-3 top-3 grid h-6 w-6 place-items-center rounded-full bg-[#f2ede6] text-[#a0978d] opacity-0 transition hover:bg-[#fee2e2] hover:text-[#b91c1c] group-hover:opacity-100"
        >
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${urgency.badge}`}>
              {urgency.label}
            </span>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase ${status.badge} ${isActive ? 'animate-pulse' : ''}`}>
              {status.label}
            </span>
          </div>
          <h3 className="mt-3 truncate text-base font-bold text-[#171717]">
            {card.customerName || 'Unknown customer'}
          </h3>
        </div>

        {isActive ? (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#f0f9ff]">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[#0ea5e9] border-t-transparent" />
          </div>
        ) : isError ? (
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#f87171] text-xs font-bold text-white">
            {(card.customerName || card.phone || 'A').slice(0, 1).toUpperCase()}
          </div>
        ) : (
          <Avatar name={card.customerName || card.phone} />
        )}
      </div>

      <div className="mt-3 grid gap-2 text-sm">
        {card.serviceType && (
          <p className="truncate font-bold text-[#3c3731]">{card.serviceType}</p>
        )}
        {card.phone && (
          <p className="truncate text-xs font-semibold text-[#7d746a]">{card.phone}</p>
        )}
        {card.address && (
          <p className="line-clamp-2 text-xs font-medium leading-5 text-[#7d746a]">{card.address}</p>
        )}
        {card.slotLabel && (
          <div className="inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border border-[#bae6fd] bg-[#f0f9ff] px-3 py-1.5 text-xs font-semibold text-[#0369a1]">
            <span>⏰</span>
            <span className="truncate">{card.slotLabel}</span>
          </div>
        )}
      </div>

      {card.summary && (
        <div className="mt-4 border-t border-[#eee6dc] pt-3">
          <p className="line-clamp-3 text-xs font-medium leading-5 text-[#82786d]">{card.summary}</p>
        </div>
      )}

      {ago && (
        <div className="mt-3 flex justify-end">
          <span className="text-[10px] text-[#a59b91]">{ago}</span>
        </div>
      )}
    </article>
  )
}
