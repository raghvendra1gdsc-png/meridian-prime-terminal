import pytest
from httpx import AsyncClient, ASGITransport
from src.main import app
from src.services.buffett_library import get_buffett_service


@pytest.mark.asyncio
async def test_analyst_consensus_service():
    svc = get_buffett_service()
    data = await svc.get_analyst_consensus("AAPL")
    
    assert data["symbol"] == "AAPL"
    assert "targetCorridor" in data
    assert data["targetCorridor"]["targetMean"] > 0
    assert "ratingsBreakdown" in data
    assert data["ratingsBreakdown"]["totalAnalysts"] > 0
    assert "upgradesDowngrades" in data
    assert len(data["upgradesDowngrades"]) > 0


@pytest.mark.asyncio
async def test_factor_radar_service():
    svc = get_buffett_service()
    data = await svc.get_factor_radar("NVDA")
    
    assert data["symbol"] == "NVDA"
    assert 0 <= data["overallFactorScore"] <= 100
    assert len(data["factors"]) == 6
    
    factor_names = [f["factor"] for f in data["factors"]]
    assert "Valuation" in factor_names
    assert "Growth" in factor_names
    assert "Moat / Profitability" in factor_names


@pytest.mark.asyncio
async def test_dcf_sensitivity_matrix_service():
    svc = get_buffett_service()
    data = await svc.generate_dcf_sensitivity_matrix("MSFT", base_wacc=8.5, base_growth=10.0)
    
    assert data["symbol"] == "MSFT"
    assert len(data["waccHeaders"]) == 5
    assert len(data["growthHeaders"]) == 5
    assert len(data["matrix"]) == 5
    assert len(data["matrix"][0]) == 5
    
    # Check that lower WACC and higher growth yield higher fair value
    top_right_fair_value = data["matrix"][0][-1]["fairValue"]
    bottom_left_fair_value = data["matrix"][-1][0]["fairValue"]
    assert top_right_fair_value > bottom_left_fair_value


@pytest.mark.asyncio
async def test_flagship_api_routes():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        r_anr = await ac.get("/api/equity/AAPL/analysts")
        assert r_anr.status_code == 200
        assert "targetCorridor" in r_anr.json()

        r_radar = await ac.get("/api/equity/AAPL/radar")
        assert r_radar.status_code == 200
        assert "overallFactorScore" in r_radar.json()

        r_dcf = await ac.get("/api/equity/AAPL/dcf-matrix?wacc=8.0&growth=9.0")
        assert r_dcf.status_code == 200
        assert len(r_dcf.json()["matrix"]) == 5
