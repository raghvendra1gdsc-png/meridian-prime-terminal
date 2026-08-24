/* ==========================================================
   QuantTrack Bloomberg Terminal X - API & WebSocket Client
   Manages REST calls, caching telemetry, real-time WebSocket feed,
   and Zero-Config Guest Mode Fallbacks.
   ========================================================== */

"use strict";

class TerminalApiClient {
    constructor() {
        this.baseUrl = window.location.origin;
        this.wsUrl = `ws://${window.location.host}/api/ws/live`;
        this.ws = null;
        this.connected = false;
        this.reconnectTimer = null;
        this.listeners = new Map();
        this.subscribedSymbol = "AAPL";
        this.latencyMs = 0;
        this.isGuestMode = false;
    }

    /* ======================================================
       REST FETCH WITH TELEMETRY & ZERO-CONFIG FALLBACK
       ====================================================== */
    async fetchJson(endpoint) {
        const start = performance.now();
        try {
            const res = await fetch(endpoint);
            this.latencyMs = Math.round(performance.now() - start);
            this.updateLatencyBadge(this.latencyMs);

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            const data = await res.json();
            this.updateTelemetryPills(data);
            return data;
        } catch (err) {
            console.warn(`[API] Fallback activated for [${endpoint}]:`, err.message);
            this.setGuestMode(true);
            return this.getMockFallback(endpoint);
        }
    }

    setGuestMode(active) {
        this.isGuestMode = active;
        const pill = document.getElementById("statusSec");
        if (pill && active) {
            pill.textContent = "GUEST CACHE: ACTIVE";
            pill.className = "status-pill amber";
        }
    }

    getMockFallback(endpoint) {
        const cache = window.MOCK_SNAPSHOT_CACHE;
        if (!cache) return {};

        if (endpoint.includes("/api/market/quote/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.quotes[sym] || cache.quotes["AAPL"];
        }
        if (endpoint.includes("/api/market/history/")) {
            const parts = endpoint.split("?")[0].split("/");
            const sym = parts[parts.length - 1].toUpperCase();
            const tfMatch = endpoint.match(/timeframe=([^&]+)/);
            const tf = tfMatch ? tfMatch[1] : "1M";
            return cache.getHistory(sym, tf);
        }
        if (endpoint.includes("/api/market/orderbook/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.getOrderBook(sym);
        }
        if (endpoint.includes("/api/market/tape")) {
            return Object.values(cache.quotes);
        }
        if (endpoint.includes("/api/maritime/ais")) {
            return cache.maritimeAIS;
        }
        if (endpoint.includes("/api/commodities")) {
            return cache.commoditiesAndMacro;
        }
        if (endpoint.includes("/api/fundamentals/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.getFundamentals(sym);
        }
        if (endpoint.includes("/api/supplychain/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return cache.getSupplyChain(sym);
        }
        return {};
    }

    async getQuote(symbol) {
        return this.fetchJson(`/api/market/quote/${symbol}`);
    }

    async getHistory(symbol, timeframe = "1M") {
        return this.fetchJson(`/api/market/history/${symbol}?timeframe=${timeframe}`);
    }

    async getTickerTape() {
        return this.fetchJson(`/api/market/tape`);
    }

    async getOrderBook(symbol) {
        return this.fetchJson(`/api/market/orderbook/${symbol}`);
    }

    async getFundamentals(symbol) {
        return this.fetchJson(`/api/fundamentals/${symbol}`);
    }

    async getSupplyChain(symbol) {
        return this.fetchJson(`/api/supplychain/${symbol}`);
    }

    async getCommoditiesAndMacro() {
        return this.fetchJson(`/api/commodities`);
    }

    async getMaritimeTelemetry() {
        return this.fetchJson(`/api/maritime/ais`);
    }

    async getMarketNews(category = "general") {
        return this.fetchJson(`/api/news/market?category=${category}`);
    }

    async getCompanyNews(symbol) {
        return this.fetchJson(`/api/news/company/${symbol}`);
    }

    async searchSymbols(query) {
        return this.fetchJson(`/api/search?q=${encodeURIComponent(query)}`);
    }

    /* ======================================================
       WEBSOCKET LIVE FEED
       ====================================================== */
    connectWebSocket() {
        if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
            return;
        }

        try {
            this.ws = new WebSocket(this.wsUrl);

            this.ws.onopen = () => {
                this.connected = true;
                this.updateStatusPill("statusWs", "WS: LIVE", "live");
                console.log("[WS] Terminal WebSocket connected.");
                this.subscribe(this.subscribedSymbol);
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.emit(data.type, data);
                } catch (e) {
                    console.error("[WS] Message error:", e);
                }
            };

            this.ws.onclose = () => {
                this.connected = false;
                this.updateStatusPill("statusWs", "WS: OFFLINE", "danger");
                console.warn("[WS] Disconnected. Reconnecting in 3s...");
                this.reconnectTimer = setTimeout(() => this.connectWebSocket(), 3000);
            };

            this.ws.onerror = (err) => {
                this.updateStatusPill("statusWs", "WS: ERR", "danger");
            };
        } catch (e) {
            console.error("[WS] Connection failed:", e);
        }
    }

    subscribe(symbol) {
        this.subscribedSymbol = symbol.toUpperCase();
        if (this.ws && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify({
                action: "SUBSCRIBE",
                symbol: this.subscribedSymbol
            }));
        }
    }

    on(type, callback) {
        if (!this.listeners.has(type)) {
            this.listeners.set(type, new Set());
        }
        this.listeners.get(type).add(callback);
    }

    off(type, callback) {
        if (this.listeners.has(type)) {
            this.listeners.get(type).delete(callback);
        }
    }

    emit(type, data) {
        if (this.listeners.has(type)) {
            this.listeners.get(type).forEach(cb => {
                try { cb(data); } catch (err) { console.error(err); }
            });
        }
    }

    /* ======================================================
       TELEMETRY BADGE HELPERS
       ====================================================== */
    updateStatusPill(pillId, text, className) {
        const el = document.getElementById(pillId);
        if (el) {
            el.textContent = text;
            el.className = `status-pill ${className}`;
        }
    }

    updateLatencyBadge(ms) {
        const el = document.getElementById("statusLatency");
        if (el) {
            el.textContent = `${ms}ms`;
            el.className = `status-pill ${ms < 150 ? 'live' : 'amber'}`;
        }
    }

    updateTelemetryPills(data) {
        if (data.source && data.source.includes("SEC EDGAR")) {
            this.updateStatusPill("statusSec", "SEC EDGAR: LIVE", "live");
        }
        if (data.eiaSourceBadge) {
            this.updateStatusPill("statusEia", data.eiaSourceBadge, "cyan");
        }
        if (data.cached) {
            this.updateStatusPill("statusCache", "CACHE: HIT", "amber");
        }
    }
}

window.apiClient = new TerminalApiClient();
