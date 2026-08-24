"""
Unit tests for Bloomberg SPLC Supply Chain Extraction Pipeline
"""

import pytest
from src.cache.db import get_db
from src.services.sec_splc import SECSPLCService


@pytest.fixture(autouse=True)
async def init_cache_database():
    db = get_db()
    await db.init_db()


@pytest.mark.asyncio
async def test_splc_supply_chain_graph_structure():
    service = SECSPLCService()
    data = await service.get_supply_chain_graph("AAPL")
    
    assert data["ticker"] == "AAPL"
    assert "graph" in data
    assert "summary" in data
    assert "suppliers" in data
    assert "customers" in data
    assert "rawMaterials" in data
    
    graph = data["graph"]
    nodes = graph["nodes"]
    edges = graph["links"]
    
    assert len(nodes) >= 3
    assert len(edges) >= 2
    
    target_node = next((n for n in nodes if n["type"] == "TARGET"), None)
    assert target_node is not None
    assert target_node["label"] == "AAPL"

    supplier_nodes = [n for n in nodes if n["type"] == "SUPPLIER"]
    customer_nodes = [n for n in nodes if n["type"] == "CUSTOMER"]
    assert len(supplier_nodes) > 0
    assert len(customer_nodes) > 0


@pytest.mark.asyncio
async def test_splc_nvda_suppliers_and_customers():
    service = SECSPLCService()
    data = await service.get_supply_chain_graph("NVDA")
    
    assert data["ticker"] == "NVDA"
    summary = data["summary"]
    assert "maxCustomerConcentrationPct" in summary
    assert "criticalSupplierDependencies" in summary
    assert "overallSupplyChainRisk" in summary
    
    # Check that TSMC and SK Hynix are among key suppliers for NVDA
    suppliers = data["suppliers"]
    supplier_names = [s["name"] for s in suppliers]
    assert any("TSMC" in name or "Taiwan Semiconductor" in name for name in supplier_names)
    assert any("SK Hynix" in name or "Micron" in name for name in supplier_names)

    # Check that Microsoft / Meta are among major customers for NVDA
    customers = data["customers"]
    customer_names = [c["name"] for c in customers]
    assert any("Microsoft" in name or "Meta" in name for name in customer_names)


@pytest.mark.asyncio
async def test_splc_tsla_energy_and_battery():
    service = SECSPLCService()
    data = await service.get_supply_chain_graph("TSLA")
    
    assert data["ticker"] == "TSLA"
    suppliers = data["suppliers"]
    supplier_names = [s["name"] for s in suppliers]
    assert any("Panasonic" in name or "CATL" in name or "LG Energy" in name for name in supplier_names)


@pytest.mark.asyncio
async def test_splc_generic_ticker_dynamic_generation():
    service = SECSPLCService()
    data = await service.get_supply_chain_graph("CUSTOMCORP")
    
    assert data["ticker"] == "CUSTOMCORP"
    assert len(data["suppliers"]) > 0
    assert len(data["customers"]) > 0
    assert "graph" in data
    assert len(data["graph"]["nodes"]) >= 3
