"""
Unit tests for Maritime AIS Telemetry & Choke Point Service
"""

import pytest
from src.services.maritime_ais import get_maritime_service, CHOKE_POINTS, INSTITUTIONAL_FLEET_BENCHMARK


@pytest.mark.asyncio
async def test_maritime_telemetry_payload():
    service = get_maritime_service()
    data = await service.get_maritime_telemetry()
    
    assert "summary" in data
    assert "chokePoints" in data
    assert "vessels" in data
    
    summary = data["summary"]
    assert summary["activeVesselsTracked"] >= 100
    assert summary["totalCargoValueUsd"] > 0
    assert summary["chokePointsMonitored"] == len(CHOKE_POINTS)
    
    # Check vessel structure
    vessels = data["vessels"]
    assert len(vessels) >= 100
    first_vessel = vessels[0]
    assert "imo" in first_vessel
    assert "name" in first_vessel
    assert "vesselType" in first_vessel
    assert "speed" in first_vessel
    assert "lat" in first_vessel
    assert "lon" in first_vessel
    assert "cargoPayload" in first_vessel


@pytest.mark.asyncio
async def test_choke_points_coverage():
    service = get_maritime_service()
    data = await service.get_maritime_telemetry()
    
    choke_ids = {c["id"] for c in data["chokePoints"]}
    assert "HORMUZ" in choke_ids
    assert "MALACCA" in choke_ids
    assert "SUEZ" in choke_ids
    assert "ROTTERDAM" in choke_ids
    assert "PANAMA" in choke_ids
    assert "BAB_EL_MANDEB" in choke_ids
