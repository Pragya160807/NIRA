# NIRA — Smart Water Planning

A bilingual (English & Hindi), offline-capable Progressive Web App (PWA) built to help communities, farmers, households, and Gram Panchayat leaders across India understand local water conditions and plan practical conservation actions.

## Features

- **Location-aware Water Analysis (`My Water`)**: District-level rainfall, groundwater stress, soil/geology, nearby surface water, and farm demand with plain-language insights and voice playback.
- **Interactive Water Heatmap (`Map`)**: Google Maps integration (`@vis.gl/react-google-maps`) with rainfall, groundwater, water stress, and agriculture heatmap layers, pins, info windows, and an offline regional directory fallback.
- **Water Science Guide (`Understand`)**: Visual, hand-drawn sketch guides explaining aquifers, watershed recharge, pond restoration, and community water planning.
- **AI Water Action Planner (`Solutions`)**: Server-side Gemini endpoint (`POST /api/plan`) that turns district water indicators plus user role, budget, and goal into prioritized steps (`This Week`, `Before Monsoon`, `Long-Term`) with Hindi/English voice playback and one-click saving to Progress.
- **Progress Tracker (`Progress`)**: Save solutions, log field activities, and distinguish user-reported observations from verified records.
- **Offline-Ready PWA**: Service worker caching (`vite-plugin-pwa`) for app assets, hand-drawn sketch illustrations, rainfall snapshots, and saved AI plans.
- **Responsive Hand-Drawn UI**: Flat 2D sketchy aesthetic, animated swimming fish lanes, curved directional arrows, slide-out navigation drawer (navigation, location picker, language toggle, offline toggle, install button), and persistent top-left Go Back navigation.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite 8, Tailwind CSS v4, Lucide Icons, Recharts
- **Maps**: `@vis.gl/react-google-maps`
- **Backend**: Express 4 + `tsx` (`server.ts`)
- **AI**: `@google/genai` (server-side proxy routes `/api/explain` and `/api/plan`)
- **PWA**: `vite-plugin-pwa` (Workbox runtime caching)

## Project Structure

```text
├── index.html                  # App metadata, fonts, PWA meta tags
├── metadata.json               # AI Studio applet metadata
├── package.json                # Dependencies and npm scripts
├── server.ts                   # Express server + Vite middleware + API routes
├── tsconfig.json               # TypeScript configuration
├── vite.config.ts              # Vite + Tailwind + PWA + asset copy plugin
├── .env.example                # Environment variable placeholders
├── public/                     # PWA icons and favicon SVG
└── src/
    ├── main.tsx                # App entry point & Maps auth listener
    ├── index.css               # Tailwind v4 theme, sketch UI styles, animations
    ├── App.tsx                 # Route shell, offline banner, modals
    ├── assets/images/          # Hand-drawn water & watershed sketch assets
    ├── components/             # Header, Footer, IndiaMap, SketchMotifs, Voice, PWA
    ├── context/AppContext.tsx  # App state, route history, voice, offline mode
    ├── data/                   # India districts dataset & EN/HI translations
    ├── engine/                 # Rule-based water analysis & recommendation engine
    ├── hooks/                  # Online status & PWA install prompt hooks
    ├── pages/                  # Home, MyWater, Map, Understand, Solutions, Progress
    ├── types/                  # Shared TypeScript interfaces
    └── utils/                  # Offline cache helpers & Web Speech API voice utils
```

## Getting Started Locally

### Prerequisites

- **Node.js 20+** (recommended) and **npm**

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd <repo-folder>
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your keys:

```bash
cp .env.example .env
```

```env
GEMINI_API_KEY="your-gemini-api-key"
APP_URL="http://localhost:3000"
VITE_GOOGLE_MAPS_API_KEY="your-google-maps-javascript-api-key"
```

- `GEMINI_API_KEY`: Required for `POST /api/explain` and `POST /api/plan` server-side AI features. (The app gracefully falls back to rule-based recommendations if omitted.)
- `VITE_GOOGLE_MAPS_API_KEY`: Required for the live Google Maps view (`Maps JavaScript API`). (If omitted or offline, the map automatically falls back to the regional directory view.)

### 4. Run in Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 5. Type-check & Production Build

```bash
npm run lint
npm run build
```

To run the compiled app with Express + API routes on port 3000:

```bash
NODE_ENV=production npx tsx server.ts
```

*(Note: `npm start` runs `node server.ts`, which requires a Node.js version with native TypeScript execution support such as Node 22.6+/23+, or use `npx tsx server.ts` on older Node versions.)*
