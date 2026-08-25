"""
Unit tests for Institutional Credit Profile (CRPR) & Ownership (OWN/HDS) Service
"""

import pytest
from src.services.credit_ownership import get_credit_ownership_service


@pytest.mark.asyncio
async def test_credit_profile_altman_z_and_piotroski():
    svc = get_credit_ownership_service()
    res = await svc.get_credit_profile("AAPL")
    
    assert "altmanZScore" in res
    altman = res["altmanZScore"]
    assert altman["score"] > 0
    assert altman["zone"] in ["SAFE ZONE", "GREY ZONE", "DISTRESS ZONE"]
    assert len(altman["factors"]) == 5
    
    assert "piotroskiFScore" in res
    piotroski = res["piotroskiFScore"]
    assert 0 <= piotroski["score"] <= 9
    assert len(piotroski["breakdown"]) == 9
    
    assert "creditRating" in res
    assert res["creditRating"]["rating"] in ["AAA", "AA+", "AA", "AA-", "A+", "A", "BBB+", "BB-"]
    assert "maturitySchedule" in res
    assert len(res["maturitySchedule"]) > 0


@pytest.mark.asyncio
async def test_ownership_profile_holders_and_insiders():
    svc = get_credit_ownership_service()
    res = await svc.get_ownership_profile("AAPL")
    
    assert "topHolders" in res
    assert len(res["topHolders"]) == 10
    first_holder = res["topHolders"][0]
    assert "holder" in first_holder
    assert "shares" in first_holder
    assert "pctOut" in first_holder
    
    assert "insiderTransactions" in res
    assert len(res["insiderTransactions"]) > 0
