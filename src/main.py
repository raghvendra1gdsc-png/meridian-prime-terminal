"""
Main Application Entry Point
FastAPI server hosting REST endpoints, WebSocket live hub, and Bloomberg Terminal UI.
"""

import asyncio
import logging
import os
import sys
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
import uvicorn

from src.api.routes import router as api_router, ws_manager
from src.cache.db import get_db
from src.config import settings
from src.services.market_data import get_market_service
from src.services.maritime_ais import get_maritime_service

# Setup logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("terminal.main")


# Background ticker broadcast loop
async def websocket_broadcaster():
    """Periodically broadcast live quotes, order books, ticker tape, and AIS telemetry to all connected clients."""
    market_svc = get_market_service()
    maritime_svc = get_maritime_service()
    loop_count = 0
    while True:
        try:
            if ws_manager.active_connections:
                loop_count += 1
                # 1. Fetch updated ticker tape
                tape = await market_svc.get_ticker_tape()
                await ws_manager.broadcast_json({
                    "type": "TICKER_TAPE",
                    "tape": tape,
                    "timestamp": int(time.time() * 1000)
                })

                # 2. For each unique subscribed symbol, push live quote & order book
                unique_symbols = set(ws_manager.subscriptions.values())
                for symbol in unique_symbols:
                    quote = await market_svc.get_quote(symbol)
                    orderbook = await market_svc.get_order_book(symbol)
                    
                    for ws, sub_sym in list(ws_manager.subscriptions.items()):
                        if sub_sym == symbol:
                            try:
                                await ws.send_json({
                                    "type": "MARKET_UPDATE",
                                    "symbol": symbol,
                                    "quote": quote,
                                    "orderbook": orderbook,
                                    "timestamp": int(time.time() * 1000)
                                })
                            except Exception:
                                pass

                # 3. Broadcast AIS maritime telemetry every 2 cycles (~4s)
                if loop_count % 2 == 0:
                    ais_data = await maritime_svc.get_maritime_telemetry()
                    await ws_manager.broadcast_json({
                        "type": "AIS_UPDATE",
                        "telemetry": ais_data,
                        "timestamp": int(time.time() * 1000)
                    })
        except asyncio.CancelledError:
            break
        except Exception as e:
            logger.debug("Broadcaster loop error: %s", e)

        await asyncio.sleep(2.0)



@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("==================================================")
    logger.info(" %s v%s", settings.APP_NAME, settings.VERSION)
    logger.info(" Mode: %s | Port: %d", settings.ENVIRONMENT, settings.PORT)
    logger.info("==================================================")
    
    # Initialize SQLite Cache
    db = get_db()
    await db.init_db()
    
    # Start live WebSocket broadcast worker
    broadcast_task = asyncio.create_task(websocket_broadcaster())
    
    yield
    
    # Shutdown
    broadcast_task.cancel()
    try:
        await broadcast_task
    except asyncio.CancelledError:
        pass
    logger.info("Terminal backend stopped cleanly.")


# Create FastAPI App
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    description="Institutional-Grade Live Financial Intelligence Platform (SEC XBRL, SPLC, EIA, Market Data)",
    lifespan=lifespan
)

# Enable CORS for local and cross-origin access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router)

# Mount Static Assets (CSS, JS, Assets)
app.mount("/css", StaticFiles(directory=str(settings.BASE_DIR / "css")), name="css")
app.mount("/js", StaticFiles(directory=str(settings.BASE_DIR / "js")), name="js")
if (settings.BASE_DIR / "assets").exists():
    app.mount("/assets", StaticFiles(directory=str(settings.BASE_DIR / "assets")), name="assets")


# Serve Bloomberg Terminal Single-Page Application
@app.get("/")
async def serve_index():
    index_path = settings.BASE_DIR / "index.html"
    return FileResponse(str(index_path))


def run_server():
    """Run uvicorn server directly."""
    uvicorn.run(
        "src.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=(settings.ENVIRONMENT == "development"),
        log_level="info"
    )


if __name__ == "__main__":
    run_server()
