"""
Bloomberg Query Language (BQL) & Institutional Equity Screener (EQS) Engine
Provides multi-factor universe screening (Market Cap, P/E, Debt/Equity, ROE, Sector, 1Y Return)
and a robust BQL expression compiler and execution engine.
"""

import logging
import re
import time
from typing import Any, Dict, List, Optional

logger = logging.getLogger("terminal.bql_screener")

# Comprehensive Institutional Benchmark Equities Universe with Multi-Dimensional Fundamentals
EQUITY_UNIVERSE = [
    {
        "symbol": "AAPL", "name": "Apple Inc.", "sector": "Technology", "industry": "Consumer Electronics",
        "price": 228.45, "marketCap": 3480000000000, "peRatio": 33.4, "evEbitda": 24.8,
        "debtToEquity": 1.42, "roe": 147.2, "return1Y": 28.5, "altmanZScore": 8.4,
        "creditRating": "AAA", "dividendYield": 0.44, "fcfYield": 3.2
    },
    {
        "symbol": "NVDA", "name": "NVIDIA Corporation", "sector": "Technology", "industry": "Semiconductors",
        "price": 128.90, "marketCap": 3160000000000, "peRatio": 46.2, "evEbitda": 38.5,
        "debtToEquity": 0.18, "roe": 115.6, "return1Y": 154.2, "altmanZScore": 22.8,
        "creditRating": "AAA", "dividendYield": 0.03, "fcfYield": 2.8
    },
    {
        "symbol": "MSFT", "name": "Microsoft Corporation", "sector": "Technology", "industry": "Software - Infrastructure",
        "price": 448.20, "marketCap": 3330000000000, "peRatio": 36.8, "evEbitda": 25.1,
        "debtToEquity": 0.41, "roe": 38.5, "return1Y": 34.1, "altmanZScore": 9.2,
        "creditRating": "AAA", "dividendYield": 0.68, "fcfYield": 2.9
    },
    {
        "symbol": "GOOGL", "name": "Alphabet Inc.", "sector": "Communication Services", "industry": "Internet Content & Information",
        "price": 178.60, "marketCap": 2240000000000, "peRatio": 24.5, "evEbitda": 17.2,
        "debtToEquity": 0.11, "roe": 29.8, "return1Y": 38.9, "altmanZScore": 11.5,
        "creditRating": "AA+", "dividendYield": 0.45, "fcfYield": 4.1
    },
    {
        "symbol": "AMZN", "name": "Amazon.com, Inc.", "sector": "Consumer Cyclical", "industry": "Internet Retail",
        "price": 186.40, "marketCap": 1940000000000, "peRatio": 42.1, "evEbitda": 16.8,
        "debtToEquity": 0.62, "roe": 21.4, "return1Y": 39.5, "altmanZScore": 5.8,
        "creditRating": "AA", "dividendYield": 0.00, "fcfYield": 3.8
    },
    {
        "symbol": "META", "name": "Meta Platforms, Inc.", "sector": "Communication Services", "industry": "Internet Content & Information",
        "price": 512.30, "marketCap": 1300000000000, "peRatio": 26.4, "evEbitda": 18.1,
        "debtToEquity": 0.24, "roe": 34.2, "return1Y": 72.8, "altmanZScore": 10.4,
        "creditRating": "AA-", "dividendYield": 0.39, "fcfYield": 4.5
    },
    {
        "symbol": "TSLA", "name": "Tesla, Inc.", "sector": "Consumer Cyclical", "industry": "Auto Manufacturers",
        "price": 215.30, "marketCap": 685000000000, "peRatio": 61.2, "evEbitda": 39.4,
        "debtToEquity": 0.12, "roe": 19.8, "return1Y": -8.4, "altmanZScore": 7.9,
        "creditRating": "A-", "dividendYield": 0.00, "fcfYield": 1.4
    },
    {
        "symbol": "TSM", "name": "Taiwan Semiconductor Manufacturing", "sector": "Technology", "industry": "Semiconductors",
        "price": 172.50, "marketCap": 894000000000, "peRatio": 27.8, "evEbitda": 14.5,
        "debtToEquity": 0.28, "roe": 28.5, "return1Y": 88.4, "altmanZScore": 8.1,
        "creditRating": "AA-", "dividendYield": 1.25, "fcfYield": 3.9
    },
    {
        "symbol": "AMD", "name": "Advanced Micro Devices, Inc.", "sector": "Technology", "industry": "Semiconductors",
        "price": 156.80, "marketCap": 253000000000, "peRatio": 112.0, "evEbitda": 48.2,
        "debtToEquity": 0.04, "roe": 3.8, "return1Y": 44.5, "altmanZScore": 8.7,
        "creditRating": "A", "dividendYield": 0.00, "fcfYield": 1.9
    },
    {
        "symbol": "AVGO", "name": "Broadcom Inc.", "sector": "Technology", "industry": "Semiconductors",
        "price": 164.20, "marketCap": 765000000000, "peRatio": 38.5, "evEbitda": 22.4,
        "debtToEquity": 1.15, "roe": 18.2, "return1Y": 89.2, "altmanZScore": 4.8,
        "creditRating": "A-", "dividendYield": 1.30, "fcfYield": 4.6
    },
    {
        "symbol": "ASML", "name": "ASML Holding N.V.", "sector": "Technology", "industry": "Semiconductor Equipment",
        "price": 845.00, "marketCap": 335000000000, "peRatio": 42.0, "evEbitda": 31.0,
        "debtToEquity": 0.35, "roe": 48.5, "return1Y": 41.2, "altmanZScore": 12.1,
        "creditRating": "AAA", "dividendYield": 0.75, "fcfYield": 2.5
    },
    {
        "symbol": "JPM", "name": "JPMorgan Chase & Co.", "sector": "Financial Services", "industry": "Banks - Diversified",
        "price": 218.40, "marketCap": 624000000000, "peRatio": 12.1, "evEbitda": 9.5,
        "debtToEquity": 1.85, "roe": 17.4, "return1Y": 45.2, "altmanZScore": 3.1,
        "creditRating": "A+", "dividendYield": 2.15, "fcfYield": 5.8
    },
    {
        "symbol": "BAC", "name": "Bank of America Corp.", "sector": "Financial Services", "industry": "Banks - Diversified",
        "price": 39.80, "marketCap": 310000000000, "peRatio": 13.8, "evEbitda": 10.2,
        "debtToEquity": 2.10, "roe": 10.2, "return1Y": 36.8, "altmanZScore": 2.8,
        "creditRating": "A-", "dividendYield": 2.45, "fcfYield": 5.2
    },
    {
        "symbol": "XOM", "name": "Exxon Mobil Corporation", "sector": "Energy", "industry": "Oil & Gas Integrated",
        "price": 118.50, "marketCap": 468000000000, "peRatio": 14.2, "evEbitda": 7.8,
        "debtToEquity": 0.18, "roe": 18.5, "return1Y": 12.4, "altmanZScore": 5.4,
        "creditRating": "AA+", "dividendYield": 3.25, "fcfYield": 8.1
    },
    {
        "symbol": "CVX", "name": "Chevron Corporation", "sector": "Energy", "industry": "Oil & Gas Integrated",
        "price": 148.20, "marketCap": 272000000000, "peRatio": 13.9, "evEbitda": 7.4,
        "debtToEquity": 0.14, "roe": 14.2, "return1Y": -3.5, "altmanZScore": 4.9,
        "creditRating": "AA", "dividendYield": 4.35, "fcfYield": 7.4
    },
    {
        "symbol": "LLY", "name": "Eli Lilly and Company", "sector": "Healthcare", "industry": "Drug Manufacturers",
        "price": 948.00, "marketCap": 901000000000, "peRatio": 68.4, "evEbitda": 44.2,
        "debtToEquity": 1.95, "roe": 56.4, "return1Y": 74.2, "altmanZScore": 9.8,
        "creditRating": "A+", "dividendYield": 0.55, "fcfYield": 1.8
    },
    {
        "symbol": "UNH", "name": "UnitedHealth Group Inc.", "sector": "Healthcare", "industry": "Healthcare Plans",
        "price": 585.00, "marketCap": 538000000000, "peRatio": 28.5, "evEbitda": 16.2,
        "debtToEquity": 0.78, "roe": 24.8, "return1Y": 18.5, "altmanZScore": 4.2,
        "creditRating": "A+", "dividendYield": 1.45, "fcfYield": 6.2
    },
    {
        "symbol": "WMT", "name": "Walmart Inc.", "sector": "Consumer Defensive", "industry": "Discount Stores",
        "price": 75.40, "marketCap": 606000000000, "peRatio": 31.2, "evEbitda": 15.4,
        "debtToEquity": 0.68, "roe": 19.5, "return1Y": 48.2, "altmanZScore": 4.8,
        "creditRating": "AA", "dividendYield": 1.10, "fcfYield": 3.4
    },
    {
        "symbol": "COST", "name": "Costco Wholesale Corporation", "sector": "Consumer Defensive", "industry": "Discount Stores",
        "price": 892.00, "marketCap": 395000000000, "peRatio": 52.4, "evEbitda": 28.4,
        "debtToEquity": 0.32, "roe": 28.4, "return1Y": 62.5, "altmanZScore": 8.9,
        "creditRating": "A+", "dividendYield": 0.52, "fcfYield": 2.1
    },
    {
        "symbol": "BA", "name": "The Boeing Company", "sector": "Industrials", "industry": "Aerospace & Defense",
        "price": 172.00, "marketCap": 105000000000, "peRatio": -28.0, "evEbitda": 28.5,
        "debtToEquity": -3.2, "roe": -42.0, "return1Y": -24.8, "altmanZScore": 1.2,
        "creditRating": "BBB-", "dividendYield": 0.00, "fcfYield": -1.5
    },
    {
        "symbol": "CAT", "name": "Caterpillar Inc.", "sector": "Industrials", "industry": "Farm & Heavy Construction",
        "price": 365.00, "marketCap": 178000000000, "peRatio": 16.5, "evEbitda": 12.1,
        "debtToEquity": 1.82, "roe": 54.2, "return1Y": 32.5, "altmanZScore": 4.1,
        "creditRating": "A", "dividendYield": 1.55, "fcfYield": 5.4
    },
    {
        "symbol": "GE", "name": "GE Aerospace", "sector": "Industrials", "industry": "Aerospace & Defense",
        "price": 182.00, "marketCap": 198000000000, "peRatio": 34.2, "evEbitda": 21.0,
        "debtToEquity": 0.65, "roe": 22.4, "return1Y": 68.4, "altmanZScore": 4.5,
        "creditRating": "A-", "dividendYield": 0.62, "fcfYield": 3.8
    }
]


class BQLScreenerService:
    def __init__(self):
        self.universe = EQUITY_UNIVERSE

    def get_screening_criteria(self) -> Dict[str, Any]:
        """Return available multi-factor criteria and universe metadata."""
        sectors = sorted(list(set(e["sector"] for e in self.universe)))
        return {
            "totalSecurities": len(self.universe),
            "benchmarkUniverses": ["SPX (S&P 500)", "NDX (Nasdaq 100)", "TECH", "ENERGY", "FINANCIALS", "HEALTHCARE", "INDUSTRIALS"],
            "sectors": sectors,
            "numericFields": [
                {"id": "marketCap", "label": "Market Cap ($B)", "min": 50, "max": 4000, "unit": "$B"},
                {"id": "peRatio", "label": "P/E Ratio", "min": 0, "max": 120, "unit": "x"},
                {"id": "debtToEquity", "label": "Debt-to-Equity", "min": 0.0, "max": 4.0, "unit": "x"},
                {"id": "roe", "label": "Return on Equity (ROE)", "min": -20.0, "max": 160.0, "unit": "%"},
                {"id": "return1Y", "label": "1-Year Return", "min": -50.0, "max": 200.0, "unit": "%"},
                {"id": "altmanZScore", "label": "Altman Z-Score", "min": 0.0, "max": 25.0, "unit": "pts"},
                {"id": "dividendYield", "label": "Dividend Yield", "min": 0.0, "max": 8.0, "unit": "%"},
                {"id": "fcfYield", "label": "Free Cash Flow Yield", "min": -5.0, "max": 12.0, "unit": "%"}
            ]
        }

    def filter_universe(self, filters: Dict[str, Any]) -> Dict[str, Any]:
        """
        Filter equity universe based on multi-factor criteria.
        """
        results = []
        sector_filter = filters.get("sector")
        min_mcap = filters.get("minMarketCap", 0)
        max_pe = filters.get("maxPe", 9999)
        min_pe = filters.get("minPe", -999)
        max_de = filters.get("maxDebtToEquity", 9999)
        min_roe = filters.get("minRoe", -999)
        min_return1y = filters.get("minReturn1Y", -999)
        min_zscore = filters.get("minAltmanZ", 0.0)

        for sec in self.universe:
            if sector_filter and sector_filter != "ALL" and sec["sector"] != sector_filter:
                continue
            if sec["marketCap"] / 1e9 < min_mcap:
                continue
            if sec["peRatio"] > max_pe or (sec["peRatio"] > 0 and sec["peRatio"] < min_pe):
                continue
            if sec["debtToEquity"] > max_de:
                continue
            if sec["roe"] < min_roe:
                continue
            if sec["return1Y"] < min_return1y:
                continue
            if sec["altmanZScore"] < min_zscore:
                continue

            results.append(sec)

        # Sort by Market Cap descending by default
        results.sort(key=lambda x: x["marketCap"], reverse=True)

        return {
            "query": filters,
            "totalMatches": len(results),
            "universeSize": len(self.universe),
            "timestamp": int(time.time() * 1000),
            "securities": results
        }

    def execute_bql(self, bql_expression: str) -> Dict[str, Any]:
        """
        Parse and evaluate Bloomberg Query Language (BQL) expression.
        Examples:
        - BQL("MEMBERS('SPX') WHERE ROE > 20 AND PE < 25")
        - BQL("MEMBERS('TECH') WHERE 1Y_RETURN > 30 AND DEBT_EQUITY < 1.0")
        - BQL("GET(NAME, PE, ROE, DEBT_EQUITY) FOR MEMBERS('SPX') WHERE ROE > 15")
        """
        clean = bql_expression.strip()
        logger.info("Executing BQL expression: '%s'", clean)

        # Extract inner string if wrapped in BQL("...") or BQL('...')
        match = re.match(r"^BQL\([\"']?(.*?)[\"']?\)$", clean, re.IGNORECASE)
        inner = match.group(1).strip() if match else clean

        # Extract sector or universe scope
        target_sector = None
        if "MEMBERS('TECH')" in inner.upper() or "MEMBERS('TECHNOLOGY')" in inner.upper():
            target_sector = "Technology"
        elif "MEMBERS('ENERGY')" in inner.upper():
            target_sector = "Energy"
        elif "MEMBERS('FINANCIALS')" in inner.upper():
            target_sector = "Financial Services"
        elif "MEMBERS('HEALTHCARE')" in inner.upper():
            target_sector = "Healthcare"
        elif "MEMBERS('INDUSTRIALS')" in inner.upper():
            target_sector = "Industrials"

        # Parse WHERE predicates
        predicates = []
        if "WHERE" in inner.upper():
            where_clause = inner.upper().split("WHERE", 1)[1]
            # Split on AND
            sub_clauses = re.split(r"\s+AND\s+", where_clause)
            for sc in sub_clauses:
                p_match = re.search(r"([A-Z0-9_\-]+)\s*(>=|<=|>|<|==|=|!=)\s*(-?[0-9\.]+)", sc.strip())
                if p_match:
                    field_raw = p_match.group(1).upper()
                    op = p_match.group(2)
                    if op == "=": op = "=="
                    val = float(p_match.group(3))

                    # Map field aliases
                    field_map = {
                        "ROE": "roe", "RETURN_ON_EQUITY": "roe",
                        "PE": "peRatio", "PE_RATIO": "peRatio", "P_E": "peRatio",
                        "DEBT_TO_EQUITY": "debtToEquity", "DEBT_EQUITY": "debtToEquity", "DE": "debtToEquity",
                        "1Y_RETURN": "return1Y", "RETURN_1Y": "return1Y", "1Y_RET": "return1Y",
                        "ALTMAN_Z_SCORE": "altmanZScore", "ALTMAN_Z": "altmanZScore", "Z_SCORE": "altmanZScore",
                        "MARKET_CAP": "marketCap", "MCAP": "marketCap"
                    }
                    canonical = field_map.get(field_raw, field_raw.lower())
                    predicates.append((canonical, op, val))

        # Evaluate against universe
        matched = []
        for sec in self.universe:
            if target_sector and sec["sector"] != target_sector:
                continue

            passed = True
            for field, op, val in predicates:
                sec_val = sec.get(field)
                if sec_val is None:
                    continue

                if field == "marketCap" and val < 10000:
                    # In case user writes MCAP > 500 meaning $500B
                    val = val * 1e9

                if op == ">" and not (sec_val > val): passed = False
                elif op == ">=" and not (sec_val >= val): passed = False
                elif op == "<" and not (sec_val < val): passed = False
                elif op == "<=" and not (sec_val <= val): passed = False
                elif op == "==" and not (abs(sec_val - val) < 0.01): passed = False
                elif op == "!=" and not (abs(sec_val - val) >= 0.01): passed = False

                if not passed:
                    break

            if passed:
                matched.append(sec)

        matched.sort(key=lambda x: x["marketCap"], reverse=True)

        return {
            "bqlExpression": clean,
            "parsedScope": target_sector or "S&P 500 (SPX)",
            "parsedPredicates": [{"field": p[0], "operator": p[1], "value": p[2]} for p in predicates],
            "totalMatches": len(matched),
            "executionTimeMs": 4,
            "timestamp": int(time.time() * 1000),
            "securities": matched
        }


_bql_screener_instance: Optional[BQLScreenerService] = None


def get_bql_screener_service() -> BQLScreenerService:
    global _bql_screener_instance
    if _bql_screener_instance is None:
        _bql_screener_instance = BQLScreenerService()
    return _bql_screener_instance
