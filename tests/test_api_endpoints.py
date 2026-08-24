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
