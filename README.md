# AI Front Desk

**AI-powered operations console for local service businesses.**  
Built at AITX Hackathon — Austin, TX.

AI Front Desk turns inbound customer calls into booked appointments automatically — no human dispatcher needed. It also gives business owners live trend intelligence and a Seedance 2 video ad studio, all in one console.

---

## What it does

### Book — Automated Call Dispatch
Inbound calls hit a GoHighLevel webhook. The AI reads the transcript, classifies the caller's intent (service type, urgency, preferred time), books the next available appointment, sends the customer an SMS confirmation, and moves the job card through a live Kanban board — in under 10 seconds.

### Brainstorm — AI Trend Intelligence
Enter your industry and city. The system pulls live Google Trends data via Apify, runs it through GPT, and surfaces AI automation opportunities tailored to your market — with effort/ROI ratings, implementation steps, and expected outcomes. Results are cached for 30 minutes so repeat views are instant.

### Advertise — Video Ad Studio
Click any trend card to seed the ad builder with copy. Design a static ad (headline, subline, CTA, theme, format). Then open the Video Studio: upload a first and last frame, write or edit the auto-filled prompt, set duration (4–15 s) and resolution (480p / 720p / 1080p), and hit **Cook**. Seedance 2 generates a short video ad. A live progress ring tracks the job until the video is ready to play and download.

---

## Tech stack

| Layer | Stack |
|---|---|
| Backend | Node.js · Express 5 · SSE |
| Frontend | React 18 · Vite · Tailwind CSS |
| AI | OpenAI GPT-4o-mini (intent + brainstorm) |
| Trends | Apify — Google Trends Scraper |
| CRM | GoHighLevel — contacts, calendar, SMS |
| Visual ops | Miro board sync |
| Video AI | Seedance 2 via kie.ai |
| File uploads | Multer · Express static |

---

## Architecture

```
Inbound call (GHL webhook)
        │
        ▼
   Express server  ──── SSE stream ────▶  React dashboard
        │                                   (Kanban board)
        ▼
   Orchestrator
    ├── OpenAI intent classification
    ├── GHL contact + calendar + SMS
    └── Miro board sync

/api/brainstorm
    ├── Apify Google Trends (keyword mode)
    ├── OpenAI brainstorm generation
    └── In-memory TTL cache (30 min)

/api/avatar-ad  (Seedance 2)
    ├── Multer image upload → /uploads/
    ├── POST kie.ai createTask
    └── GET  kie.ai recordInfo (polled every 3 s)
```

---

## Running locally

**1. Backend**
```bash
cd ai-front-desk
cp .env.example .env      # fill in your API keys
npm install
node src/server.js
# runs on http://localhost:3000
```

**2. Dashboard**
```bash
cd dashboard
npm install
npm run dev
# runs on http://localhost:5173
# /api/* and /events proxy to :3000 automatically
```

**3. Simulate a call (no GHL needed)**
```bash
curl http://localhost:3000/webhook/test
```

---

## Environment variables

All variables live in `ai-front-desk/.env`. See `.env.example` for the full list.

| Variable | Purpose |
|---|---|
| `GHL_API_KEY` | GoHighLevel API access |
| `GHL_LOCATION_ID` | GHL sub-account location |
| `GHL_CALENDAR_ID` | Calendar for appointment booking |
| `OPENAI_API_KEY` | GPT-4o-mini for intent + brainstorm |
| `MIRO_ACCESS_TOKEN` | Miro board write access |
| `MIRO_BOARD_ID` | Target Miro board |
| `APIFY_API_TOKEN` | Live Google Trends data (optional) |
| `KIE_API_KEY` | Seedance 2 video generation |
| `APP_BASE_URL` | Public URL for uploaded frames (use ngrok locally) |
| `PORT` | Server port (default: 3000) |

> **Note:** For Seedance 2 video generation, `APP_BASE_URL` must be a publicly reachable URL so kie.ai can fetch uploaded frame images. Run `ngrok http 3000` and set this to your ngrok HTTPS URL.

---

## Repo structure

```
/
├── ai-front-desk/          # Express backend
│   ├── src/
│   │   ├── server.js       # All routes + SSE
│   │   ├── orchestrator.js # Call dispatch workflow
│   │   ├── integrations/   # GHL · Miro · Apify · OpenAI · brainstorm
│   │   ├── utils/          # config · logger · cache
│   │   └── config/         # Business identity (name, industry, tagline)
│   └── .env.example
│
├── dashboard/              # React / Vite frontend
│   ├── public/             # logo.png · AIFrontDesk.mp4 · ad.mp4
│   └── src/
│       ├── App.jsx          # State root + SSE connection
│       └── components/
│           ├── LandingPage.jsx
│           ├── Header.jsx
│           ├── BrainstormPage.jsx
│           ├── Ads2Lead.jsx   # Ad canvas + Video Studio
│           ├── KanbanBoard.jsx
│           └── ProfilePage.jsx
│
└── uploads/                # Temp frame images (gitignored)
```

---

## Demo script

1. Open the dashboard — four dummy HVAC jobs are pre-loaded on the Kanban board
2. Trigger a simulated call: `curl http://localhost:3000/webhook/test`
3. Watch the card appear, move through classification → booked, and stats update live
4. Switch to **Brainstorm** → enter "HVAC" + "Austin, TX" → Generate
5. Click **→ Ad** on any trend card — it navigates to **Advertise** and pre-fills the copy
6. Upload a first frame image, adjust duration and resolution, hit **Cook**
7. Watch the Seedance 2 progress ring fill — play the generated video when done
