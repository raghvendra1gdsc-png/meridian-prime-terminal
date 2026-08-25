"""
Integration tests for FastAPI REST Endpoints
"""

import pytest
from httpx import AsyncClient, ASGITransport
from src.main import app
from src.cache.db import get_db


@pytest.fixture(autouse=True)
async def init_cache_database():
    db = get_db()
    await db.init_db()


@pytest.mark.asyncio
async def test_health_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ONLINE"
        assert "dataProviders" in data


@pytest.mark.asyncio
async def test_market_quote_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/market/quote/AAPL")
        assert response.status_code == 200
        data = response.json()
        assert data["symbol"] == "AAPL"
        assert data["price"] > 0


@pytest.mark.asyncio
async def test_fundamentals_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/fundamentals/AAPL")
        assert response.status_code == 200
        data = response.json()
        assert data["ticker"] == "AAPL"
        assert "balanceSheet" in data
        assert "debtHealthRatios" in data


@pytest.mark.asyncio
async def test_supply_chain_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/supplychain/AAPL")
        assert response.status_code == 200
        data = response.json()
        assert data["ticker"] == "AAPL"
        assert "graph" in data


@pytest.mark.asyncio
async def test_commodities_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/commodities")
        assert response.status_code == 200
        data = response.json()
        assert "energyIntelligence" in data
        assert "macroMatrix" in data


@pytest.mark.asyncio
async def test_askb_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.post("/api/ai/askb", json={"query": "Why did NVDA surge?", "context_symbol": "NVDA"})
        assert response.status_code == 200
        data = response.json()
        assert "bulletTakeaways" in data
        assert "bqlQuery" in data


@pytest.mark.asyncio
async def test_screener_and_bql_endpoints():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Criteria
        crit_res = await client.get("/api/screener/criteria")
        assert crit_res.status_code == 200
        assert "sectors" in crit_res.json()

        # Screener query
        screen_res = await client.post("/api/screener/query", json={"min_market_cap_bn": 100})
        assert screen_res.status_code == 200
        assert "securities" in screen_res.json()

        # BQL execute
        bql_res = await client.post("/api/bql/execute", json={"bql": "BQL(\"MEMBERS('SPX') WHERE ROE > 20\")"})
        assert bql_res.status_code == 200
        assert "securities" in bql_res.json()


@pytest.mark.asyncio
async def test_credit_and_ownership_endpoints():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # CRPR Credit
        cr_res = await client.get("/api/credit/AAPL")
        assert cr_res.status_code == 200
        cr_data = cr_res.json()
        assert "altmanZScore" in cr_data
        assert "piotroskiFScore" in cr_data

        # OWN Ownership
        own_res = await client.get("/api/ownership/AAPL")
        assert own_res.status_code == 200
        own_data = own_res.json()
        assert "topHolders" in own_data
        assert "insiderTransactions" in own_data


@pytest.mark.asyncio
async def test_news_summary_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/news/summary", params={"headline": "Apple Unveils New AI Chips and Record Buyback"})
        assert response.status_code == 200
        data = response.json()
        assert "takeaways" in data
        assert len(data["takeaways"]) == 3


@pytest.mark.asyncio
async def test_options_chain_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/market/options/AAPL?expiration_days=30")
        assert response.status_code == 200
        data = response.json()
        assert data["symbol"] == "AAPL"
        assert "chain" in data
        assert len(data["chain"]) > 0
        assert "atmIV" in data
        assert "putCallRatio" in data
        assert "call" in data["chain"][0]
        assert "delta" in data["chain"][0]["call"]


@pytest.mark.asyncio
async def test_earnings_history_endpoint():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/fundamentals/earnings/AAPL")
        assert response.status_code == 200
        data = response.json()
        assert data["symbol"] == "AAPL"
        assert "history" in data
        assert len(data["history"]) == 8
        assert "beatRatePct" in data
        assert "avgSurprisePct" in data


@pytest.mark.asyncio
async def test_yield_curve_matrix_in_commodities():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        response = await client.get("/api/commodities")
        assert response.status_code == 200
        data = response.json()
        assert "yieldCurve" in data
        yc = data["yieldCurve"]
        assert "tenors" in yc
        assert len(yc["tenors"]) == 11
        assert "historicalCurves" in yc
        assert "spread10Y2YBps" in yc
