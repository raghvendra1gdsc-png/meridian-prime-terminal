"""
Unit tests for U.S. EIA Energy Intelligence & Global Macro Yield Curve Matrix
"""

import pytest
from src.cache.db import get_db
from src.services.eia_commodities import EIACommoditiesService


@pytest.fixture(autouse=True)
async def init_cache_database():
    db = get_db()
    await db.init_db()


@pytest.mark.asyncio
async def test_eia_energy_intelligence():
    service = EIACommoditiesService()
    data = await service.get_energy_and_macro_intelligence()
    
    assert "energyIntelligence" in data
    assert "macroMatrix" in data
    assert "yieldCurve" in data
    assert "commodities" in data
    
    energy = data["energyIntelligence"]
    assert energy["wtiSpot"] > 0
    assert energy["brentSpot"] > 0
    assert "commercialCrudeInventoryMbbl" in energy
    assert "refineryOperableUtilizationPct" in energy


@pytest.mark.asyncio
async def test_macro_yield_curve():
    service = EIACommoditiesService()
    data = await service.get_energy_and_macro_intelligence()
    
    yc = data["yieldCurve"]
    assert "us10YearYield" in yc
    assert "us2YearYield" in yc
    assert "spread10Y2YBps" in yc
    assert "isInverted" in yc
    assert isinstance(yc["isInverted"], bool)
