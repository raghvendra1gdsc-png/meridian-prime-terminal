"""
Unit tests for SEC EDGAR XBRL Financials & Debt Health Analysis
"""

import pytest
from src.cache.db import get_db
from src.services.sec_edgar import SECEdgarService


@pytest.fixture(autouse=True)
async def init_cache_database():
    db = get_db()
    await db.init_db()


@pytest.mark.asyncio
async def test_sec_cik_resolution():
    service = SECEdgarService()
    
    cik_aapl, title_aapl = await service.resolve_cik("AAPL")
    assert cik_aapl == "0000320193"
    assert "APPLE" in title_aapl.upper()

    cik_msft, title_msft = await service.resolve_cik("MSFT")
    assert cik_msft == "0000789019"
    assert "MICROSOFT" in title_msft.upper()

    cik_nvda, title_nvda = await service.resolve_cik("NVDA")
    assert cik_nvda == "0001045810"
    assert "NVIDIA" in title_nvda.upper()

    cik_tsla, title_tsla = await service.resolve_cik("TSLA")
    assert cik_tsla == "0001318605"
    assert "TESLA" in title_tsla.upper()


@pytest.mark.asyncio
async def test_sec_edgar_financials_and_debt_analysis():
    service = SECEdgarService()
    
    data = await service.get_financials_and_debt_analysis("NVDA")
    
    assert data["ticker"] == "NVDA"
    assert "balanceSheet" in data
    assert "debtHealthRatios" in data
    assert "companyProfile" in data
    
    profile = data["companyProfile"]
    assert "NVIDIA" in profile["name"] or "NVDA" in profile["name"]
    assert "Semiconductor" in profile["sector"] or "Technology" in profile["sector"]
    assert len(profile["description"]) > 20
    
    bs = data["balanceSheet"]
    assert bs["totalAssets"] > 0
    assert bs["totalLiabilities"] > 0
    assert bs["stockholdersEquity"] > 0
    assert "longTermDebt" in bs
    assert "totalLiquidity" in bs
    
    ratios = data["debtHealthRatios"]
    assert ratios["debtToEquity"] >= 0
    assert ratios["debtToAssets"] >= 0
    assert "altmanZScore" in ratios
    assert ratios["altmanZone"] in ["SAFE", "GREY", "DISTRESS"]
    assert ratios["altmanColor"] in ["#00ff66", "#ffaa00", "#ff3333"]


@pytest.mark.asyncio
async def test_sec_historical_trends():
    service = SECEdgarService()
    data = await service.get_financials_and_debt_analysis("AAPL")
    
    trends = data.get("historicalTrends", [])
    assert isinstance(trends, list)
    if trends:
        sample = trends[0]
        assert "date" in sample
        assert "totalAssets" in sample
        assert "totalDebt" in sample
        assert "debtToEquity" in sample
