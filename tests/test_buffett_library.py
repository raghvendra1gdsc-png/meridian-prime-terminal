"""
Unit tests for Warren Buffett Due Diligence Library, Leadership Governance,
Superinvestor 13F Tracker, ETF Breakdown & 1-Click Broker Handoff Service
"""

import pytest
from src.services.buffett_library import get_buffett_service


@pytest.mark.asyncio
async def test_buffett_scorecard_and_dcf():
    svc = get_buffett_service()
    res = await svc.get_buffett_analysis("AAPL")

    assert res["symbol"] == "AAPL"
    assert "buffettScore" in res
    assert 0 <= res["buffettScore"] <= 100
    assert res["moatRating"] in ["WIDE MOAT", "NARROW MOAT", "NO MOAT / COMMODITY"]
    assert len(res["moatPillars"]) >= 3

    # Owner Earnings
    oe = res["ownerEarnings"]
    assert oe["ownerEarningsUsd"] > 0
    assert oe["freeCashFlowUsd"] > 0
    assert oe["fcfYieldPct"] > 0

    # Capital Allocation & ROIC
    cap = res["capitalAllocation"]
    assert cap["roicPct"] > 0
    assert cap["waccPct"] > 0
    assert "scorecard" in cap

    # Valuation & Margin of Safety
    val = res["valuation"]
    assert val["dcfFairValue"] > 0
    assert "marginOfSafetyVerdict" in val
    assert val["tenCapRate"] > 0
    assert val["grahamNumber"] > 0


@pytest.mark.asyncio
async def test_leadership_governance_and_13f():
    svc = get_buffett_service()
    res = await svc.get_leadership_governance("AAPL")

    assert res["symbol"] == "AAPL"
    assert "ceo" in res
    assert res["ceo"]["name"] == "Tim Cook"
    assert res["ceo"]["tenureYears"] >= 10

    assert "cfo" in res
    assert len(res["boardOfDirectors"]) >= 3
    assert "skinInTheGame" in res

    # 13F Superinvestors (Buffett/Berkshire, Li Lu)
    assert "superinvestorHoldings" in res
    assert len(res["superinvestorHoldings"]) >= 1
    first_fund = res["superinvestorHoldings"][0]
    assert "investorName" in first_fund
    assert "pctPortfolio" in first_fund


@pytest.mark.asyncio
async def test_investment_thesis_and_sell_checklist():
    svc = get_buffett_service()
    res = await svc.get_investment_thesis("AAPL")

    assert res["symbol"] == "AAPL"
    assert len(res["bullThesis"]) >= 3
    assert len(res["bearThesis"]) >= 3
    assert len(res["sellChecklist"]) == 5

    first_trigger = res["sellChecklist"][0]
    assert "trigger" in first_trigger
    assert "condition" in first_trigger
    assert "status" in first_trigger
    assert isinstance(first_trigger["triggered"], bool)


@pytest.mark.asyncio
async def test_etf_deep_dive_holdings():
    svc = get_buffett_service()
    res = await svc.get_etf_breakdown("SPY")

    assert res["symbol"] == "SPY"
    assert res["expenseRatio"] < 0.20
    assert res["aumUsd"] > 100000000000
    assert len(res["topHoldings"]) == 10
    assert "MSFT" in [h["symbol"] for h in res["topHoldings"]]
    assert len(res["sectorBreakdown"]) > 5


@pytest.mark.asyncio
async def test_broker_handoff_routes():
    svc = get_buffett_service()
    res = await svc.get_broker_handoff_routes("NVDA")

    assert res["symbol"] == "NVDA"
    assert len(res["brokers"]) >= 5
    broker_ids = [b["id"] for b in res["brokers"]]
    assert "zerodha" in broker_ids
    assert "ibkr" in broker_ids
    assert "schwab" in broker_ids
    assert "indmoney" in broker_ids
    assert "groww" in broker_ids
