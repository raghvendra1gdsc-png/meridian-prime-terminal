# 🌐 Meridian Prime Terminal — Institutional Financial Intelligence & Analytics Workstation

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110+-009688.svg?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB.svg?style=flat&logo=python&logoColor=white)](https://www.python.org/)
[![Tests](https://img.shields.io/badge/Tests-19%20Passed-brightgreen.svg?style=flat&logo=pytest&logoColor=white)](https://pytest.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Theme: Bloomberg](https://img.shields.io/badge/UI-Bloomberg%20Terminal%20Theme-orange.svg)](https://github.com/raghvendra1gdsc-png/meridian-prime-terminal)

**Meridian Prime Terminal** is a high-performance, institutional-grade Bloomberg Terminal replica and quantitative intelligence platform. It fuses real-time market data streaming, SEC EDGAR XBRL financial statement extraction, multi-tier supply chain network mapping (SPLC), global maritime AIS vessel telemetry, macro yield curve modeling, and real-time portfolio risk analytics into a unified dark-mode trading workstation.

---

## 📸 Key Capabilities & Architectural Overview

```
                          ┌────────────────────────────────────────────────────────┐
                          │            Meridian Prime Web Workstation              │
                          │   (Vanilla JS + Highcharts + D3.js Force Graphs)       │
                          └──────────────────────────┬─────────────────────────────┘
                                                     │  WebSocket & REST (Port 3000)
                          ┌──────────────────────────┴─────────────────────────────┐
                          │               FastAPI High-Speed Core                  │
                          └───────┬──────────────┬──────────────┬──────────────┬───┘
                                  │              │              │              │
                   ┌──────────────▼─────┐ ┌──────▼────────┐ ┌───▼─────────┐ ┌──▼────────────┐
                   │ SEC EDGAR & SPLC   │ │ Real-Time     │ │ EIA Energy  │ │ Maritime AIS   │
                   │ • 10-K/10-Q XBRL   │ │ Market Engine │ │ & Macro     │ │ Choke Points   │
                   │ • Debt Ladders     │ │ • L2 Depth    │ │ • WTI/Brent │ │ • Hormuz/Suez  │
                   │ • Altman Z-Score   │ │ • Tick Stream │ │ • Yield     │ │ • Vessel Fleet │
                   │ • D3 Supply Chain  │ │ • Technicals  │ │   Curves    │ │   Telemetry    │
                   └────────────────────┘ └───────────────┘ └─────────────┘ └──────────────┘
                                  │              │              │              │
                                  └──────────────┼──────────────┴──────────────┘
                                                 │
                                     ┌───────────▼───────────┐
                                     │  SQLite Async Caching │
                                     │ (TTL-driven database) │
                                     └───────────────────────┘
```

---

## ✨ Features

### 1. 📊 Real-Time Market Workstation & Order Book
- **Live Equities & Candlestick Charts**: High-frequency ticks, OHLCV, moving averages (EMA 20/50/200), RSI, MACD, Bollinger Bands, ATR.
- **Level 2 Order Book Depth**: Dynamic 20-level bid/ask depth ladder with volume distribution visualization and real-time spread monitoring.
- **Interactive Command Prompt**: Bloomberg-style function dispatcher (`AAPL US Equity`, `DES`, `FA`, `SPLC`, `AIS`, `VAR`, `PORT`).

### 2. 🏛️ SEC EDGAR & Fundamental Debt Intelligence
- **Automated XBRL Ingestion**: Direct pipeline to SEC EDGAR for Company Facts, balance sheets, income statements, and cash flows.
- **Credit Health & Solvency Models**:
  - **Altman Z-Score** calculation with automated distress zone categorization (Safe, Grey, Distress).
  - **Debt Maturity Schedules**: Current vs. long-term debt breakdowns, maturity concentration ladders, and interest coverage ratios.

### 3. 🕸️ SPLC Supply Chain Network Graph
- **Interactive D3 Force Graph**: Multi-tier visualization of key suppliers, industrial partners, and customer dependencies.
- **Revenue Exposure & Risk Propagation**: Quantifies supplier dependency percentage, lead-time vulnerabilities, and single-source bottlenecks.

### 4. 🛢️ EIA Energy Intelligence & Macro Yield Curves
- **Commodities Dashboard**: Live prices and storage metrics for WTI Crude, Brent Crude, Henry Hub Natural Gas, Gasoline, and Distillate fuel oils.
- **US Treasury Yield Curve**: Complete 3M, 2Y, 5Y, 10Y, and 30Y Treasury curve modeling with automated 10Y–2Y and 10Y–3M inversion alerts.

### 5. 🚢 Global Maritime AIS Vessel Telemetry
- **Geopolitical Choke Point Monitoring**: Live tracker for critical maritime straits (Strait of Hormuz, Bab el-Mandeb, Suez Canal, Panama Canal, Strait of Malacca).
- **Vessel Fleet Analytics**: Cargo, crude oil tanker, and container ship tracking with destination, speed, draught, and congestion index.

### 6. 🧮 Quantitative Portfolio Risk Engine
- **Value at Risk (VaR)**: Parametric (Variance-Covariance) and Historical Simulation VaR at 95% and 99% confidence intervals.
- **Monte Carlo Simulations**: Multi-path Brownian motion price projection engine.
- **Portfolio Analytics**: Position weighting, beta to S&P 500, annualized volatility, Sharpe ratio, and maximum drawdown metrics.

---

## 🚀 Quickstart Guide

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** (Optional, for tooling/linting)
- **uv** (recommended for ultrafast Python packaging) or standard `pip`

### 1. Clone the Repository
```bash
git clone https://github.com/raghvendra1gdsc-png/meridian-prime-terminal.git
cd meridian-prime-terminal
```

### 2. Setup Python Environment
Using `uv`:
```bash
uv venv .venv
source .venv/bin/activate
uv pip install -r requirements.txt
```
Or using standard `python3`:
```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

### 3. Configure Environment Variables
Copy the template configuration:
```bash
cp .env.example .env
```
Edit `.env` to configure your API keys (Finnhub, Alpha Vantage, EIA, FRED) and custom SEC User-Agent.

### 4. Launch the Server
```bash
# Start FastAPI backend on port 3000
python -m src.main
```
Or start in hot-reload development mode:
```bash
uvicorn src.main:app --reload --host 0.0.0.0 --port 3000
```
Open your browser and navigate to: **`http://localhost:3000`**

---

## 🧪 Running the Test Suite

The repository includes a 19-test automated test suite covering API endpoints, SEC EDGAR parsers, SPLC networks, EIA energy intelligence, AIS telemetry, and market depth engines.

```bash
# Run pytest with verbose output
.venv/bin/pytest tests/ -v
```

---

## 📁 Repository Structure

```
meridian-prime-terminal/
├── src/
│   ├── api/
│   │   └── routes.py             # REST API & WebSocket endpoints
│   ├── cache/
│   │   └── db.py                 # SQLite async TTL caching engine
│   ├── services/
│   │   ├── market_data.py        # Real-time quotes, technicals & order book
│   │   ├── sec_edgar.py          # SEC XBRL parser & debt maturity analytics
│   │   ├── sec_splc.py           # SPLC supply chain graph builder
│   │   ├── eia_commodities.py    # Energy commodities & Treasury yield curve
│   │   ├── maritime_ais.py       # Global maritime AIS vessel telemetry
│   │   └── news_feed.py          # Real-time financial news stream
│   ├── config.py                 # Pydantic configuration & env loader
│   ├── main.py                   # FastAPI server entry point
│   └── cli.py                    # Terminal CLI workstation interface
├── js/                           # Workstation frontend modules
├── css/                          # Bloomberg dark & amber terminal themes
├── tests/                        # Pytest automated test suite
├── data/                         # Persistent local SQLite caches
├── Dockerfile                    # Containerization manifest
├── render.yaml                   # Render deployment blueprint
├── vercel.json                   # Vercel serverless configuration
├── requirements.txt              # Python dependencies
└── package.json                  # Workspace scripts & metadata
```

---

## 🐳 Docker & Cloud Deployment

### Docker Container
```bash
# Build the Docker image
docker build -t meridian-prime-terminal .

# Run container on port 3000
docker run -p 3000:3000 --env-file .env meridian-prime-terminal
```

### Render & Vercel
- **Render**: Infrastructure-as-code blueprint provided in [`render.yaml`](render.yaml).
- **Vercel**: Static + serverless proxy configuration in [`vercel.json`](vercel.json).

---

## 🛡️ License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
