# EscalateAI

EscalateAI is a production-looking demo for an AI-powered Customer Escalation Manager built for SaaS teams. It combines a React dashboard with a simple Express API route that returns mock escalation intelligence.

## Features

- Modern B2B SaaS dashboard interface
- Complaint intake textarea with sample customer scenarios
- `/api/analyze` backend route with mock classification logic
- Results panel for severity, root cause, churn risk, recommended action, and executive summary
- Responsive layout suitable for founder or investor demos

## Run Locally

Install dependencies:

```bash
npm install
```

Start the React app and API together:

```bash
npm run dev
```

Open the Vite URL shown in the terminal. The frontend proxies `/api` requests to `http://localhost:8787`.

## Production Build

```bash
npm run build
npm start
```

The Express server serves the built frontend from `dist` and exposes the API route at `/api/analyze`.
