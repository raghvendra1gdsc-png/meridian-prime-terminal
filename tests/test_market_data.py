"""
Unit tests for Market Data, Technical Overlays, and Level 2 Order Book Depth
"""

import pytest
from src.cache.db import get_db
from src.services.market_data import MarketDataService


@pytest.fixture(autouse=True)
async def init_cache_database():
    db = get_db()
    await db.init_db()


@pytest.mark.asyncio
async def test_live_quotes():
    service = MarketDataService()
    
    quote = await service.get_quote("AAPL")
    assert quote["symbol"] == "AAPL"
    assert quote["price"] > 0
    assert "change" in quote
    assert "volume" in quote
    assert "bid" in quote
    assert "ask" in quote


@pytest.mark.asyncio
async def test_historical_ohlcv_and_indicators():
    service = MarketDataService()
    
    data = await service.get_history("AAPL", timeframe="1M")
    assert data["symbol"] == "AAPL"
    assert "candles" in data
    candles = data["candles"]
    assert len(candles) > 0
    
    sample = candles[-1]
    assert "open" in sample
    assert "high" in sample
    assert "low" in sample
    assert "close" in sample
    assert "volume" in sample
    assert "sma20" in sample
    assert "bbUpper" in sample
    assert "rsi" in sample
    assert "macd" in sample


@pytest.mark.asyncio
async def test_level2_order_book_depth():
    service = MarketDataService()
    
    ob = await service.get_order_book("AAPL")
    assert ob["symbol"] == "AAPL"
    assert "bids" in ob
    assert "asks" in ob
    assert len(ob["bids"]) >= 5
    assert len(ob["asks"]) >= 5
    assert ob["bestBid"] <= ob["bestAsk"]
    assert ob["spread"] >= 0
    assert "depthImbalance" in ob
