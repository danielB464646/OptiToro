# AI Cost & Usage Intelligence Dashboard — OptiToro

A working prototype of an intelligent AI spend dashboard for a fintech R&D Operations team.

## Tech Stack

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS** — dark-mode fintech theme
- **Recharts** — scatter matrix, stacked bar charts
- **Gemini 1.5 Flash** — live AI insights + natural language querying
- **PapaParse** — client-side CSV ingestion

## Features

- **KPI Cards** — Total Spend, Hours Saved, Cost Per Hour Saved (CPHS), AI Arbitrage Index (AAI)
- **ROI Scatter Matrix** — quadrant chart: High-Yield vs Money-Sink tools
- **Spend Breakdown** — stacked bar chart by department / tool / month
- **Live AI Insight Feed** — real Gemini API call surfaces anomalies and optimization opportunities
- **Natural Language Query Bar** — ask questions about your spend in plain English
- **What-If Simulator** — drag budget sliders to see projected savings
- **Seat Utilization Monitor** — waste detection for per-seat tools

## Getting Started

### 1. Clone & install

```bash
git clone <your-repo-url>
cd OptiToro
npm install
```

### 2. Set up your API key

```bash
cp .env.example .env.local
```

Then edit `.env.local` and add your Gemini API key:

```
GEMINI_API_KEY=your_actual_key_here
```

Get a key at [Google AI Studio](https://aistudio.google.com/apikey).

### 3. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## AI Arbitrage Index (AAI) — Metric Design

The AAI is a normalized 0–100 score measuring how efficiently a tool converts spend into strategic value.

```
Complexity multiplier: High=1.5, Medium=1.0, Low=0.5
Raw Value Score = (hours_saved × multiplier) / cost_usd
AAI = min-max normalize across all tools → 0–100
```

High-complexity AI work (architecture, code generation) earns a value premium. Low-complexity work (summarization, image resizing) is penalized if it uses expensive tools — capturing the opportunity cost of misaligned AI spend.

## Production Scaling Notes

In a production environment, this dashboard would:
- Ingest data via billing API webhooks (OpenAI, Anthropic, Google Cloud billing exports)
- Pull seat utilization from vendor APIs (GitHub, Atlassian, Notion)
- Store to BigQuery / Snowflake with dbt transforms
- Add per-user, per-team RBAC (team leads see only their department)
- Send weekly digest via Slack or email with Gemini-generated summaries