"""
Unit tests for BQL Screener Service & Expression Compiler
"""

import pytest
from src.services.bql_screener import get_bql_screener_service


def test_screening_criteria_metadata():
    svc = get_bql_screener_service()
    criteria = svc.get_screening_criteria()
    
    assert "totalSecurities" in criteria
    assert criteria["totalSecurities"] > 15
    assert "sectors" in criteria
    assert "Technology" in criteria["sectors"]


def test_filter_universe_execution():
    svc = get_bql_screener_service()
    
    # Filter high ROE tech stocks
    res = svc.filter_universe({
        "sector": "Technology",
        "minRoe": 20.0,
        "maxPe": 50.0
    })
    
    assert "securities" in res
    assert len(res["securities"]) > 0
    for s in res["securities"]:
        assert s["sector"] == "Technology"
        assert s["roe"] >= 20.0
        assert s["peRatio"] <= 50.0


def test_bql_expression_evaluation():
    svc = get_bql_screener_service()
    
    # Run BQL query
    query = "BQL(\"MEMBERS('SPX') WHERE ROE > 20 AND PE < 35\")"
    res = svc.execute_bql(query)
    
    assert "securities" in res
    assert res["totalMatches"] > 0
    assert len(res["parsedPredicates"]) == 2
    for s in res["securities"]:
        assert s["roe"] > 20.0
        assert s["peRatio"] < 35.0
