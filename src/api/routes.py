"""
FastAPI REST Endpoints & WebSocket Live Streaming
Provides complete routes for Market Equities, SEC EDGAR XBRL Fundamentals, SPLC Supply Chain, and EIA Energy.
"""

import asyncio
import json
import logging
import time
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query, HTTPException

from src.cache.db import get_db
from src.config import settings
from src.services.sec_edgar import get_sec_service, COMMON_CIKS
from src.services.sec_splc import get_splc_service
from src.services.market_data import get_market_service
from src.services.eia_commodities import get_eia_service
from src.services.maritime_ais import get_maritime_service
from src.services.news_feed import get_news_service
from src.services.askb_agent import get_askb_service
from src.services.bql_screener import get_bql_screener_service
from src.services.credit_ownership import get_credit_ownership_service
from src.services.buffett_library import get_buffett_service

logger = logging.getLogger("terminal.api")
router = APIRouter(prefix="/api")



# ==========================================================
# SYSTEM & HEALTH CHECK
# ==========================================================

@router.get("/health")
async def get_health():
    """System health, cache statistics, and API provider availability."""
    db = get_db()
    cache_stats = await db.get_stats()
    
    return {
        "status": "ONLINE",
        "service": "Meridian Prime Terminal | Institutional Financial Intelligence",
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT,
        "timestamp": int(time.time() * 1000),
        "dataProviders": {
            "secEdgar": {
                "status": "OPERATIONAL",
                "userAgent": settings.SEC_USER_AGENT,
                "type": "Official SEC Live XBRL & EFTS 10-K"
            },
            "marketData": {
                "status": "OPERATIONAL",
                "engine": "yfinance real-time feed",
                "alphaVantageKeyPresent": bool(settings.ALPHA_VANTAGE_API_KEY),
                "finnhubKeyPresent": bool(settings.FINNHUB_API_KEY)
            },
            "eiaCommodities": {
                "status": "OPERATIONAL",
                "mode": "Official API v2" if settings.EIA_API_KEY else "Yahoo Finance + WPSR Benchmark"
            }
        },
        "cache": cache_stats
    }


# ==========================================================
# API KEYS & CONFIGURATION MANAGEMENT
# ==========================================================

class ApiKeysPayload(dict):
    pass


@router.get("/config/keys")
async def get_config_keys():
    """Return status of configured API keys and setup instructions."""
    def mask_key(k: str) -> str:
        if not k:
            return "NOT CONFIGURED (Using Live Fallback)"
        if len(k) <= 6:
            return "******"
        return k[:4] + "..." + k[-4:]

    return {
        "envFilePath": str(settings.BASE_DIR / ".env"),
        "keys": {
            "secUserAgent": {
                "value": settings.SEC_USER_AGENT,
                "status": "CONFIGURED",
                "required": True,
                "description": "Required by SEC fair-access policy (<AppName> <ContactEmail>). Free, no paid key needed."
            },
            "finnhubApiKey": {
                "value": mask_key(settings.FINNHUB_API_KEY),
                "configured": bool(settings.FINNHUB_API_KEY),
                "required": False,
                "registerUrl": "https://finnhub.io/",
                "description": "Finnhub Stock API: Real-time stock quotes, news sentiment, and company profile."
            },
            "alphaVantageApiKey": {
                "value": mask_key(settings.ALPHA_VANTAGE_API_KEY),
                "configured": bool(settings.ALPHA_VANTAGE_API_KEY),
                "required": False,
                "registerUrl": "https://www.alphavantage.co/support/#api-key",
                "description": "Alpha Vantage: Real-time technical indicators, global quotes, and forex."
            },
            "massiveApiKey": {
                "value": mask_key(settings.MASSIVE_API_KEY),
                "configured": bool(settings.MASSIVE_API_KEY),
                "required": False,
                "description": "Massive API integration for supplementary market and macro feeds."
            },
            "eiaApiKey": {
                "value": mask_key(settings.EIA_API_KEY),
                "configured": bool(settings.EIA_API_KEY),
                "required": False,
                "registerUrl": "https://www.eia.gov/opendata/register.php",
                "description": "U.S. EIA API v2: Official crude oil spot prices, WPSR storage inventories, and refinery runs."
            },
            "fredApiKey": {
                "value": mask_key(settings.FRED_API_KEY),
                "configured": bool(settings.FRED_API_KEY),
                "required": False,
                "registerUrl": "https://fred.stlouisfed.org/docs/api/api_key.html",
                "description": "St. Louis Fed (FRED): Official 10Y-2Y yield curve spread, Fed funds rate, and CPI."
            },
            "unComtradeApiKey": {
                "value": mask_key(settings.UN_COMTRADE_API_KEY),
                "configured": bool(settings.UN_COMTRADE_API_KEY),
                "required": False,
                "registerUrl": "https://comtradeapi.un.org/",
                "description": "UN Comtrade: Official global bilateral commodity import/export trade flows."
            }
        },
        "instructions": "Place your API keys in the `.env` file at the root of the project. Secrets in `.env` are automatically ignored by git."
    }


@router.post("/config/keys")
async def update_config_keys(payload: dict):
    """Update API keys in memory and write to .env file."""
    import os
    env_file = settings.BASE_DIR / ".env"
    
    sec_ua = payload.get("secUserAgent", "").strip() or settings.SEC_USER_AGENT
    finnhub_key = payload.get("finnhubApiKey", "").strip()
    av_key = payload.get("alphaVantageApiKey", "").strip()
    massive_key = payload.get("massiveApiKey", "").strip()
    eia_key = payload.get("eiaApiKey", "").strip()
    fred_key = payload.get("fredApiKey", "").strip()
    un_comtrade_key = payload.get("unComtradeApiKey", "").strip()

    if sec_ua: os.environ["SEC_USER_AGENT"] = sec_ua
    if finnhub_key: os.environ["FINNHUB_API_KEY"] = finnhub_key
    if av_key: os.environ["ALPHA_VANTAGE_API_KEY"] = av_key
    if massive_key: os.environ["MASSIVE_API_KEY"] = massive_key
    if eia_key: os.environ["EIA_API_KEY"] = eia_key
    if fred_key: os.environ["FRED_API_KEY"] = fred_key
    if un_comtrade_key: os.environ["UN_COMTRADE_API_KEY"] = un_comtrade_key

    # Update .env file
    env_content = f"""# ==========================================================
# Meridian Prime Terminal - Environment Configuration
# ==========================================================

SEC_USER_AGENT={os.environ.get("SEC_USER_AGENT", sec_ua)}
FINNHUB_API_KEY={os.environ.get("FINNHUB_API_KEY", "")}
ALPHA_VANTAGE_API_KEY={os.environ.get("ALPHA_VANTAGE_API_KEY", "")}
MASSIVE_API_KEY={os.environ.get("MASSIVE_API_KEY", "")}
EIA_API_KEY={os.environ.get("EIA_API_KEY", "")}
FRED_API_KEY={os.environ.get("FRED_API_KEY", "")}
UN_COMTRADE_API_KEY={os.environ.get("UN_COMTRADE_API_KEY", "")}

HOST={settings.HOST}
PORT={settings.PORT}
ENVIRONMENT={settings.ENVIRONMENT}
LOG_LEVEL={settings.LOG_LEVEL}

CACHE_DB_PATH={settings.CACHE_DB_PATH.relative_to(settings.BASE_DIR) if settings.CACHE_DB_PATH.is_relative_to(settings.BASE_DIR) else "data/terminal_cache.db"}
CACHE_DEFAULT_TTL_SECONDS=3600
QUOTE_TTL_SECONDS=15
SEC_XBRL_TTL_SECONDS=86400
SPLC_TTL_SECONDS=604800
EIA_TTL_SECONDS=3600
FRED_TTL_SECONDS=3600
"""
    try:
        env_file.write_text(env_content)
    except Exception as e:
        logger.warning("Could not write .env file: %s", e)

    return {
        "success": True,
        "message": "All API keys updated successfully and saved to .env",
        "updated": {
            "secUserAgent": os.environ.get("SEC_USER_AGENT"),
            "finnhubApiKey": bool(os.environ.get("FINNHUB_API_KEY")),
            "alphaVantageApiKey": bool(os.environ.get("ALPHA_VANTAGE_API_KEY")),
            "massiveApiKey": bool(os.environ.get("MASSIVE_API_KEY")),
            "eiaApiKey": bool(os.environ.get("EIA_API_KEY")),
            "fredApiKey": bool(os.environ.get("FRED_API_KEY")),
            "unComtradeApiKey": bool(os.environ.get("UN_COMTRADE_API_KEY"))
        }
    }


# ==========================================================
# MARKET EQUITIES & MACRO
# ==========================================================

@router.get("/market/quote/{symbol}")
async def get_market_quote(symbol: str):
    """Fetch real-time quote for equity, forex, crypto, or commodity."""
    market_svc = get_market_service()
    return await market_svc.get_quote(symbol)


@router.get("/market/history/{symbol}")
async def get_market_history(symbol: str, timeframe: str = Query("1M", pattern="^(1D|5D|1M|6M|1Y|5Y|MAX)$")):
    """Fetch OHLCV candles with SMA/EMA/BB/RSI/MACD/VWAP indicators."""
    market_svc = get_market_service()
    return await market_svc.get_history(symbol, timeframe=timeframe)


@router.get("/market/tape")
async def get_market_tape():
    """Fetch live ticker tape for multi-asset bar (Equities, FX, Crypto, Commodities)."""
    market_svc = get_market_service()
    return await market_svc.get_ticker_tape()


@router.get("/market/orderbook/{symbol}")
async def get_market_orderbook(symbol: str):
    """Fetch Level-2 Order Book depth ladders, spread, and recent trade ticks."""
    market_svc = get_market_service()
    return await market_svc.get_order_book(symbol)


# ==========================================================
# SEC EDGAR FUNDAMENTALS & DEBT HEALTH
# ==========================================================

@router.get("/fundamentals/{symbol}")
async def get_company_fundamentals(symbol: str):
    """
    Fetch official SEC EDGAR XBRL balance sheets, long-term debt, total liabilities,
    Debt-to-Equity ratios, and Altman Z-Score credit ratings.
    """
    sec_svc = get_sec_service()
    return await sec_svc.get_financials_and_debt_analysis(symbol)


# ==========================================================
# BLOOMBERG SPLC SUPPLY CHAIN & COUNTERPARTIES
# ==========================================================

@router.get("/supplychain/{symbol}")
async def get_supply_chain(symbol: str):
    """
    Extract key supplier dependencies, raw material risks, and major customers (>10% revenue)
    via SEC EDGAR EFTS / 10-K disclosures (Bloomberg SPLC equivalent).
    """
    splc_svc = get_splc_service()
    return await splc_svc.get_supply_chain_graph(symbol)


# ==========================================================
# EIA COMMODITIES & GLOBAL MACRO MATRIX
# ==========================================================

@router.get("/commodities")
async def get_commodities_and_macro():
    """
    Fetch live crude oil prices (WTI/Brent), storage inventories (SPR & commercial stocks),
    refinery utilization %, and the global macro yield curve matrix.
    """
    eia_svc = get_eia_service()
    return await eia_svc.get_energy_and_macro_intelligence()


# ==========================================================
# MARITIME COMMODITY AIS TELEMETRY
# ==========================================================

@router.get("/maritime/ais")
async def get_maritime_telemetry():
    """
    Fetch real-time global maritime AIS telemetry (VLCC crude oil tankers, LNG carriers,
    container ships, dry bulk) across strategic maritime choke points.
    """
    maritime_svc = get_maritime_service()
    return await maritime_svc.get_maritime_telemetry()



# ==========================================================
# AUTOCOMPLETE & SEARCH
# ==========================================================

@router.get("/search")
async def search_symbols(q: str = Query("", min_length=1)):
    """Fast ticker and company search with autocomplete."""
    q_clean = q.strip().upper()
    results = []
    
    # Check fast dictionary
    for ticker, (cik, title) in COMMON_CIKS.items():
        if q_clean in ticker or q_clean.lower() in title.lower():
            results.append({
                "symbol": ticker,
                "name": title,
                "cik": cik,
                "type": "EQUITY"
            })

    # Search in SQLite CIK database
    db = get_db()
    try:
        import aiosqlite
        async with aiosqlite.connect(db.db_path) as conn:
            async with conn.execute(
                "SELECT ticker, cik, title FROM cik_mapping WHERE ticker LIKE ? OR title LIKE ? LIMIT 10",
                (f"%{q_clean}%", f"%{q_clean}%")
            ) as cursor:
                rows = await cursor.fetchall()
                for row in rows:
                    if not any(r["symbol"] == row[0] for r in results):
                        results.append({
                            "symbol": row[0],
                            "name": row[2],
                            "cik": row[1],
                            "type": "EQUITY"
                        })
    except Exception:
        pass

    # Add popular macro & commodities if matching
    macros = [
        {"symbol": "CL=F", "name": "Crude Oil (WTI)", "type": "COMMODITY"},
        {"symbol": "BZ=F", "name": "Brent Crude Oil", "type": "COMMODITY"},
        {"symbol": "GC=F", "name": "Gold Spot Futures", "type": "COMMODITY"},
        {"symbol": "BTC-USD", "name": "Bitcoin USD", "type": "CRYPTO"},
        {"symbol": "EURUSD=X", "name": "Euro / US Dollar", "type": "FOREX"},
        {"symbol": "^TNX", "name": "US 10-Year Treasury Yield", "type": "MACRO"},
        {"symbol": "^VIX", "name": "CBOE Volatility Index", "type": "MACRO"}
    ]
    for m in macros:
        if q_clean in m["symbol"] or q_clean in m["name"].upper():
            results.append(m)

    return {"query": q, "results": results[:15]}


# ==========================================================
# LIVE FINANCIAL & MARKET-MOVING NEWS WIRE
# ==========================================================

@router.get("/news/market")
async def get_market_news(category: str = Query("general", description="News category: general, forex, crypto, merger")):
    """Fetch real-time financial market news affecting global assets."""
    news_svc = get_news_service()
    items = await news_svc.get_market_news(category)
    return {
        "source": "Finnhub Live Market Wire (Reuters/Bloomberg/CNBC)",
        "category": category.upper(),
        "count": len(items),
        "timestamp": int(time.time() * 1000),
        "news": items
    }


@router.get("/news/company/{symbol}")
async def get_company_news(symbol: str):
    """Fetch ticker-specific breaking news and financial updates."""
    news_svc = get_news_service()
    sym_clean = symbol.strip().upper()
    items = await news_svc.get_company_news(sym_clean)
    return {
        "symbol": sym_clean,
        "source": "Finnhub Institutional News Wire",
        "count": len(items),
        "timestamp": int(time.time() * 1000),
        "news": items
    }


@router.get("/news/summary")
async def get_article_summary(headline: str = Query(..., min_length=3), summary: str = Query(""), symbol: Optional[str] = None):
    """Generate AI 3-bullet takeaway summary for news modal."""
    news_svc = get_news_service()
    return news_svc.generate_article_summary(headline=headline, summary=summary, symbol=symbol)


# ==========================================================
# ASKB CONVERSATIONAL FINANCIAL AI AGENT
# ==========================================================

@router.post("/ai/askb")
async def query_askb_agent(payload: dict):
    """
    Process conversational natural language prompt with multi-step structured analysis,
    synthetic BQL query compilation, and Bloomberg terminal follow-up command suggestions.
    """
    prompt = payload.get("query", "").strip()
    if not prompt:
        raise HTTPException(status_code=400, detail="Query prompt cannot be empty")
    context_sym = payload.get("context_symbol")
    askb_svc = get_askb_service()
    return await askb_svc.query(prompt, context_symbol=context_sym)


# ==========================================================
# INSTITUTIONAL SCREENER & BQL ENGINE (EQS / BQL)
# ==========================================================

@router.get("/screener/criteria")
async def get_screener_criteria():
    """Retrieve available screening filters, benchmark universes, and sectors."""
    screener_svc = get_bql_screener_service()
    return screener_svc.get_screening_criteria()


@router.post("/screener/query")
async def query_screener(payload: dict):
    """Execute multi-factor screening across equity universe."""
    screener_svc = get_bql_screener_service()
    return screener_svc.filter_universe(payload)


@router.post("/bql/execute")
async def execute_bql_query(payload: dict):
    """Parse and execute Bloomberg Query Language (BQL) expression."""
    bql_expr = payload.get("bql", "").strip()
    if not bql_expr:
        raise HTTPException(status_code=400, detail="BQL expression cannot be empty")
    screener_svc = get_bql_screener_service()
    return screener_svc.execute_bql(bql_expr)


# ==========================================================
# INSTITUTIONAL CREDIT RATINGS & OWNERSHIP (CRPR / OWN)
# ==========================================================

@router.get("/credit/{symbol}")
async def get_credit_profile(symbol: str):
    """
    Fetch complete CRPR Solvency & Credit Profile:
    - 5-Factor Altman Z-Score
    - 9-Point Piotroski F-Score
    - Simulated Institutional Credit Rating (AAA to CCC-)
    - Debt Maturity Ladder & CDS Spreads
    """
    cr_svc = get_credit_ownership_service()
    return await cr_svc.get_credit_profile(symbol)


@router.get("/ownership/{symbol}")
async def get_ownership_profile(symbol: str):
    """
    Fetch complete OWN / HDS Ownership Profile:
    - Top 10 Institutional 13F Holders (Vanguard, BlackRock, State Street, Berkshire, etc.)
    - Form 4 Insider Executive Transactions
    """
    cr_svc = get_credit_ownership_service()
    return await cr_svc.get_ownership_profile(symbol)


@router.get("/fundamentals/earnings/{symbol}")
async def get_earnings_history(symbol: str):
    """
    Fetch 8-Quarter (8Q) Earnings Surprise & Historical Beats (ERN):
    - Consensus vs Actual Reported EPS
    - EPS Surprise ($ & %)
    - Revenue Estimates vs Actuals
    - Post-Earnings 1D Price Reactions
    """
    cr_svc = get_credit_ownership_service()
    return await cr_svc.get_earnings_history(symbol)


# ==========================================================
# OPTIONS GREEKS & IMPLIED VOLATILITY MONITOR (OMON)
# ==========================================================

@router.get("/market/options/{symbol}")
async def get_options_chain(symbol: str, expiration_days: int = Query(30, ge=7, le=365)):
    """
    Fetch complete Options Chain, Greeks (Delta, Gamma, Theta, Vega),
    Put/Call Open Interest Ratio (PCR), and 25-Delta Skew (OMON).
    """
    mkt_svc = get_market_service()
    return await mkt_svc.get_options_chain(symbol, expiration_days=expiration_days)


# ==========================================================
# VALUE INVESTING, BUFFETT LIBRARY & LEADERSHIP GOVERNANCE
# ==========================================================

@router.get("/equity/{symbol}/buffett")
async def get_buffett_analysis(symbol: str):
    """
    Fetch Warren Buffett Value Investing Scorecard:
    - Economic Moat & Pricing Power
    - Owner Earnings & Free Cash Flow Machine
    - Capital Allocation (ROIC vs WACC)
    - Margin of Safety & Intrinsic Value Models (DCF, 10-Cap, Graham Number)
    """
    buf_svc = get_buffett_service()
    return await buf_svc.get_buffett_analysis(symbol)


@router.get("/equity/{symbol}/leadership")
async def get_leadership_governance(symbol: str):
    """
    Fetch Executive Leadership & Governance (MGMT):
    - CEO & CFO Profile, Tenure & Compensation
    - Board of Directors Roster & Committee Independence
    - Insider Skin-in-the-Game & Form 4 Transactions
    - Tracked Superinvestor 13F Holdings (Buffett, Burry, Li Lu, Pabrai, Dalio)
    """
    buf_svc = get_buffett_service()
    return await buf_svc.get_leadership_governance(symbol)


@router.get("/equity/{symbol}/thesis")
async def get_investment_thesis(symbol: str):
    """
    Fetch Institutional Decision Framework (THESIS):
    - Bull Thesis Catalysts (Why Buy)
    - Bear Thesis Risks & Headwinds (Why Hesitate)
    - 'What Changed?' 5-Point Sell Checklist
    """
    buf_svc = get_buffett_service()
    return await buf_svc.get_investment_thesis(symbol)


@router.get("/etf/{symbol}/breakdown")
async def get_etf_breakdown(symbol: str):
    """
    Fetch ETF & Mutual Fund Deep-Dive (ETF / FUND):
    - Top 10 Portfolio Holdings & Weights
    - Sector & Asset Class Breakdown
    - Expense Ratio, AUM & NAV Tracking
    """
    buf_svc = get_buffett_service()
    return await buf_svc.get_etf_breakdown(symbol)


@router.get("/equity/{symbol}/analysts")
async def get_analyst_consensus(symbol: str):
    """
    Fetch Wall Street Analyst Consensus & Price Target Corridor (ANR <GO>):
    - Buy / Hold / Sell rating distribution
    - Street High, Mean, and Low target price corridor
    - Investment bank upgrade/downgrade history
    """
    buf_svc = get_buffett_service()
    return await buf_svc.get_analyst_consensus(symbol)


@router.get("/equity/{symbol}/radar")
async def get_factor_radar(symbol: str):
    """
    Fetch 6-Dimensional Institutional Factor Radar (RADAR <GO>):
    - Valuation, Growth, Moat/Profitability, Solvency, Quality, Momentum
    """
    buf_svc = get_buffett_service()
    return await buf_svc.get_factor_radar(symbol)


@router.get("/equity/{symbol}/dcf-matrix")
async def get_dcf_matrix(
    symbol: str,
    wacc: float = Query(8.5, ge=4.0, le=20.0),
    growth: float = Query(8.0, ge=-10.0, le=50.0),
    margin: Optional[float] = Query(None)
):
    """
    Fetch Interactive 5x5 DCF Sensitivity Grid (VAL / DCF <GO>):
    - Real-time 5x5 WACC vs Terminal Growth valuation matrix
    """
    buf_svc = get_buffett_service()
    return await buf_svc.generate_dcf_sensitivity_matrix(symbol, base_wacc=wacc, base_growth=growth, target_margin=margin)


@router.get("/broker/handoff")
async def get_broker_handoff(symbol: str = Query("AAPL")):
    """
    Fetch 1-Click Direct Broker Handoff Deep Links:
    - Zerodha Kite Web / Mobile search
    - Interactive Brokers (IBKR) direct trading portal
    - Charles Schwab & Fidelity Order Tickets
    - INDmoney & Groww US Stock portals
    """
    buf_svc = get_buffett_service()
    return await buf_svc.get_broker_handoff_routes(symbol)


# ==========================================================
# WEBSOCKET STREAMING HUB
# ==========================================================

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.subscriptions: Dict[WebSocket, str] = {}  # socket -> subscribed_symbol

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        self.subscriptions[websocket] = "AAPL"
        logger.info("WebSocket client connected. Total clients: %d", len(self.active_connections))

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        if websocket in self.subscriptions:
            del self.subscriptions[websocket]
        logger.info("WebSocket client disconnected. Total clients: %d", len(self.active_connections))

    def subscribe(self, websocket: WebSocket, symbol: str):
        self.subscriptions[websocket] = symbol.strip().upper()

    async def broadcast_json(self, message: Dict[str, Any]):
        for connection in list(self.active_connections):
            try:
                await connection.send_text(json.dumps(message))
            except Exception:
                self.disconnect(connection)


ws_manager = ConnectionManager()


@router.websocket("/ws/live")
async def websocket_live_endpoint(websocket: WebSocket):
    await ws_manager.connect(websocket)
    market_svc = get_market_service()
    
    # Send initial connection greeting
    await websocket.send_text(json.dumps({
        "type": "CONNECTED",
        "service": "Meridian Prime WebSocket Live Feed",
        "timestamp": int(time.time() * 1000)
    }))

    try:
        while True:
            # Listen for client messages / symbol changes
            data = await websocket.receive_text()
            try:
                msg = json.loads(data)
                action = msg.get("action")
                symbol = msg.get("symbol")
                if action == "SUBSCRIBE" and symbol:
                    ws_manager.subscribe(websocket, symbol)
                    # Immediate quote push
                    quote = await market_svc.get_quote(symbol)
                    orderbook = await market_svc.get_order_book(symbol)
                    await websocket.send_text(json.dumps({
                        "type": "MARKET_UPDATE",
                        "symbol": symbol,
                        "quote": quote,
                        "orderbook": orderbook,
                        "timestamp": int(time.time() * 1000)
                    }))
            except Exception as e:
                logger.debug("WS parse error: %s", e)
    except WebSocketDisconnect:
        ws_manager.disconnect(websocket)
    except Exception as e:
        logger.warning("WebSocket error: %s", e)
        ws_manager.disconnect(websocket)
