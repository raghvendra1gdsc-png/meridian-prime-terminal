"""
Unit tests for ASKB Conversational AI Agent & BQL Generator
"""

import pytest
from src.services.askb_agent import get_askb_service


@pytest.mark.asyncio
async def test_askb_debt_query():
    svc = get_askb_service()
    res = await svc.query("Compare TSLA and NVDA debt levels and Altman Z-Score")
    
    assert "analysisSteps" in res
    assert len(res["analysisSteps"]) >= 3
    assert "bulletTakeaways" in res
    assert len(res["bulletTakeaways"]) >= 3
    assert "bqlQuery" in res
    assert "BQL(" in res["bqlQuery"]
    assert "suggestedCommands" in res
    assert len(res["suggestedCommands"]) > 0


@pytest.mark.asyncio
async def test_askb_supply_chain_query():
    svc = get_askb_service()
    res = await svc.query("Show semiconductor supply risks for AAPL")
    
    assert "analysisSteps" in res
    assert "bqlQuery" in res
    assert "SPLC" in res["bqlQuery"] or "SUPPLIER" in res["bqlQuery"]
    assert "suggestedCommands" in res


@pytest.mark.asyncio
async def test_askb_screener_query():
    svc = get_askb_service()
    res = await svc.query("Screen S&P 500 stocks with ROE > 20 and PE < 25")
    
    assert "analysisSteps" in res
    assert "bqlQuery" in res
    assert "ROE" in res["bqlQuery"]
    assert "PE" in res["bqlQuery"]
