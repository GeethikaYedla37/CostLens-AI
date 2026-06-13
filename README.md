<div align="center">
  <img width="1200" alt="CostLens AI control room visual" src="./assets/visuals/costlens-hero-control-room.webp" />
</div>

# CostLens AI

CostLens AI is a hackathon prototype for an HR Cost Intelligence Engine. It turns calendar meetings into project-level people spend, flags meeting waste, and forecasts budget risk using a hybrid attribution model.

## Demo Flow

1. Open **Dashboard** to show project burn, budget risk, anomaly alerts, and estimated savings.
2. Use **Calendar Import** to run the Google Workspace demo sync and see attribution status.
3. Review **Project Burn** and **Meeting Heatmap** to identify expensive recurring meetings.
4. Use **Attribution Queue** to accept, change, or split ambiguous meeting allocations.
5. Finish with **What-If Simulator** to show monthly savings and risk reduction.

## Run Locally

**Prerequisite:** Node.js 20+

```bash
npm install
npm run dev:api
```

In a second terminal:

```bash
npm run dev
```

Then open the local Vite URL printed in the terminal.

## Real Calendar + AI Setup

CostLens now supports a live-data path:

1. Keep `GEMINI_API_KEY` in `.env.local`. It is used only by the local API server.
2. Create a Google OAuth web client in Google Cloud.
3. Add `http://localhost:3000` as an authorized JavaScript origin.
4. Copy the OAuth Client ID into `.env.local` as `VITE_GOOGLE_CLIENT_ID`, or paste it in the Calendar Import screen.
5. Start both servers:

```bash
npm run dev:api
npm run dev
```

The Calendar Import screen will request read-only Google Calendar access, fetch events through the local API, run Gemini analysis, and update the dashboard, project burn, meeting heatmap, and attribution queue.

Live analyses are persisted locally under `.costlens-data/analysis-history.json` for demo continuity.

## Notes

- Seeded demo fixtures remain available for rehearsals.
- Local backend persistence is included for recent analysis history. Swap this for PostgreSQL when moving beyond the hackathon prototype.
- Individual salaries are never shown; the demo uses configurable role bands and aggregated costs.
