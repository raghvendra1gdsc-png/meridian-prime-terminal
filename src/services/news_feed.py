"""
Live Financial & Market-Moving News Wire Service
Integrates Finnhub Market News, Company News, and Yahoo Finance RSS feeds.
Provides categorized breaking stories affecting Equities, Macro/Fed, Commodities, and Forex/Crypto.
"""

import asyncio
import logging
import time
from typing import Any, Dict, List, Optional
import aiohttp
import yfinance as yf

from src.cache.db import get_db
from src.config import settings

logger = logging.getLogger("terminal.news_feed")


class NewsFeedService:
    def __init__(self):
        self.db = get_db()

    async def get_market_news(self, category: str = "general") -> List[Dict[str, Any]]:
        """
        Fetch breaking market-moving news headlines.
        Categories: general, forex, crypto, merger
        """
        cache_key = f"news_market_{category}"
        cached = await self.db.get(cache_key)
        if cached and isinstance(cached, list):
            return cached

        # Check if Finnhub key is present
        if settings.FINNHUB_API_KEY:
            news_items = await self._fetch_finnhub_market_news(category)
            if news_items:
                # Cache for 5 minutes (300s)
                await self.db.set(cache_key, news_items, ttl_seconds=300)
                return news_items

        # Fallback to yfinance market news
        fallback_news = await self._fetch_yfinance_news("SPY")
        await self.db.set(cache_key, fallback_news, ttl_seconds=300)
        return fallback_news

    async def get_company_news(self, symbol: str) -> List[Dict[str, Any]]:
        """Fetch ticker-specific breaking news stories."""
        sym_clean = symbol.strip().upper()
        cache_key = f"news_company_{sym_clean}"
        cached = await self.db.get(cache_key)
        if cached and isinstance(cached, list):
            return cached

        if settings.FINNHUB_API_KEY:
            news_items = await self._fetch_finnhub_company_news(sym_clean)
            if news_items:
                await self.db.set(cache_key, news_items, ttl_seconds=300)
                return news_items

        fallback_news = await self._fetch_yfinance_news(sym_clean)
        await self.db.set(cache_key, fallback_news, ttl_seconds=300)
        return fallback_news

    async def _fetch_finnhub_market_news(self, category: str) -> List[Dict[str, Any]]:
        """Query Finnhub live market news endpoint."""
        url = f"https://finnhub.io/api/v1/news?category={category}&token={settings.FINNHUB_API_KEY}"
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=5)) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        formatted = []
                        for item in data[:25]:
                            formatted.append({
                                "id": str(item.get("id", "")),
                                "headline": item.get("headline", "Breaking Market Update"),
                                "summary": item.get("summary", ""),
                                "source": item.get("source", "Market Wire"),
                                "url": item.get("url", "#"),
                                "category": item.get("category", category).upper(),
                                "datetime": item.get("datetime", int(time.time())),
                                "timeAgo": self._format_time_ago(item.get("datetime", int(time.time()))),
                                "image": item.get("image", "")
                            })
                        return formatted
        except Exception as e:
            logger.warning("Finnhub market news fetch failed: %s", e)
        return []

    async def _fetch_finnhub_company_news(self, symbol: str) -> List[Dict[str, Any]]:
        """Query Finnhub company-specific news endpoint."""
        now = time.strftime("%Y-%m-%d")
        week_ago = time.strftime("%Y-%m-%d", time.localtime(time.time() - 7 * 86400))
        url = f"https://finnhub.io/api/v1/company-news?symbol={symbol}&from={week_ago}&to={now}&token={settings.FINNHUB_API_KEY}"
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(url, timeout=aiohttp.ClientTimeout(total=5)) as resp:
                    if resp.status == 200:
                        data = await resp.json()
                        formatted = []
                        for item in data[:20]:
                            formatted.append({
                                "id": str(item.get("id", "")),
                                "headline": item.get("headline", f"{symbol} Financial Update"),
                                "summary": item.get("summary", ""),
                                "source": item.get("source", "Bloomberg Wire"),
                                "url": item.get("url", "#"),
                                "category": "COMPANY",
                                "symbol": symbol,
                                "datetime": item.get("datetime", int(time.time())),
                                "timeAgo": self._format_time_ago(item.get("datetime", int(time.time()))),
                                "image": item.get("image", "")
                            })
                        return formatted
        except Exception as e:
            logger.warning("Finnhub company news fetch failed for %s: %s", symbol, e)
        return []

    async def _fetch_yfinance_news(self, symbol: str) -> List[Dict[str, Any]]:
        """Fallback to yfinance ticker news."""
        loop = asyncio.get_event_loop()
        def _sync_fetch():
            try:
                t = yf.Ticker(symbol)
                raw_news = t.news or []
                results = []
                for item in raw_news[:15]:
                    results.append({
                        "id": item.get("uuid", str(time.time())),
                        "headline": item.get("title", f"Market Update for {symbol}"),
                        "summary": item.get("publisher", ""),
                        "source": item.get("publisher", "Market News"),
                        "url": item.get("link", "#"),
                        "category": "MARKET",
                        "symbol": symbol,
                        "datetime": item.get("providerPublishTime", int(time.time())),
                        "timeAgo": self._format_time_ago(item.get("providerPublishTime", int(time.time()))),
                        "image": ""
                    })
                return results
            except Exception as e:
                logger.debug("yfinance news fallback error for %s: %s", symbol, e)
                return []
        return await loop.run_in_executor(None, _sync_fetch)

    def _format_time_ago(self, ts: int) -> str:
        """Convert timestamp to human-readable '5m ago', '2h ago', etc."""
        diff = int(time.time()) - ts
        if diff < 60:
            return "Just now"
        elif diff < 3600:
            return f"{diff // 60}m ago"
        elif diff < 86400:
            return f"{diff // 3600}h ago"
        else:
            return f"{diff // 86400}d ago"


_news_service_instance: Optional[NewsFeedService] = None


def get_news_service() -> NewsFeedService:
    global _news_service_instance
    if _news_service_instance is None:
        _news_service_instance = NewsFeedService()
    return _news_service_instance
