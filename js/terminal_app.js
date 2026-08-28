/* ==========================================================
   Meridian Prime Terminal - Main Application Orchestrator
   Coordinates All 5 Intelligence Panels, Maximization Drill-Downs,
   Live WebSockets & Bloomberg Command Parser
   ========================================================== */

"use strict";

class MeridianTerminalApp {
    constructor() {
        this.currentSymbol = "AAPL";
        this.apiClient = window.apiClient;
        this.maximizedPanelId = null;
        
        // Panel Controllers
        this.tapeController = null;
        this.chartEngine = null;
        this.orderBookController = null;
        this.debtHealthController = null;
        this.splcVisualizer = null;
        this.commoditiesController = null;
        this.newsWireController = null;
        this.askbController = null;
        this.bqlScreenerController = null;
        this.commandBar = null;

        this.init();
    }

    async init() {
        console.log("=========================================");
        console.log(" MERIDIAN PRIME TERMINAL INITIALIZING (INSTITUTIONAL GRADE 9.8)");
        console.log("=========================================");

        // 1. Initialize Sub-Controllers
        this.tapeController = new TickerTapeController();
        this.chartEngine = new TerminalChartEngine();
        this.orderBookController = new OrderBookController();
        this.debtHealthController = new DebtHealthController();
        this.splcVisualizer = window.splcVisualizer || new SPLCGraphVisualizer();
        this.commoditiesController = new CommoditiesMacroController();
        this.newsWireController = new NewsWireController();
        this.askbController = new ASKBController();
        this.bqlScreenerController = new BQLScreenerController();
        this.buffettController = new BuffettLibraryController();
        this.commandBar = new TerminalCommandBar();

        // 2. Connect Live WebSocket Feed
        this.apiClient.connectWebSocket();
        this.setupWebSocketListeners();

        // 3. Load Initial Symbol (AAPL) across all panels in parallel
        await this.setSymbol(this.currentSymbol);

        // 4. Load EIA Energy & Global Macro Matrix
        await this.commoditiesController.loadIntelligence();

        console.log("✓ Meridian Prime Terminal Ready.");
    }

    async setSymbol(symbol) {
        if (!symbol) return;
        this.currentSymbol = symbol.trim().toUpperCase();
        console.log(`[TERMINAL] Switching to Symbol: ${this.currentSymbol}`);

        // Update Header Symbol Tag
        const symEl = document.getElementById("activeSymbolTitle");
        if (symEl) symEl.textContent = this.currentSymbol;

        // Inform WebSocket Hub of subscription
        this.apiClient.subscribe(this.currentSymbol);

        // Fetch all intelligence streams concurrently
        await Promise.allSettled([
            this.chartEngine.loadChartData(this.currentSymbol),
            this.orderBookController.loadOrderBook(this.currentSymbol),
            this.debtHealthController.loadFundamentals(this.currentSymbol),
            this.splcVisualizer.loadSupplyChain(this.currentSymbol)
        ]);

        // Highlight relevant commodity exposures for the loaded ticker's sector
        const sector = this.debtHealthController.cachedData?.companyProfile?.sector || "Technology";
        if (this.commoditiesController) {
            this.commoditiesController.highlightSectorCommodity(sector, this.currentSymbol);
        }
    }

    setupWebSocketListeners() {
        // Market Quotes & OrderBook Updates
        this.apiClient.on("MARKET_UPDATE", (data) => {
            if (data.symbol === this.currentSymbol) {
                if (data.orderbook && this.orderBookController) {
                    this.orderBookController.queueRender(data.orderbook);
                }
            }
        });

        // AIS Maritime Satellite Telemetry Updates
        this.apiClient.on("AIS_UPDATE", (data) => {
            if (data.telemetry && this.commoditiesController && this.commoditiesController.maritimeController) {
                this.commoditiesController.maritimeController.render(data.telemetry);
            }
        });
    }

    /* ======================================================
       PANEL MAXIMIZATION & FOCUS DRILL-DOWN MODES
       ====================================================== */
    toggleMaximizePanel(panelId) {
        if (this.maximizedPanelId === panelId) {
            this.restorePanels();
        } else {
            this.maximizePanel(panelId);
        }
    }

    maximizePanel(panelId) {
        this.restorePanels(); // reset any prior
        const panel = document.getElementById(panelId);
        if (!panel) return;

        panel.classList.add("maximized");
        this.maximizedPanelId = panelId;

        // Update maximize button text to minimize icon
        const btn = panel.querySelector(".panel-btn-maximize");
        if (btn) btn.innerHTML = "&#128471; RESTORE (ESC)";

        // Trigger visual layout recalculations
        setTimeout(() => {
            if (panelId === "panelChartOrderBook" && this.chartEngine) {
                // Resize TradingView chart if applicable
                const chartEl = document.getElementById("tradingviewChart");
                if (chartEl && this.chartEngine.chart) {
                    this.chartEngine.chart.applyOptions({
                        width: chartEl.clientWidth,
                        height: chartEl.clientHeight
                    });
                }
            } else if (panelId === "panelSupplyChain" && this.splcVisualizer) {
                this.splcVisualizer.onResize();
            } else if (panelId === "panelCommoditiesMacro" && this.commoditiesController) {
                if (this.commoditiesController.activeTab === "maritime") {
                    this.commoditiesController.maritimeController.invalidateSize();
                }
            }
        }, 150);
    }

    restorePanels() {
        const panels = document.querySelectorAll(".terminal-panel");
        panels.forEach(p => {
            p.classList.remove("maximized");
            const btn = p.querySelector(".panel-btn-maximize");
            if (btn) btn.innerHTML = "&#9974;";
        });
        this.maximizedPanelId = null;

        // Invalidate map & D3 layouts back to 4-quadrant sizes
        setTimeout(() => {
            if (this.splcVisualizer) this.splcVisualizer.onResize();
            if (this.commoditiesController && this.commoditiesController.maritimeController) {
                this.commoditiesController.maritimeController.invalidateSize();
            }
        }, 150);
    }

    /* ======================================================
       HELP & SHORTCUT CHEAT SHEET MODAL
       ====================================================== */
    openHelpModal() {
        const modal = document.getElementById("helpModal");
        if (modal) modal.style.display = "flex";
    }

    closeHelpModal() {
        const modal = document.getElementById("helpModal");
        if (modal) modal.style.display = "none";
    }

    /* ======================================================
       SETTINGS & API KEYS MODAL
       ====================================================== */
    async openSettingsModal() {
        const modal = document.getElementById("settingsModal");
        if (!modal) return;
        modal.style.display = "flex";

        try {
            const res = await fetch("/api/config/keys");
            if (res.ok) {
                const data = await res.json();
                const keys = data.keys || {};
                
                const secEl = document.getElementById("cfgSecUserAgent");
                const finnEl = document.getElementById("cfgFinnhubKey");
                const avEl = document.getElementById("cfgAlphaVantageKey");
                const massiveEl = document.getElementById("cfgMassiveKey");
                const eiaEl = document.getElementById("cfgEiaApiKey");
                const fredEl = document.getElementById("cfgFredKey");
                const unEl = document.getElementById("cfgUnComtradeKey");

                if (secEl && keys.secUserAgent) secEl.value = keys.secUserAgent.value || "";
                if (finnEl && keys.finnhubApiKey) finnEl.placeholder = keys.finnhubApiKey.configured ? keys.finnhubApiKey.value : "Paste Finnhub Key";
                if (avEl && keys.alphaVantageApiKey) avEl.placeholder = keys.alphaVantageApiKey.configured ? keys.alphaVantageApiKey.value : "Paste Alpha Vantage Key";
                if (massiveEl && keys.massiveApiKey) massiveEl.placeholder = keys.massiveApiKey.configured ? keys.massiveApiKey.value : "Paste Massive Key";
                if (eiaEl && keys.eiaApiKey) eiaEl.placeholder = keys.eiaApiKey.configured ? keys.eiaApiKey.value : "Paste EIA Key";
                if (fredEl && keys.fredApiKey) fredEl.placeholder = keys.fredApiKey.configured ? keys.fredApiKey.value : "Paste FRED Key";
                if (unEl && keys.unComtradeApiKey) unEl.placeholder = keys.unComtradeApiKey.configured ? keys.unComtradeApiKey.value : "Paste UN Comtrade Key";
            }
        } catch (e) {
            console.warn("Could not load API keys status:", e);
        }
    }

    closeSettingsModal() {
        const modal = document.getElementById("settingsModal");
        if (modal) modal.style.display = "none";
        const fb = document.getElementById("settingsFeedback");
        if (fb) fb.style.display = "none";
    }

    async saveApiKeys() {
        const secEl = document.getElementById("cfgSecUserAgent");
        const finnEl = document.getElementById("cfgFinnhubKey");
        const avEl = document.getElementById("cfgAlphaVantageKey");
        const massiveEl = document.getElementById("cfgMassiveKey");
        const eiaEl = document.getElementById("cfgEiaApiKey");
        const fredEl = document.getElementById("cfgFredKey");
        const unEl = document.getElementById("cfgUnComtradeKey");
        const fb = document.getElementById("settingsFeedback");

        const payload = {
            secUserAgent: secEl ? secEl.value.trim() : "",
            finnhubApiKey: finnEl ? finnEl.value.trim() : "",
            alphaVantageApiKey: avEl ? avEl.value.trim() : "",
            massiveApiKey: massiveEl ? massiveEl.value.trim() : "",
            eiaApiKey: eiaEl ? eiaEl.value.trim() : "",
            fredApiKey: fredEl ? fredEl.value.trim() : "",
            unComtradeApiKey: unEl ? unEl.value.trim() : ""
        };

        if (fb) {
            fb.style.display = "block";
            fb.textContent = "Saving and validating credentials...";
            fb.style.background = "rgba(255,170,0,0.15)";
            fb.style.color = "var(--amber-primary)";
        }

        try {
            const res = await fetch("/api/config/keys", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                if (fb) {
                    fb.textContent = "✓ All credentials saved to .env and applied to live session!";
                    fb.style.background = "rgba(0,255,102,0.15)";
                    fb.style.color = "var(--green-primary)";
                }
                setTimeout(() => {
                    this.closeSettingsModal();
                    this.commoditiesController.loadIntelligence();
                    this.setSymbol(this.currentSymbol);
                }, 1200);
            } else {
                throw new Error("Save failed");
            }
        } catch (err) {
            if (fb) {
                fb.textContent = "Failed to save settings. Please verify .env write permissions.";
                fb.style.background = "rgba(255,51,51,0.15)";
                fb.style.color = "var(--red-primary)";
            }
        }
    }
}

// Bootstrap on DOM ready
document.addEventListener("DOMContentLoaded", () => {
    window.terminalApp = new MeridianTerminalApp();
});
