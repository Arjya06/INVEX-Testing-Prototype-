# Invex — AI-Powered Mutual Fund Portfolio Advisor

> Build your perfect mutual fund portfolio in 3 minutes

Invex is a robo-advisory web application that profiles Indian retail investors' risk appetite and recommends a personalized combination of equity and debt mutual funds.

## Tech Stack

- **Backend**: Python FastAPI + Uvicorn
- **Frontend**: React.js (Vite) + Tailwind CSS
- **Charts**: Recharts (Pie chart + Line chart)
- **Deployment**: Docker (Google Cloud Run ready)

## Quick Start

### Backend
```bash
cd backend
pip install -r requirements.txt
python main.py
```
Server runs at http://localhost:8000

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Dev server runs at http://localhost:5173

## Features

1. **AI Risk Profiling** — 10-question assessment to classify investors as Conservative, Moderate, or Aggressive
2. **Smart Fund Selection** — Curated Indian mutual funds scored on 3Y returns, Sharpe ratio, and expense ratio
3. **Portfolio Allocation** — Visual equity/debt split with interactive pie chart
4. **Monte Carlo Projections** — 10-year growth simulation with three scenarios
5. **Mobile Responsive** — Works seamlessly on all devices

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/assess` | POST | Submit questionnaire answers, get risk profile |
| `/api/recommend` | POST | Get fund recommendations for a profile |

## Disclaimer

This tool is for educational purposes only and does not constitute SEBI-registered investment advice.
