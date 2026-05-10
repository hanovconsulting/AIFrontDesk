import { useState } from 'react'
import CallCard from './CallCard'

const columnMeta = {
  incoming: {
    kicker: 'Queue',
    tone: 'border-[#bae6fd]',
    overTone: 'border-[#0ea5e9] bg-[#f0f9ff]/60',
    empty: 'Waiting for the next inbound call',
  },
  booked: {
    kicker: 'Confirmed',
    tone: 'border-[#a8e7c2]',
    overTone: 'border-[#22c55e] bg-[#f0fdf4]/60',
    empty: 'Booked jobs will land here',
  },
  inProgress: {
    kicker: 'Field work',
    tone: 'border-[#b8d4ff]',
    overTone: 'border-[#818cf8] bg-[#eef2ff]/60',
    empty: 'Active visits appear here',
  },
}

export default function KanbanBoard({ columns, onDeleteCard, onMoveCard }) {
  const [draggingId, setDraggingId] = useState(null)
  const [overColumn, setOverColumn] = useState(null)

  function handleDragStart(e, cardId) {
    e.dataTransfer.setData('cardId', cardId)
    e.dataTransfer.effectAllowed = 'move'
    setDraggingId(cardId)
  }

  function handleDragEnd() {
    setDraggingId(null)
    setOverColumn(null)
  }

  function handleDragOver(e, columnKey) {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setOverColumn(columnKey)
  }

  function handleDrop(e, columnKey) {
    e.preventDefault()
    const cardId = e.dataTransfer.getData('cardId')
    if (cardId && onMoveCard) {
      const currentZone = columns.find(col => col.cards.some(c => c.id === cardId))?.key
      if (currentZone !== columnKey) onMoveCard(cardId, columnKey)
    }
    setDraggingId(null)
    setOverColumn(null)
  }

  return (
    <section className="grid gap-4 xl:grid-cols-3">
      {columns.map(({ key, label, cards }) => {
        const meta = columnMeta[key] || columnMeta.incoming
        const isOver = overColumn === key
        return (
          <div
            key={key}
            onDragOver={e => handleDragOver(e, key)}
            onDragLeave={e => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOverColumn(null)
            }}
            onDrop={e => handleDrop(e, key)}
            className={`min-h-[420px] rounded-[24px] border bg-[#fbf7f0] p-3 shadow-[0_18px_55px_rgba(30,22,12,0.05)] transition-colors duration-150 ${
              isOver ? meta.overTone : meta.tone
            }`}
          >
            <div className="mb-3 flex items-center justify-between gap-3 px-2 pt-1">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase text-[#a0978d]">{meta.kicker}</p>
                <h2 className="mt-1 truncate text-base font-bold text-[#171717]">{label}</h2>
              </div>
              <span className="grid h-9 min-w-9 place-items-center rounded-full bg-white px-3 text-sm font-bold text-[#4b443d] shadow-sm">
                {cards.length}
              </span>
            </div>

            <div className="flex flex-col gap-3">
              {cards.length === 0 && (
                <div className={`grid min-h-44 place-items-center rounded-[18px] border border-dashed px-4 text-center text-sm font-bold transition-colors duration-150 ${
                  isOver
                    ? 'border-current bg-white/70 text-[#0ea5e9]'
                    : 'border-[#d8cec0] bg-white/54 text-[#a59b91]'
                }`}>
                  {isOver ? 'Drop here' : meta.empty}
                </div>
              )}

              {cards.map((card) => (
                <div
                  key={card.id}
                  draggable
                  onDragStart={e => handleDragStart(e, card.id)}
                  onDragEnd={handleDragEnd}
                  className={`card-enter w-full min-w-0 cursor-grab active:cursor-grabbing transition-opacity duration-150 ${
                    draggingId === card.id ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  <CallCard card={card} onDelete={onDeleteCard} />
                </div>
              ))}
            </div>
          </div>
        )
      })}
    </section>
  )
}
