# Sports Companion App

Full-stack Sports Companion web app with onboarding, personalized recommendations, notifications, and an AI Sports Companion chat agent.

## Stack
- Frontend: Next.js (App Router)
- Backend: Node.js + Express
- Persistence: JSON file database (`server/src/db/database.json`)
- Data layer: provider abstraction (`mock` and `thesportsdb`)

## Run
1. Install dependencies:
   - `npm install`
2. Start backend:
   - `npm run dev:server`
3. Start frontend:
   - `npm run dev:web`
4. Open:
   - `http://localhost:3000`

Backend runs on `http://localhost:4000` by default.

## Environment
Copy and adjust if needed:

`web/.env.local`
```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:4000
```

`server/.env`
```bash
PORT=4000
SPORTS_DATA_PROVIDER=thesportsdb
THESPORTSDB_API_KEY=3
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

`SPORTS_DATA_PROVIDER` options:
- `mock`: local seeded matches
- `thesportsdb`: fetches live daily events by sport from TheSportsDB API

Agent response generation:
- If `OPENAI_API_KEY` is set, chat route uses OpenAI Responses API.
- If not set or request fails, it falls back to the built-in rule-based Sports Companion logic.

## Product Flows
- Landing page with Today/Trending/Quick Predictions + fast chat entry
- Onboarding (favorite sport, team, level) with dynamic sport/team catalog
- Dashboard (recommendations, best match of day, insights, alerts)
- Chat UI with quick prompts and smart follow-up chips
- Notification endpoints for match/favorite team reminders

## API Summary
- `GET /health`
- `GET /api/config/catalog`
- `POST /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `GET /api/matches/today`
- `GET /api/matches/trending`
- `GET /api/matches/dashboard/:userId`
- `POST /api/chat`
- `GET /api/chat/:userId`
- `POST /api/notifications/subscribe`
- `GET /api/notifications/:userId`

## Tests
- Backend unit tests:
  - `npm --workspace server run test`
