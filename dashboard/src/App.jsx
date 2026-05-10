import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import StatsPanel from './components/StatsPanel'
import KanbanBoard from './components/KanbanBoard'
import LandingPage from './components/LandingPage'
import Ads2Lead from './components/Ads2Lead'
import ProfilePage from './components/ProfilePage'
import BrainstormPage from './components/BrainstormPage'

const initialStats = { calls: 0, booked: 0, conv: '0%', urgent: 0 }
const initialConfig = {
  name: 'AI Front Desk',
  tagline: 'AI Dispatch Dashboard',
  columns: {},
}

const t = Date.now()
const DEMO_CARDS = [
  {
    id: 'demo-1', zone: 'incoming', status: 'incoming',
    urgency: 'emergency', customerName: 'Maria Gonzalez', phone: '512-555-0142',
    address: '4821 Burnet Rd, Austin, TX', serviceType: 'AC Unit Failure',
    summary: 'Complete AC failure during extreme heat. Unit not blowing air and thermostat unresponsive. Family with young children at home — needs immediate service.',
    slotLabel: '', updatedAt: t - 4 * 60000,
  },
  {
    id: 'demo-2', zone: 'incoming', status: 'classified',
    urgency: 'same-day', customerName: 'Derek Thompson', phone: '512-555-0389',
    address: '209 W 6th St, Austin, TX', serviceType: 'Refrigerant Leak',
    summary: 'Ice forming on outdoor unit with reduced cooling performance. Suspected refrigerant leak — customer available for a same-day visit this afternoon.',
    slotLabel: 'Today, 4:00 PM', updatedAt: t - 12 * 60000,
  },
  {
    id: 'demo-3', zone: 'booked', status: 'booked',
    urgency: 'flexible', customerName: 'Sandra Kim', phone: '512-555-0217',
    address: '1100 Congress Ave, Austin, TX', serviceType: 'Annual Maintenance',
    summary: 'Routine seasonal tune-up. Customer wants filters replaced and system efficiency evaluated before peak summer heat.',
    slotLabel: 'Fri, May 10 · 10:00 AM', updatedAt: t - 28 * 60000,
  },
  {
    id: 'demo-4', zone: 'inProgress', status: 'inProgress',
    urgency: 'urgent', customerName: 'James Okafor', phone: '512-555-0451',
    address: '3300 E Cesar Chavez St, Austin, TX', serviceType: 'Furnace Not Igniting',
    summary: 'Technician on site. Gas furnace fails to ignite and pilot light goes out repeatedly. Checking ignitor and gas valve — parts may need to be ordered.',
    slotLabel: 'Today, 9:00 AM', updatedAt: t - 45 * 60000,
  },
]

export default function App() {
  const [view, setView] = useState('landing')
  const [cards, setCards] = useState(DEMO_CARDS)
  const [stats, setStats] = useState(initialStats)
  const [bizConfig, setBizConfig] = useState(initialConfig)
  const [connected, setConnected] = useState(false)
  const [logoColor, setLogoColor] = useState(() => localStorage.getItem('logoColor') || '#171717')
  const [brainstorm, setBrainstorm] = useState({ industry: 'HVAC', location: 'Austin, TX', result: null })
  const [adsSeed, setAdsSeed] = useState(null)

  useEffect(() => {
    fetch('/api/config')
      .then((response) => response.json())
      .then((config) => setBizConfig({ ...initialConfig, ...config }))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const es = new EventSource('/events')
    es.onopen = () => setConnected(true)
    es.onerror = () => setConnected(false)
    es.onmessage = (eventMessage) => {
      try {
        const event = JSON.parse(eventMessage.data)
        if (event.type === 'state') {
          const backendCards = event.cards || []
          const backendIds = new Set(backendCards.map(c => c.id))
          setCards([...DEMO_CARDS.filter(c => !backendIds.has(c.id)), ...backendCards])
          setStats(event.stats || initialStats)
        } else if (event.type === 'card') {
          setCards((previousCards) => {
            const idx = previousCards.findIndex((card) => card.id === event.card.id)
            if (idx >= 0) {
              const nextCards = [...previousCards]
              nextCards[idx] = event.card
              return nextCards
            }
            return [...previousCards, event.card]
          })
        } else if (event.type === 'stats') {
          setStats(event.stats || initialStats)
        } else if (event.type === 'delete') {
          setCards(prev => prev.filter(c => c.id !== event.id))
        } else if (event.type === 'config') {
          setBizConfig(prev => ({ ...prev, ...event.config }))
        }
      } catch {
        setConnected(false)
      }
    }
    return () => es.close()
  }, [])

  function moveCard(id, newZone) {
    setCards(prev => prev.map(c => c.id === id ? { ...c, zone: newZone } : c))
    fetch(`/api/cards/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ zone: newZone }),
    }).catch(() => {})
  }

  function deleteCard(id) {
    setCards(prev => prev.filter(c => c.id !== id))
    fetch(`/api/cards/${encodeURIComponent(id)}`, { method: 'DELETE' }).catch(() => {})
  }

  async function saveProfile({ name, tagline }) {
    const updated = await fetch('/api/config', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, tagline }),
    }).then(r => r.json()).catch(() => null)
    if (updated) setBizConfig(prev => ({ ...prev, ...updated }))
    setView('dashboard')
  }

  function handleLogoColorChange(color) {
    setLogoColor(color)
    localStorage.setItem('logoColor', color)
  }

  const columns = useMemo(() => ([
    {
      key: 'incoming',
      label: bizConfig.columns?.incoming || 'Incoming Calls',
      cards: cards.filter((card) => card.zone === 'incoming'),
    },
    {
      key: 'booked',
      label: bizConfig.columns?.booked || 'Booked & Notified',
      cards: cards.filter((card) => card.zone === 'booked'),
    },
    {
      key: 'inProgress',
      label: bizConfig.columns?.inProgress || 'In Progress',
      cards: cards.filter((card) => card.zone === 'inProgress'),
    },
  ]), [bizConfig.columns, cards])

  if (view === 'landing') {
    return (
      <LandingPage
        bizConfig={bizConfig}
        connected={connected}
        stats={stats}
        onOpenDashboard={() => setView('dashboard')}
      />
    )
  }

  const sharedHeader = (
    <Header
      bizConfig={bizConfig}
      connected={connected}
      activeView={view}
      onBack={() => setView('landing')}
      onOpenDashboard={() => setView('dashboard')}
      onOpenAds={() => setView('ads2lead')}
      onOpenBrainstorm={() => setView('brainstorm')}
      logoColor={logoColor}
      onOpenProfile={() => setView('profile')}
    />
  )

  if (view === 'brainstorm') {
    return (
      <div className="min-h-screen bg-[#f6f3ee] text-[#171717]">
        {sharedHeader}
        <BrainstormPage
          bizConfig={bizConfig}
          brainstorm={brainstorm}
          onBrainstormChange={setBrainstorm}
          onSelectForAds={(seed) => { setAdsSeed(seed); setView('ads2lead') }}
        />
      </div>
    )
  }

  if (view === 'ads2lead') {
    return (
      <div className="min-h-screen bg-[#f6f3ee] text-[#171717]">
        {sharedHeader}
        <Ads2Lead bizConfig={bizConfig} adsSeed={adsSeed} />
      </div>
    )
  }

  if (view === 'profile') {
    return (
      <div className="min-h-screen bg-[#f6f3ee] text-[#171717]">
        {sharedHeader}
        <ProfilePage
          bizConfig={bizConfig}
          logoColor={logoColor}
          onLogoColorChange={handleLogoColorChange}
          onSave={saveProfile}
        />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f3ee] text-[#171717]">
      {sharedHeader}
      <main className="mx-auto flex w-full max-w-[1480px] flex-col gap-5 px-4 pb-8 pt-5 sm:px-6 lg:px-8">
        <StatsPanel stats={stats} />
        <KanbanBoard columns={columns} onDeleteCard={deleteCard} onMoveCard={moveCard} />
      </main>
    </div>
  )
}
