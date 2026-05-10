# AI Front Desk

## Project Purpose

**AI Front Desk** is a hackathon prototype that automates inbound customer service workflows for small businesses. It listens to call/webhook events, extracts intent using AI, schedules service appointments, notifies customers, and visualizes the work pipeline in both a live React dashboard and a Miro board.

The current focus is on HVAC-style service workflows (demo business: HVAC Lone Star), but the architecture is designed to support broader business-owner automation like ad creation, trending insights, and CRM-driven follow-up.

---

## Core Idea

- Capture an incoming call event via webhook
- Classify the caller's intent with AI
- Automatically update CRM records in GoHighLevel (GHL)
- Book appointments and send SMS confirmations
- Show call status in real-time on a custom React Kanban dashboard
- Mirror the pipeline visually in a Miro board
- Keep live statistics for operations

---

## Architecture Overview

### 1. Express Server (`src/server.js`)
- Exposes webhook endpoints:
  - `POST /webhook/ghl` — receives GHL call events
  - `GET /webhook/test` — offline test trigger
  - `GET /health` — health check
  - `POST /reset` — resets Miro card layout offsets
- Exposes data endpoints for the dashboard:
  - `GET /events` — SSE stream; sends full board snapshot on connect then live events
  - `GET /api/board` — one-shot JSON snapshot of current board state
  - `GET /api/config` — returns business config (name, tagline, column labels)
- CORS enabled for Vite dev server (`localhost:5173`)
- Maintains a `Set` of active SSE clients and broadcasts events to all of them

### 2. Orchestrator (`src/orchestrator.js`)
- Central workflow engine — implements `handleCall(payload, broadcast)`
- Maintains in-memory `boardCards` array and `stats` object as the source of truth for the dashboard
- Exposes `getBoardState()` and `getStats()` for snapshot requests
- `upsertCard()` keeps card state current as a call progresses
- Orchestrates per-call steps, broadcasting `card` and `stats` events at each stage:
  1. Create incoming card (Miro + in-memory)
  2. Mark as processing
  3. Classify intent via AI
  4. Update card with service type, urgency, summary
  5. Book GHL appointment and send SMS
  6. Finalize booked card with slot label and address

### 3. AI Intent Classification (`src/integrations/claude.js`)
- Uses OpenAI API via `openai` package
- Loads prompt from `src/prompts/intent-classifier.js`
- Extracts structured data:
  - `service_type`, `urgency`, `customer_name`, `preferred_time`, `summary`

### 4. GoHighLevel Integration (`src/integrations/ghl.js`)
- CRM actions: update contact, book appointment, send SMS, query calendar slots
- `findContactByPhone()` — resolves contact from caller phone number
- `getContactById()` — fetches full contact including address for the call card
- `getRecentCall()` — fallback for empty payloads

### 5. Miro Integration (`src/integrations/miro.js`)
- Secondary visualization layer (runs in parallel with the React dashboard)
- Creates and updates call cards on a Miro board
- Moves cards between workflow zones (incoming → booked)
- Updates stats sticky notes
- `resetCardOffsets()` — resets layout state via `/reset` endpoint

### 6. Brainstorm Integration (`src/integrations/brainstorm.js`)
- Fetches live trends from Apify (Google Trends) and Texas datasets (e.g., lottery sales via data.texas.gov API)
- Analyzes Texas data for spikes/trends (e.g., 20% sales increase indicating consumer spending surges)
- Generates AI-powered brainstorm reports with trends, ideas, and local insights
- Utilizes trends to seed ad generation in Ads2Lead, auto-filling prompts with localized themes

### 7. Business Config (`src/config/business.js`)
- Defines the active business identity served to the dashboard:
  - `name`, `industry`, `tagline`, column labels for the Kanban board
- Currently configured for "HVAC Lone Star"

### 8. Configuration and Logging
- `src/utils/config.js` — loads and validates required environment variables
- `src/utils/logger.js` — standard console logging helper

---

## Dashboard (`../dashboard/`)

A separate React/Vite app that serves as the primary operator UI.

### Stack
- React 18 + Vite
- Tailwind CSS
- No external state library — uses SSE for real-time updates

### Key Components
- `App.jsx` — connects to `/events` SSE stream; hydrates cards and stats; merges live card updates
- `Header.jsx` — shows business name, tagline, and live connection status indicator
- `StatsPanel.jsx` — displays calls, bookings, conversion rate, urgent count
- `KanbanBoard.jsx` — three-column grid (Incoming Calls / Booked & Notified / In Progress)
- `CallCard.jsx` — displays per-call: urgency badge, service type, status, customer name, phone, address, time slot, AI summary; color-coded border by urgency level

### Style System

**Font:** Inter (via Tailwind config + `body` CSS)  
**Background:** `#f9f9f8` (warm off-white) — page and card column backgrounds  
**Global reset:** `box-sizing: border-box`, `margin: 0`, `padding: 0`

**Color palette (Tailwind classes in use):**

| Purpose | Color |
|---|---|
| Page background | `#f9f9f8` |
| Cards / header | `white` |
| Card borders | `border-gray-100` |
| Card shadow | `shadow-sm` |
| Primary text | `text-gray-900` |
| Secondary text | `text-gray-500` / `text-gray-400` |
| Dividers | `border-gray-100` |
| Incoming zone | `bg-[#f9f9f8]` |

**Urgency border-left colors on CallCard:**

| Urgency | Border | Badge background | Badge text |
|---|---|---|---|
| urgent | `border-l-red-400` | `bg-red-50` | `text-red-500` |
| high | `border-l-orange-400` | `bg-orange-50` | `text-orange-500` |
| medium | `border-l-yellow-400` | `bg-yellow-50` | `text-yellow-600` |
| low | `border-l-blue-300` | `bg-blue-50` | `text-blue-400` |

**Status badges on CallCard:**

| Zone | Background | Text |
|---|---|---|
| incoming | `bg-gray-100` | `text-gray-500` |
| booked | `bg-green-50` | `text-green-600` |
| inProgress | `bg-purple-50` | `text-purple-600` |

**Miro card colors (hex):**

| State | Color |
|---|---|
| Incoming | `#3b82f6` (blue) |
| Processing | `#f9ab00` (amber) |
| Classified — urgent | per urgency config |
| Booked | `#16a34a` (green) |
| Error | `#f97316` (orange) |

**Component shape language:** `rounded-xl` cards, `rounded-lg` logo badge, `rounded-full` status pills — consistently soft corners throughout.

**Header:** white background, `border-b border-gray-100`, logo badge is `bg-gray-900` (dark square, first letter of business name). Live indicator is a pulsing `bg-green-400` dot or static `bg-gray-300`.

**StatsPanel:** 4-column grid of white `rounded-xl` tiles; label in `text-xs uppercase tracking-wide text-gray-400`; value in `text-3xl font-semibold text-gray-900`.

**KanbanBoard columns:** column header in `text-xs font-semibold text-gray-400 uppercase tracking-widest`; card count in a `rounded-full bg-gray-100 text-gray-300` pill.

---

### Real-Time Flow
1. Dashboard opens `/events` SSE connection
2. Backend sends full board snapshot (`type: 'state'`) immediately
3. As calls are processed, backend pushes `type: 'card'` and `type: 'stats'` events
4. Dashboard upserts cards in-place without a page reload

---

## End-to-End Workflow

1. Incoming webhook from GHL hits `POST /webhook/ghl`
2. `handleCall()` starts; deduplicates by `callId`
3. Phone number resolved → GHL contact looked up → address fetched
4. Miro card created in incoming zone; card broadcast to dashboard SSE clients
5. Transcript sent to OpenAI for intent extraction
6. Card updated with urgency, service type, summary, preferred time
7. Next available GHL calendar slot fetched; appointment booked; SMS sent to customer
8. Card finalized with slot label and moved to booked zone (Miro + dashboard)
9. Live stats updated (calls, booked, conversion %, urgent count)

---

## Key Files

**Backend**
- `src/server.js`
- `src/orchestrator.js`
- `src/config/business.js`
- `src/integrations/ghl.js`
- `src/integrations/miro.js`
- `src/integrations/claude.js`
- `src/integrations/brainstorm.js`
- `src/prompts/intent-classifier.js`
- `src/utils/config.js`
- `src/utils/logger.js`
- `test/simulate-call.js`

**Dashboard**
- `../dashboard/src/App.jsx`
- `../dashboard/src/components/Header.jsx`
- `../dashboard/src/components/StatsPanel.jsx`
- `../dashboard/src/components/KanbanBoard.jsx`
- `../dashboard/src/components/CallCard.jsx`

---

## Environment Variables

Required in `.env` (backend):
- `GHL_API_KEY`
- `GHL_LOCATION_ID`
- `GHL_CALENDAR_ID`
- `OPENAI_API_KEY`
- `MIRO_ACCESS_TOKEN`
- `MIRO_BOARD_ID`
- `PORT` (optional, defaults to 3000)

---

## How to Run

**Backend:**
```bash
cd ai-front-desk
npm install
npm start
```

**Dashboard (dev):**
```bash
cd dashboard
npm install
npm run dev
# Opens at http://localhost:5173
# Proxies /events and /api/* to backend on :3000
```

**Offline simulation:**
```bash
# In backend terminal
curl http://localhost:3000/webhook/test
# or
npm test
```

---

## Current Demo Scenario

Business: HVAC Lone Star

Example call: "My AC broke, it's hot, need help tonight."

The system interprets urgency, service type, and time preference — books an appointment, sends an SMS confirmation, and the operator sees the card move through the Kanban board in real time.

---

## Future Extensions

### Business Owner Features
- Multi-business support (swap `config/business.js` per tenant)
- Owner-facing analytics view beyond the ops dashboard
- Trend-based ad generation using Apify data + AI copy

### Ad Generation Flow
- Fetch trend data from Apify (Google Trends) and Texas Open Data Portal (e.g., lottery sales, mixed beverage receipts, health utilization stats)
- Analyze Texas datasets for local patterns (e.g., sales spikes indicating event-driven demand or seasonal health trends)
- Use AI (Claude/OpenAI) to create ad copy tailored to business type, current demand signals, and Texas-specific insights (e.g., "Celebrate Austin Nights" for lottery surges or "Prioritize Wellness" for health data spikes)
- Deploy into GHL campaigns, email/SMS, or feed directly into Ads2Lead for video prompt auto-fill

### Product Vision
- AI-first operations assistant for local businesses
- Combines CRM, scheduling, customer notifications, and business intelligence
- Evolves into a full "business owner console" with marketing automation and workflow orchestration

---

## Demo / Pitch Points

- Automated call-to-schedule pipeline — zero human dispatch needed
- AI intent classification with structured extraction (urgency, service type, time preference)
- CRM sync and automated customer SMS confirmation
- Real-time React Kanban dashboard for live operator view
- Miro board for visual stakeholder presentation
- Extensible business config — swap the business identity in one file
