"""
Async SQLite Persistent Caching Layer
Provides persistent storage, TTL expiry, and fast lookup for SEC filings, market quotes, and SPLC data.
"""

import json
import time
import asyncio
import logging
from typing import Any, Optional, Dict, Tuple
from pathlib import Path
import aiosqlite

from src.config import settings

logger = logging.getLogger("terminal.cache")


class CacheDB:
    def __init__(self, db_path: Optional[Path] = None):
        self.db_path = db_path or settings.CACHE_DB_PATH
        self._lock = asyncio.Lock()
        self._stats = {"hits": 0, "misses": 0, "sets": 0}

    async def init_db(self):
        """Initialize SQLite database tables and indexes."""
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        async with aiosqlite.connect(self.db_path) as db:
            await db.execute("PRAGMA journal_mode=WAL;")
            await db.execute("PRAGMA synchronous=NORMAL;")
            
            # HTTP / General Cache table
            await db.execute("""
                CREATE TABLE IF NOT EXISTS http_cache (
                    cache_key TEXT PRIMARY KEY,
                    endpoint TEXT,
                    data_json TEXT NOT NULL,
                    expires_at REAL NOT NULL,
                    created_at REAL NOT NULL
                )
            """)
            await db.execute("""
                CREATE INDEX IF NOT EXISTS idx_http_cache_expires 
                ON http_cache(expires_at)
            """)

            # SEC Ticker to CIK mapping table
            await db.execute("""
                CREATE TABLE IF NOT EXISTS cik_mapping (
                    ticker TEXT PRIMARY KEY,
                    cik TEXT NOT NULL,
                    title TEXT NOT NULL,
                    updated_at REAL NOT NULL
                )
            """)

            # SEC SPLC (Supply Chain) cached graph table
            await db.execute("""
                CREATE TABLE IF NOT EXISTS splc_cache (
                    ticker TEXT PRIMARY KEY,
                    graph_json TEXT NOT NULL,
                    snippets_json TEXT NOT NULL,
                    expires_at REAL NOT NULL,
                    updated_at REAL NOT NULL
                )
            """)

            await db.commit()
            logger.info("CacheDB initialized at %s", self.db_path)

    async def get(self, key: str) -> Optional[Any]:
        """Retrieve unexpired value from cache by key."""
        now = time.time()
        try:
            async with aiosqlite.connect(self.db_path) as db:
                async with db.execute(
                    "SELECT data_json, expires_at FROM http_cache WHERE cache_key = ?",
                    (key,)
                ) as cursor:
                    row = await cursor.fetchone()
                    if row:
                        data_json, expires_at = row
                        if expires_at > now:
                            self._stats["hits"] += 1
                            return json.loads(data_json)
                        else:
                            # Expired entry, remove it
                            await db.execute("DELETE FROM http_cache WHERE cache_key = ?", (key,))
                            await db.commit()
        except Exception as e:
            logger.warning("Cache get error for key %s: %s", key, e)

        self._stats["misses"] += 1
        return None

    async def set(self, key: str, data: Any, ttl_seconds: int, endpoint: str = ""):
        """Store value in cache with specified TTL in seconds."""
        now = time.time()
        expires_at = now + ttl_seconds
        try:
            data_json = json.dumps(data)
            async with self._lock:
                async with aiosqlite.connect(self.db_path) as db:
                    await db.execute(
                        """
                        INSERT INTO http_cache (cache_key, endpoint, data_json, expires_at, created_at)
                        VALUES (?, ?, ?, ?, ?)
                        ON CONFLICT(cache_key) DO UPDATE SET
                            endpoint = excluded.endpoint,
                            data_json = excluded.data_json,
                            expires_at = excluded.expires_at,
                            created_at = excluded.created_at
                        """,
                        (key, endpoint, data_json, expires_at, now)
                    )
                    await db.commit()
                    self._stats["sets"] += 1
        except Exception as e:
            logger.warning("Cache set error for key %s: %s", key, e)

    async def get_cik(self, ticker: str) -> Optional[Tuple[str, str]]:
        """Get cached CIK and company title for ticker."""
        try:
            async with aiosqlite.connect(self.db_path) as db:
                async with db.execute(
                    "SELECT cik, title FROM cik_mapping WHERE ticker = ?",
                    (ticker.upper(),)
                ) as cursor:
                    row = await cursor.fetchone()
                    if row:
                        return row[0], row[1]
        except Exception as e:
            logger.warning("Error getting CIK for %s: %s", ticker, e)
        return None

    async def set_cik(self, ticker: str, cik: str, title: str):
        """Save CIK mapping for ticker."""
        now = time.time()
        try:
            async with self._lock:
                async with aiosqlite.connect(self.db_path) as db:
                    await db.execute(
                        """
                        INSERT INTO cik_mapping (ticker, cik, title, updated_at)
                        VALUES (?, ?, ?, ?)
                        ON CONFLICT(ticker) DO UPDATE SET
                            cik = excluded.cik,
                            title = excluded.title,
                            updated_at = excluded.updated_at
                        """,
                        (ticker.upper(), str(cik), title, now)
                    )
                    await db.commit()
        except Exception as e:
            logger.warning("Error setting CIK for %s: %s", ticker, e)

    async def set_bulk_ciks(self, mapping_list: list):
        """Bulk insert CIK mappings from company_tickers.json."""
        now = time.time()
        try:
            async with self._lock:
                async with aiosqlite.connect(self.db_path) as db:
                    await db.executemany(
                        """
                        INSERT INTO cik_mapping (ticker, cik, title, updated_at)
                        VALUES (?, ?, ?, ?)
                        ON CONFLICT(ticker) DO UPDATE SET
                            cik = excluded.cik,
                            title = excluded.title,
                            updated_at = excluded.updated_at
                        """,
                        [(item["ticker"].upper(), str(item["cik"]), item["title"], now) for item in mapping_list]
                    )
                    await db.commit()
            logger.info("Bulk loaded %d CIK mappings into SQLite cache", len(mapping_list))
        except Exception as e:
            logger.warning("Bulk CIK insertion error: %s", e)

    async def get_splc(self, ticker: str) -> Optional[Dict[str, Any]]:
        """Get cached SPLC supply chain graph."""
        now = time.time()
        try:
            async with aiosqlite.connect(self.db_path) as db:
                async with db.execute(
                    "SELECT graph_json, snippets_json, expires_at FROM splc_cache WHERE ticker = ?",
                    (ticker.upper(),)
                ) as cursor:
                    row = await cursor.fetchone()
                    if row:
                        graph_json, snippets_json, expires_at = row
                        if expires_at > now:
                            graph = json.loads(graph_json)
                            graph["snippets"] = json.loads(snippets_json)
                            graph["cached"] = True
                            return graph
        except Exception as e:
            logger.warning("Error getting SPLC cache for %s: %s", ticker, e)
        return None

    async def set_splc(self, ticker: str, graph_data: Dict[str, Any], snippets: list, ttl_seconds: int):
        """Store SPLC supply chain graph."""
        now = time.time()
        expires_at = now + ttl_seconds
        try:
            graph_json = json.dumps(graph_data)
            snippets_json = json.dumps(snippets)
            async with self._lock:
                async with aiosqlite.connect(self.db_path) as db:
                    await db.execute(
                        """
                        INSERT INTO splc_cache (ticker, graph_json, snippets_json, expires_at, updated_at)
                        VALUES (?, ?, ?, ?, ?)
                        ON CONFLICT(ticker) DO UPDATE SET
                            graph_json = excluded.graph_json,
                            snippets_json = excluded.snippets_json,
                            expires_at = excluded.expires_at,
                            updated_at = excluded.updated_at
                        """,
                        (ticker.upper(), graph_json, snippets_json, expires_at, now)
                    )
                    await db.commit()
        except Exception as e:
            logger.warning("Error setting SPLC cache for %s: %s", ticker, e)

    async def cleanup_expired(self):
        """Purge expired cache entries."""
        now = time.time()
        try:
            async with self._lock:
                async with aiosqlite.connect(self.db_path) as db:
                    await db.execute("DELETE FROM http_cache WHERE expires_at <= ?", (now,))
                    await db.execute("DELETE FROM splc_cache WHERE expires_at <= ?", (now,))
                    await db.commit()
        except Exception as e:
            logger.warning("Cache cleanup error: %s", e)

    async def get_stats(self) -> Dict[str, Any]:
        """Return cache health metrics."""
        entries_count = 0
        cik_count = 0
        splc_count = 0
        try:
            async with aiosqlite.connect(self.db_path) as db:
                async with db.execute("SELECT COUNT(*) FROM http_cache") as c:
                    entries_count = (await c.fetchone())[0]
                async with db.execute("SELECT COUNT(*) FROM cik_mapping") as c:
                    cik_count = (await c.fetchone())[0]
                async with db.execute("SELECT COUNT(*) FROM splc_cache") as c:
                    splc_count = (await c.fetchone())[0]
        except Exception:
            pass

        file_size_bytes = self.db_path.stat().st_size if self.db_path.exists() else 0
        return {
            "hits": self._stats["hits"],
            "misses": self._stats["misses"],
            "sets": self._stats["sets"],
            "http_cache_entries": entries_count,
            "cik_mappings_count": cik_count,
            "splc_cached_count": splc_count,
            "db_size_kb": round(file_size_bytes / 1024, 2),
            "status": "ONLINE"
        }


# Global singleton instance
_cache_db_instance: Optional[CacheDB] = None


def get_db() -> CacheDB:
    global _cache_db_instance
    if _cache_db_instance is None:
        _cache_db_instance = CacheDB()
    return _cache_db_instance
