"""
Configuration management for Bloomberg Terminal Platform
"""

import os
from pathlib import Path
from dataclasses import dataclass
from dotenv import load_dotenv

# Load .env file from project root
BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


@dataclass(frozen=True)
class Settings:
    # App Info
    APP_NAME: str = "MERIDIAN PRIME TERMINAL"
    VERSION: str = "2.0.0"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO")
    
    # Server
    HOST: str = os.getenv("HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PORT", "3000"))
    
    # SEC EDGAR
    SEC_USER_AGENT: str = os.getenv(
        "SEC_USER_AGENT", 
        "MeridianPrimeTerminal admin@meridiancapital.com"
    )
    SEC_EDGAR_BASE_URL: str = "https://data.sec.gov"
    SEC_EFTS_BASE_URL: str = "https://efts.sec.gov/LATEST"
    
    # Third-Party APIs (Live Integrations)
    EIA_API_KEY: str = os.getenv("EIA_API_KEY", "")
    ALPHA_VANTAGE_API_KEY: str = os.getenv("ALPHA_VANTAGE_API_KEY", "")
    FINNHUB_API_KEY: str = os.getenv("FINNHUB_API_KEY", "")
    FRED_API_KEY: str = os.getenv("FRED_API_KEY", "")
    UN_COMTRADE_API_KEY: str = os.getenv("UN_COMTRADE_API_KEY", "")
    MASSIVE_API_KEY: str = os.getenv("MASSIVE_API_KEY", "")
    
    # Paths
    BASE_DIR: Path = BASE_DIR
    DATA_DIR: Path = BASE_DIR / "data"
    CACHE_DB_PATH: Path = BASE_DIR / os.getenv("CACHE_DB_PATH", "data/terminal_cache.db")
    
    # TTLs in seconds
    QUOTE_TTL: int = int(os.getenv("QUOTE_TTL_SECONDS", "15"))
    HISTORY_TTL: int = int(os.getenv("HISTORY_TTL_SECONDS", "900"))  # 15 min
    SEC_XBRL_TTL: int = int(os.getenv("SEC_XBRL_TTL_SECONDS", "86400"))  # 24 hours
    SPLC_TTL: int = int(os.getenv("SPLC_TTL_SECONDS", "604800"))  # 7 days
    EIA_TTL: int = int(os.getenv("EIA_TTL_SECONDS", "3600"))  # 1 hour
    FRED_TTL: int = int(os.getenv("FRED_TTL_SECONDS", "3600"))  # 1 hour
    DEFAULT_TTL: int = int(os.getenv("CACHE_DEFAULT_TTL_SECONDS", "3600"))


settings = Settings()

# Ensure data directory exists
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
