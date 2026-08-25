/* ==========================================================
   Meridian Prime Terminal - API & WebSocket Client
   Manages REST calls, caching telemetry, real-time WebSocket feed,
   ASKB AI queries, BQL/EQS screening, CRPR credit, and OWN holdings.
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

    async postJson(endpoint, body) {
        const start = performance.now();
        try {
            const res = await fetch(endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
            this.latencyMs = Math.round(performance.now() - start);
            this.updateLatencyBadge(this.latencyMs);

            if (!res.ok) {
                throw new Error(`HTTP ${res.status}: ${res.statusText}`);
            }
            return await res.json();
        } catch (err) {
            console.warn(`[API] POST fallback for [${endpoint}]:`, err.message);
            this.setGuestMode(true);
            return this.getPostMockFallback(endpoint, body);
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
        if (endpoint.includes("/api/credit/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return {
                symbol: sym,
                altmanZScore: { score: 3.45, zone: "SAFE ZONE", zoneColor: "var(--accent-green)", impliedDefaultProb1Y: 0.05, factors: [] },
                piotroskiFScore: { score: 8, maxScore: 9, assessment: "HIGH FINANCIAL STRENGTH", breakdown: [] },
                creditRating: { rating: "AA+", outlook: "STABLE", impliedCdsSpreadBps: 35, description: "Prime Solvency" },
                maturitySchedule: []
            };
        }
        if (endpoint.includes("/api/ownership/")) {
            const sym = endpoint.split("/").pop().toUpperCase();
            return {
                symbol: sym,
                totalInstitutionalOwnershipPct: 62.8,
                insiderOwnershipPct: 8.5,
                retailOwnershipPct: 28.7,
                topHolders: [],
                insiderTransactions: []
            };
        }
        return {};
    }

    getPostMockFallback(endpoint, body) {
        if (endpoint.includes("/api/ai/askb")) {
            const q = body.query || "Market analysis";
            return {
                query: q,
                intent: "FINANCIAL_SYNTHESIS",
                executiveSummary: `Synthesis for "${q}": Capital structure and valuation multiples remain aligned with institutional investment grade parameters.`,
                analysisSteps: [
                    { step: 1, title: "Macro Context", detail: "Equity indices reflect steady institutional accumulation with low spread volatility." },
                    { step: 2, title: "Fundamental Health", detail: "Balance sheet leverage and interest coverage meet core solvency benchmarks." },
                    { step: 3, title: "Actionable Catalysts", detail: "Watch forthcoming quarterly disclosures and supply chain dependencies." }
                ],
                bulletTakeaways: [
                    "Solvency and interest coverage remain in safe investment-grade tiers.",
                    "Price action is well-supported by Level-2 depth ladders.",
                    "BQL query generated for multi-factor peer evaluation."
                ],
                bqlQuery: `BQL("GET(NAME, PX_LAST, PE_RATIO, ROE, DEBT_TO_EQUITY) FOR '${body.context_symbol || 'AAPL'}'")`,
                bqlDescription: "Query valuation and solvency metrics.",
                suggestedCommands: [
                    { cmd: `${body.context_symbol || 'AAPL'} FA <GO>`, desc: "View Balance Sheet" },
                    { cmd: `${body.context_symbol || 'AAPL'} CRPR <GO>`, desc: "View Solvency Profile" }
                ]
            };
        }
        if (endpoint.includes("/api/screener/query") || endpoint.includes("/api/bql/execute")) {
            return {
                bqlExpression: body.bql || "BQL(\"MEMBERS('SPX')\")",
                totalMatches: 4,
                securities: [
                    { symbol: "AAPL", name: "Apple Inc.", sector: "Technology", price: 228.45, marketCap: 3480000000000, peRatio: 33.4, debtToEquity: 1.42, roe: 147.2, return1Y: 28.5, altmanZScore: 8.4, creditRating: "AAA" },
                    { symbol: "NVDA", name: "NVIDIA Corporation", sector: "Technology", price: 128.90, marketCap: 3160000000000, peRatio: 46.2, debtToEquity: 0.18, roe: 115.6, return1Y: 154.2, altmanZScore: 22.8, creditRating: "AAA" },
                    { symbol: "MSFT", name: "Microsoft Corporation", sector: "Technology", price: 448.20, marketCap: 3330000000000, peRatio: 36.8, debtToEquity: 0.41, roe: 38.5, return1Y: 34.1, altmanZScore: 9.2, creditRating: "AAA" },
                    { symbol: "GOOGL", name: "Alphabet Inc.", sector: "Communication Services", price: 178.60, marketCap: 2240000000000, peRatio: 24.5, debtToEquity: 0.11, roe: 29.8, return1Y: 38.9, altmanZScore: 11.5, creditRating: "AA+" }
                ]
            };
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

    async getArticleSummary(headline, summary = "", symbol = null) {
        const symQuery = symbol ? `&symbol=${symbol}` : "";
        return this.fetchJson(`/api/news/summary?headline=${encodeURIComponent(headline)}&summary=${encodeURIComponent(summary)}${symQuery}`);
    }

    async searchSymbols(query) {
        return this.fetchJson(`/api/search?q=${encodeURIComponent(query)}`);
    }

    async askbQuery(query, contextSymbol = "AAPL") {
        return this.postJson(`/api/ai/askb`, { query, context_symbol: contextSymbol });
    }

    async getScreenerCriteria() {
        return this.fetchJson(`/api/screener/criteria`);
    }

    async queryScreener(filters) {
        return this.postJson(`/api/screener/query`, filters);
    }

    async executeBql(bql) {
        return this.postJson(`/api/bql/execute`, { bql });
    }

    async getCreditData(symbol) {
        return this.fetchJson(`/api/credit/${symbol}`);
    }

    async getOwnershipData(symbol) {
        return this.fetchJson(`/api/ownership/${symbol}`);
    }

    async getEarningsHistory(symbol) {
        return this.fetchJson(`/api/fundamentals/earnings/${symbol}`);
    }

    async getOptionsChain(symbol, expirationDays = 30) {
        return this.fetchJson(`/api/market/options/${symbol}?expiration_days=${expirationDays}`);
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
        if (data && data.source && data.source.includes("SEC EDGAR")) {
            this.updateStatusPill("statusSec", "SEC EDGAR: LIVE", "live");
        }
        if (data && data.eiaSourceBadge) {
            this.updateStatusPill("statusEia", data.eiaSourceBadge, "cyan");
        }
        if (data && data.cached) {
            this.updateStatusPill("statusCache", "CACHE: HIT", "amber");
        }
    }
}

window.apiClient = new TerminalApiClient();
