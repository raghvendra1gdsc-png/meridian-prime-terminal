"""
Rich-based Bloomberg Terminal In-Console CLI Dashboard
Run directly from terminal: python -m src.cli [TICKER]
Example: python -m src.cli NVDA
"""

import asyncio
import sys
from rich.console import Console
from rich.panel import Panel
from rich.table import Table
from rich.text import Text
from rich.tree import Tree
from rich.columns import Columns
from rich.layout import Layout

from src.cache.db import get_db
from src.services.sec_edgar import get_sec_service
from src.services.sec_splc import get_splc_service
from src.services.market_data import get_market_service
from src.services.eia_commodities import get_eia_service


async def render_cli_dashboard(symbol: str = "AAPL"):
    console = Console()
    console.clear()
    
    symbol_clean = symbol.strip().upper()
    console.print(f"[bold yellow]Loading Meridian Prime Intelligence for [bold green]{symbol_clean}[/bold green]...[/bold yellow]")
    
    # Init DB
    db = get_db()
    await db.init_db()
    
    # Services
    market_svc = get_market_service()
    sec_svc = get_sec_service()
    splc_svc = get_splc_service()
    eia_svc = get_eia_service()

    # Parallel Data Fetching
    quote_task = market_svc.get_quote(symbol_clean)
    orderbook_task = market_svc.get_order_book(symbol_clean)
    sec_task = sec_svc.get_financials_and_debt_analysis(symbol_clean)
    splc_task = splc_svc.get_supply_chain_graph(symbol_clean)
    eia_task = eia_svc.get_energy_and_macro_intelligence()

    quote, orderbook, sec_data, splc_data, eia_data = await asyncio.gather(
        quote_task, orderbook_task, sec_task, splc_task, eia_task
    )

    console.clear()

    # ==========================================================
    # 1. HEADER TICKER BANNER
    # ==========================================================
    price = quote.get("price", 0.0)
    change = quote.get("change", 0.0)
    change_pct = quote.get("changePct", 0.0)
    color = "green" if change >= 0 else "red"
    sign = "+" if change >= 0 else ""

    header_text = Text()
    header_text.append(" MERIDIAN PRIME TERMINAL ", style="bold black on yellow")
    header_text.append(f"  {symbol_clean} ", style="bold white")
    header_text.append(f"${price:,.2f} ", style="bold " + color)
    header_text.append(f"{sign}{change:.2f} ({sign}{change_pct:.2f}%) ", style=color)
    header_text.append(f"| Vol: {quote.get('volume', 0):,} ", style="dim")
    header_text.append(f"| High: ${quote.get('high', 0):,.2f} Low: ${quote.get('low', 0):,.2f} ", style="dim")
    header_text.append(f"| MktCap: ${(quote.get('marketCap', 0)/1e9):,.1f}B ", style="dim")
    header_text.append(" [LIVE]", style="bold green")

    console.print(Panel(header_text, style="yellow", subtitle="INSTITUTIONAL MARKET INTELLIGENCE"))

    # ==========================================================
    # 2. MARKET DEPTH & SEC EDGAR DEBT HEALTH
    # ==========================================================
    # Order Book Table
    ob_table = Table(title=f"LEVEL 2 DEPTH - {symbol_clean}", style="dim", header_style="bold yellow", box=None)
    ob_table.add_column("Bid Size", justify="right", style="green")
    ob_table.add_column("Bid Price", justify="right", style="bold green")
    ob_table.add_column("Ask Price", justify="left", style="bold red")
    ob_table.add_column("Ask Size", justify="left", style="red")

    bids = orderbook.get("bids", [])[:7]
    asks = orderbook.get("asks", [])[:7]
    for b, a in zip(bids, asks):
        ob_table.add_row(f"{b['size']:,}", f"${b['price']:,.2f}", f"${a['price']:,.2f}", f"{a['size']:,}")

    # SEC EDGAR Financials & Debt Solvency
    bs = sec_data.get("balanceSheet", {})
    ratios = sec_data.get("debtHealthRatios", {})
    z_score = ratios.get("altmanZScore", 0.0)
    z_zone = ratios.get("altmanZone", "N/A")
    z_color = "green" if z_zone == "SAFE" else ("yellow" if z_zone == "GREY" else "red")

    sec_table = Table(title=f"SEC EDGAR XBRL FINANCIALS & DEBT - CIK: {sec_data.get('cik', 'N/A')}", header_style="bold cyan", box=None)
    sec_table.add_column("Metric", style="bold white")
    sec_table.add_column("Value", justify="right", style="yellow")
    sec_table.add_column("Credit Ratio", style="bold white")
    sec_table.add_column("Rating", justify="right")

    sec_table.add_row(
        "Total Assets", f"${bs.get('totalAssets', 0)/1e9:,.2f}B",
        "Debt / Equity", f"{ratios.get('debtToEquity', 0):.2f}x"
    )
    sec_table.add_row(
        "Total Liabilities", f"${bs.get('totalLiabilities', 0)/1e9:,.2f}B",
        "Debt / Assets", f"{ratios.get('debtToAssets', 0):.2f}"
    )
    sec_table.add_row(
        "Long-Term Debt", f"${bs.get('longTermDebt', 0)/1e9:,.2f}B",
        "Current Ratio", f"{ratios.get('currentRatio', 0):.2f}x"
    )
    sec_table.add_row(
        "Stockholders Equity", f"${bs.get('stockholdersEquity', 0)/1e9:,.2f}B",
        "Interest Coverage", f"{ratios.get('interestCoverage', 0):.1f}x"
    )
    sec_table.add_row(
        "Total Cash / Liq.", f"${bs.get('totalLiquidity', 0)/1e9:,.2f}B",
        "Altman Z-Score", f"[{z_color}]{z_score:.2f} ({z_zone})[/{z_color}]"
    )

    console.print(Columns([Panel(ob_table, expand=True), Panel(sec_table, expand=True)]))

    # ==========================================================
    # 3. SPLC SUPPLY CHAIN TREE
    # ==========================================================
    splc_tree = Tree(f"[bold yellow]{symbol_clean} - Bloomberg SPLC Supply Chain Network[/bold yellow]")
    
    # Suppliers Branch
    sup_branch = splc_tree.add("[bold cyan]UPSTREAM SUPPLIERS & CRITICAL DEPENDENCIES[/bold cyan]")
    for s in splc_data.get("suppliers", []):
        r_color = "red" if s.get("risk") == "CRITICAL" else ("yellow" if s.get("risk") == "HIGH" else "green")
        sup_branch.add(f"[bold white]{s['name']}[/bold white] ({s.get('category')}) -> [{r_color}]{s.get('component')} [{s.get('pct')}][/{r_color}]")

    # Raw Materials Branch
    mat_branch = splc_tree.add("[bold magenta]RAW MATERIAL RISKS[/bold magenta]")
    for m in splc_data.get("rawMaterials", []):
        mat_branch.add(f"[white]{m.get('material')}[/white] | Use: {m.get('use')} | Risk: [yellow]{m.get('risk')}[/yellow]")

    # Customers Branch
    cust_branch = splc_tree.add("[bold green]DOWNSTREAM MAJOR CUSTOMERS (>10% REVENUE)[/bold green]")
    for c in splc_data.get("customers", []):
        rev = c.get("rev_pct", 0)
        c_color = "bold red" if rev >= 10.0 else "green"
        cust_branch.add(f"[bold white]{c['name']}[/bold white] -> [{c_color}]{rev}% Revenue Exposure ({c.get('concentration')})[/{c_color}]")

    console.print(Panel(splc_tree, title="BLOOMBERG SPLC GRAPH", style="yellow"))

    # ==========================================================
    # 4. EIA COMMODITIES & GLOBAL MACRO MATRIX
    # ==========================================================
    eia_info = eia_data.get("energyIntelligence", {})
    yc = eia_data.get("yieldCurve", {})
    yc_color = "red" if yc.get("isInverted") else "green"

    macro_table = Table(title="EIA ENERGY & GLOBAL MACRO INTELLIGENCE", header_style="bold yellow", box=None)
    macro_table.add_column("Commodity / Metric", style="bold white")
    macro_table.add_column("Price / Value", justify="right", style="yellow")
    macro_table.add_column("Macro Benchmark", style="bold white")
    macro_table.add_column("Level / Status", justify="right")

    macro_table.add_row(
        "Crude Oil (WTI Spot)", f"${eia_info.get('wtiSpot', 0):,.2f}/bbl",
        "US 10Y Treasury", f"{yc.get('us10YearYield', 0):.2f}%"
    )
    macro_table.add_row(
        "Brent Crude Spot", f"${eia_info.get('brentSpot', 0):,.2f}/bbl",
        "US 2Y Treasury", f"{yc.get('us2YearYield', 0):.2f}%"
    )
    macro_table.add_row(
        "U.S. Crude Inventory", f"{eia_info.get('commercialCrudeInventoryMbbl', 0)} mbbl ({eia_info.get('commercialCrudeWeeklyChangeMbbl', 0):+.2f})",
        "10Y-2Y Spread", f"[{yc_color}]{yc.get('spread10Y2YBps', 0):+.1f} bps ({yc.get('statusLabel')})[/{yc_color}]"
    )
    macro_table.add_row(
        "Refinery Utilization", f"{eia_info.get('refineryOperableUtilizationPct', 0)}%",
        "WTI-Brent Spread", f"${eia_info.get('wtiBrentSpread', 0):.2f}"
    )

    console.print(Panel(macro_table, style="cyan"))
    console.print(f"[dim]Data Sources: SEC EDGAR Live XBRL, EFTS 10-K, U.S. EIA API, Yahoo Finance | Cache: OK[/dim]\n")


def main():
    ticker = sys.argv[1] if len(sys.argv) > 1 else "AAPL"
    asyncio.run(render_cli_dashboard(ticker))


if __name__ == "__main__":
    main()
