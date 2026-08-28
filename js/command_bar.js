/* ==========================================================
   Meridian Prime Terminal - Command Bar & Bloomberg Parser
   Supports: <TICKER> US <Equity> DES, <TICKER> US <Equity> SPLC,
   <TICKER> US <Equity> GP, <TICKER> CRPR, <TICKER> OWN, <TICKER> ERN,
   <TICKER> OMON, YCRV <GO>, COMP <GO>, ASKB <QUERY>, EQS, BQL,
   AIS, EIA, TOP, CONFIG, HELP with live autocomplete & hotkeys.
   ========================================================== */

"use strict";

const BLOOMBERG_MNEMONICS = [
    { cmd: "BUFFETT", syntax: "BUFFETT <GO>", desc: "Warren Buffett Value Scorecard, Moat Rating, Owner Earnings & DCF" },
    { cmd: "MOAT", syntax: "MOAT <GO>", desc: "Economic Moat Assessment & 10-Year Pricing Power Analysis" },
    { cmd: "MGMT", syntax: "MGMT <GO>", desc: "Board Governance, CEO/CFO Compensation & Insider Skin-in-the-game" },
    { cmd: "13F", syntax: "13F <GO>", desc: "Superinvestor 13F Portfolios (Buffett, Burry, Li Lu, Dalio, Pabrai)" },
    { cmd: "THESIS", syntax: "THESIS <GO>", desc: "Institutional Bull vs Bear Thesis Matrix & Growth Vectors" },
    { cmd: "SELL", syntax: "SELL <GO>", desc: "'What Changed?' 5-Point Structural Sell Signal Checklist" },
    { cmd: "ETF", syntax: "ETF <GO>", desc: "ETF & Mutual Fund Deep-Dive, Top 10 Holdings & Expense Ratios" },
    { cmd: "TRADE", syntax: "TRADE <GO>", desc: "1-Click Direct Broker Handoff (Zerodha Kite, IBKR, Schwab, INDmoney, Groww)" },
    { cmd: "ASKB", syntax: "ASKB <QUERY>", desc: "Bloomberg Conversational AI Market Assistant (e.g. ASKB Why did NVDA surge?)" },
    { cmd: "EQS", syntax: "EQS <GO>", desc: "Institutional Equity & Multi-Factor Screener" },
    { cmd: "BQL", syntax: "BQL <GO>", desc: "Bloomberg Query Language (BQL) Execution Console" },
    { cmd: "YCRV", syntax: "YCRV <GO>", desc: "U.S. Treasury Benchmark Yield Curve Matrix & 2Y/10Y Inversion" },
    { cmd: "OMON", syntax: "OMON <GO>", desc: "Options Chain, Implied Volatility & Black-Scholes Greeks (Delta/Gamma)" },
    { cmd: "ERN", syntax: "ERN <GO>", desc: "8-Quarter Earnings Surprise History & Consensus vs Actual Beats" },
    { cmd: "COMP", syntax: "COMP <GO>", desc: "Multi-Asset Benchmark Overlay (SPY / QQQ relative %)" },
    { cmd: "CRPR", syntax: "CRPR <GO>", desc: "Credit Profile, Altman Z-Score & Piotroski F-Score" },
    { cmd: "OWN", syntax: "OWN <GO>", desc: "Institutional 13F Holdings & Form 4 Insider Trades" },
    { cmd: "HDS", syntax: "HDS <GO>", desc: "Top 10 Institutional Holders & Ownership Concentration" },
    { cmd: "DES", syntax: "DES <GO>", desc: "Security Description & Operational Overview" },
    { cmd: "FA", syntax: "FA <GO>", desc: "Financial Analysis (SEC EDGAR Balance Sheet)" },
    { cmd: "SPLC", syntax: "SPLC <GO>", desc: "Supply Chain & Counterparty Concentration Graph" },
    { cmd: "GP", syntax: "GP <GO>", desc: "Graph Price & Candlestick Technical Analysis" },
    { cmd: "DEBT", syntax: "DEBT <GO>", desc: "Debt Solvency, Credit Ratios & Altman Z-Score" },
    { cmd: "TOP", syntax: "TOP <GO>", desc: "Live Breaking Financial News Wire Stream" },
    { cmd: "N", syntax: "N <GO>", desc: "Ticker-Specific News & AI Takeaways (e.g. AAPL N)" },
    { cmd: "AIS", syntax: "AIS <GO>", desc: "Real-Time Maritime AIS Commodity Tracker" },
    { cmd: "EIA", syntax: "EIA <GO>", desc: "U.S. EIA Petroleum Intelligence & WPSR" },
    { cmd: "CONFIG", syntax: "CONFIG <GO>", desc: "API Credentials & Environment Settings" },
    { cmd: "HELP", syntax: "HELP <GO>", desc: "Bloomberg Terminal Command Matrix & Shortcut Guide" },
    { cmd: "RESET", syntax: "RESET <GO>", desc: "Restore Standard 4-Quadrant Layout" }
];

const POPULAR_TICKERS = [
    { symbol: "AAPL", name: "Apple Inc.", sec: "US <Equity>" },
    { symbol: "NVDA", name: "NVIDIA Corporation", sec: "US <Equity>" },
    { symbol: "TSLA", name: "Tesla, Inc.", sec: "US <Equity>" },
    { symbol: "MSFT", name: "Microsoft Corporation", sec: "US <Equity>" },
    { symbol: "AMZN", name: "Amazon.com, Inc.", sec: "US <Equity>" },
    { symbol: "GOOGL", name: "Alphabet Inc.", sec: "US <Equity>" },
    { symbol: "META", name: "Meta Platforms, Inc.", sec: "US <Equity>" },
    { symbol: "XOM", name: "Exxon Mobil Corp.", sec: "US <Equity>" },
    { symbol: "JPM", name: "JPMorgan Chase & Co.", sec: "US <Equity>" },
    { symbol: "LLY", name: "Eli Lilly and Co.", sec: "US <Equity>" },
    { symbol: "BA", name: "The Boeing Company", sec: "US <Equity>" },
    { symbol: "TSM", name: "Taiwan Semiconductor", sec: "US <Equity>" },
    { symbol: "CL=F", name: "Crude Oil WTI", sec: "CL1 <Cmdty>" },
    { symbol: "BZ=F", name: "Brent Crude Oil", sec: "CO1 <Cmdty>" },
    { symbol: "BTC-USD", name: "Bitcoin USD", sec: "XBT <Curncy>" }
];

class TerminalCommandBar {
    constructor() {
        this.input = document.getElementById("commandInput");
        this.promptBox = document.querySelector(".command-prompt-box");
        this.fkeys = document.querySelectorAll(".function-keys .fkey-btn");
        this.autocompleteDropdown = null;
        this.init();
    }

    init() {
        if (!this.input) return;

        this.initAutocomplete();

        this.input.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                this.executeCommand(this.input.value);
                this.hideAutocomplete();
            } else if (e.key === "Escape") {
                this.hideAutocomplete();
                window.terminalApp.restorePanels();
            }
        });

        this.input.addEventListener("input", () => {
            this.handleInput(this.input.value);
        });

        this.input.addEventListener("focus", () => {
            this.handleInput(this.input.value);
        });

        document.addEventListener("click", (e) => {
            if (this.promptBox && !this.promptBox.contains(e.target)) {
                this.hideAutocomplete();
            }
        });

        // Global Keyboard Shortcuts
        document.addEventListener("keydown", (e) => {
            // Hotkey Help Modal: ? key when not focused in input
            if (e.key === "?" && document.activeElement !== this.input) {
                e.preventDefault();
                window.terminalApp.openHelpModal();
                return;
            }

            // Function Key Shortcuts
            if (e.key === "F1") { e.preventDefault(); window.terminalApp.openHelpModal(); }
            if (e.key === "F2") { e.preventDefault(); this.input?.focus(); }
            if (e.key === "F3") { e.preventDefault(); window.terminalApp.toggleMaximizePanel("panelChartOrderBook"); }
            if (e.key === "F4") { e.preventDefault(); window.terminalApp.toggleMaximizePanel("panelSupplyChain"); }
            if (e.key === "F5") { e.preventDefault(); window.terminalApp.toggleMaximizePanel("panelFundamentals"); }
            if (e.key === "F6") { e.preventDefault(); window.terminalApp.commoditiesController.setTab("energy"); }
            if (e.key === "F7") { e.preventDefault(); window.terminalApp.commoditiesController.setTab("maritime"); }
            if (e.key === "F8") { e.preventDefault(); window.terminalApp.openSettingsModal(); }
            if (e.key === "F9") { e.preventDefault(); window.terminalApp.newsWireController.openNewsDrawer(); }
            if (e.key === "F10") { e.preventDefault(); window.terminalApp.bqlScreenerController.openScreener(); }
            if (e.key === "F11") { e.preventDefault(); window.terminalApp.askbController.openAssistant(); }
            if (e.key === "Escape") {
                window.terminalApp.restorePanels();
                window.terminalApp.debtHealthController.closeSecFilingDrawer();
                window.terminalApp.newsWireController.closeNewsDrawer();
                window.terminalApp.askbController.closeAssistant();
                window.terminalApp.bqlScreenerController.closeScreener();
                window.terminalApp.closeSettingsModal();
                window.terminalApp.closeHelpModal();
                this.input?.focus();
            }
        });

        this.fkeys.forEach(btn => {
            btn.addEventListener("click", () => {
                const cmd = btn.dataset.cmd;
                if (cmd) this.executeCommand(cmd);
            });
        });
    }

    initAutocomplete() {
        if (!this.promptBox) return;
        this.promptBox.style.position = "relative";
        
        const dropdown = document.createElement("div");
        dropdown.className = "command-autocomplete-dropdown";
        dropdown.style.display = "none";
        this.promptBox.appendChild(dropdown);
        this.autocompleteDropdown = dropdown;
    }

    handleInput(rawVal) {
        if (!this.autocompleteDropdown) return;
        const val = (rawVal || "").trim().toUpperCase();

        if (!val) {
            this.renderPopularSuggestions();
            return;
        }

        const matches = [];

        // 1. Check Mnemonics & Commands
        BLOOMBERG_MNEMONICS.forEach(m => {
            if (m.cmd.includes(val) || m.desc.toUpperCase().includes(val)) {
                matches.push({
                    text: `${m.cmd} <GO>`,
                    desc: m.desc,
                    exec: m.cmd
                });
            }
        });

        // 2. Check Ticker + Bloomberg Yellow-Key syntax combinations
        POPULAR_TICKERS.forEach(t => {
            if (t.symbol.startsWith(val) || t.name.toUpperCase().includes(val)) {
                matches.push({
                    text: `${t.symbol} ${t.sec} <GO>`,
                    desc: `Load all panels for ${t.name}`,
                    exec: t.symbol
                });
                matches.push({
                    text: `${t.symbol} ${t.sec} ERN <GO>`,
                    desc: `${t.symbol} 8Q Earnings Beats & Consensus vs Actual EPS`,
                    exec: `${t.symbol} ERN`
                });
                matches.push({
                    text: `${t.symbol} ${t.sec} OMON <GO>`,
                    desc: `${t.symbol} Options Chain, Implied Vol & Greeks Matrix`,
                    exec: `${t.symbol} OMON`
                });
                matches.push({
                    text: `${t.symbol} ${t.sec} SPLC <GO>`,
                    desc: `${t.symbol} Supply Chain Network DAG & Risk Blast Radius`,
                    exec: `${t.symbol} SPLC`
                });
                matches.push({
                    text: `${t.symbol} ${t.sec} GP <GO>`,
                    desc: `${t.symbol} Graph Price, RSI, MACD & Depth`,
                    exec: `${t.symbol} GP`
                });
                matches.push({
                    text: `${t.symbol} ${t.sec} CRPR <GO>`,
                    desc: `${t.symbol} Credit Solvency, Altman Z & Piotroski F`,
                    exec: `${t.symbol} CRPR`
                });
                matches.push({
                    text: `${t.symbol} ${t.sec} OWN <GO>`,
                    desc: `${t.symbol} Institutional 13F Holders & Form 4 Insiders`,
                    exec: `${t.symbol} OWN`
                });
                matches.push({
                    text: `${t.symbol} ${t.sec} COMP <GO>`,
                    desc: `${t.symbol} Relative % Performance vs SPY/QQQ Benchmark`,
                    exec: `${t.symbol} COMP`
                });
            }
        });

        if (matches.length > 0) {
            this.autocompleteDropdown.innerHTML = matches.slice(0, 9).map(m => `
                <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('${m.exec}')">
                    <span class="text-amber text-bold">${m.text}</span>
                    <span class="text-dim" style="font-size:10px;">${m.desc}</span>
                </div>
            `).join("");
            this.autocompleteDropdown.style.display = "block";
        } else {
            this.autocompleteDropdown.style.display = "none";
        }
    }

    renderPopularSuggestions() {
        if (!this.autocompleteDropdown) return;
        this.autocompleteDropdown.innerHTML = `
            <div style="padding:4px 10px; font-size:9.5px; color:var(--text-dim); border-bottom:1px solid rgba(255,255,255,0.06); font-weight:700;">
                BLOOMBERG PROFESSIONAL COMMANDS &amp; ASSETS (TYPE OR CLICK):
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('YCRV')">
                <span class="text-cyan text-bold">📈 YCRV &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Dynamic U.S. Treasury Yield Curve Matrix (1M to 30Y)</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('OMON')">
                <span class="text-purple text-bold">⚡ OMON &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Options Chain, Implied Volatility &amp; Greeks Monitor</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('ERN')">
                <span class="text-green text-bold">🎯 ERN &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">8-Quarter Earnings Surprise &amp; Historical Beats</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('ASKB')">
                <span class="text-amber text-bold">✨ ASKB &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Conversational AI Agent (e.g. ASKB Why did NVDA surge?)</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('EQS')">
                <span class="text-cyan text-bold">📊 EQS &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Institutional Equity Screener &amp; BQL Engine</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('NVDA SPLC')">
                <span class="text-green text-bold">NVDA US &lt;Equity&gt; SPLC &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">NVIDIA Supply Chain DAG &amp; Disruption Shock Simulation</span>
            </div>
        `;
        this.autocompleteDropdown.style.display = "block";
    }

    selectAutocomplete(cmd) {
        this.input.value = cmd;
        this.executeCommand(cmd);
        this.hideAutocomplete();
    }

    hideAutocomplete() {
        if (this.autocompleteDropdown) {
            this.autocompleteDropdown.style.display = "none";
        }
    }

    executeCommand(rawText) {
        if (!rawText) return;
        let cleanRaw = rawText.trim().replace(/<GO>/i, "").replace(/<EQUITY>/i, "").replace(/<CMDTY>/i, "").replace(/<CURNCY>/i, "").replace(/\bUS\b/i, "").trim();
        this.input.value = "";
        this.hideAutocomplete();

        console.log(`[COMMAND] Executing Bloomberg Command: "${cleanRaw}"`);

        // Check for ASKB natural language query
        if (cleanRaw.toUpperCase().startsWith("ASKB")) {
            const query = cleanRaw.replace(/^ASKB/i, "").trim();
            window.terminalApp.askbController.openAssistant(query);
            return;
        }

        // Check for BQL direct expression
        if (cleanRaw.toUpperCase().startsWith("BQL")) {
            window.terminalApp.bqlScreenerController.openScreener(cleanRaw);
            return;
        }

        // Check for EQS (Equity Screener)
        if (cleanRaw.toUpperCase() === "EQS" || cleanRaw.toUpperCase() === "SCREEN" || cleanRaw.toUpperCase() === "SCREENER") {
            window.terminalApp.bqlScreenerController.openScreener();
            return;
        }

        // Check for COMP (Multi-Asset Comparison)
        if (cleanRaw.toUpperCase().startsWith("COMP")) {
            const parts = cleanRaw.toUpperCase().split(/\s+/);
            const bench = parts[1] || "SPY";
            window.terminalApp.chartEngine.toggleCompMode(bench);
            return;
        }

        const text = cleanRaw.toUpperCase();
        const parts = text.split(/\s+/).filter(Boolean);
        let p1 = parts[0];
        let p2 = parts[1];

        // 1. HELP Mnemonic
        if (p1 === "HELP") {
            window.terminalApp.openHelpModal();
            return;
        }

        // 2. CONFIG / KEYS Mnemonic
        if (p1 === "CONFIG" || p1 === "KEYS" || p1 === "SETTINGS") {
            window.terminalApp.openSettingsModal();
            return;
        }

        // 3. YCRV (Yield Curve) Mnemonic
        if (p1 === "YCRV" || p1 === "CURVE" || p1 === "YIELD" || p1 === "YIELDS") {
            window.terminalApp.commoditiesController.setTab("yieldcurve");
            return;
        }

        // 4. OMON (Options Greeks & IV Monitor) Mnemonic
        if (p1 === "OMON" || p1 === "OPT" || p1 === "OPTIONS" || p1 === "GREEKS") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.orderBook.setView("omon");
            return;
        }

        // 5. ERN (Earnings Surprise) Mnemonic
        if (p1 === "ERN" || p1 === "EARNINGS" || p1 === "BEATS") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.debtHealthController.setTab("earnings");
            window.terminalApp.toggleMaximizePanel("panelFundamentals");
            return;
        }

        // 6. NEWS / TOP / WIRE
        if (p1 === "NEWS" || p1 === "TOP" || p1 === "WIRE" || p1 === "READ") {
            if (p2) {
                window.terminalApp.setSymbol(p2);
                window.terminalApp.debtHealthController.setTab("news");
            } else {
                window.terminalApp.newsWireController.openNewsDrawer();
            }
            return;
        }

        // 7. AIS / MARITIME / SHIP / MAP
        if (p1 === "AIS" || p1 === "SHIP" || p1 === "MAP" || p1 === "MARITIME") {
            window.terminalApp.commoditiesController.setTab("maritime");
            return;
        }

        // 8. EIA / WTI / MACRO
        if (p1 === "EIA" || p1 === "WTI" || p1 === "MACRO") {
            window.terminalApp.commoditiesController.setTab("energy");
            return;
        }

        // 9. BUFFETT & MOAT VALUE SCORECARD
        if (p1 === "BUFFETT" || p1 === "MOAT") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openLibrary("buffett", p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 9b. ANALYSTS & PRICE TARGET CORRIDOR (ANR)
        if (p1 === "ANR" || p1 === "TARGET" || p1 === "ANALYST" || p1 === "ANALYSTS") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openLibrary("analysts", p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 9c. 6-FACTOR RADAR (RADAR)
        if (p1 === "RADAR" || p1 === "FACTOR" || p1 === "SPIDER") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openLibrary("radar", p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 9d. INTERACTIVE DCF MATRIX (DCF / VAL)
        if (p1 === "DCF" || p1 === "VAL" || p1 === "MATRIX") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openLibrary("dcf", p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 9e. BLOOMBERG AI VOICE BRIEFING (BRIEF / VOICE)
        if (p1 === "BRIEF" || p1 === "VOICE" || p1 === "AUDIO") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.playVoiceBriefing(p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 9f. INSTITUTIONAL PDF MEMO / PRINT (PDF / MEMO)
        if (p1 === "PDF" || p1 === "MEMO" || p1 === "PRINT") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.generatePdfMemo(p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 10. MGMT, GOV & 13F SUPERINVESTORS
        if (p1 === "MGMT" || p1 === "GOV" || p1 === "13F" || p1 === "BOARD") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openLibrary("leadership", p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 11. THESIS & SELL SIGNALS
        if (p1 === "THESIS" || p1 === "SELL" || p1 === "BULL" || p1 === "BEAR") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openLibrary("thesis", p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 12. ETF & FUNDS
        if (p1 === "ETF" || p1 === "FUND" || p1 === "FUNDS") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openLibrary("etf", p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 13. TRADE ON BROKER (ZERODHA, IBKR, SCHWAB, INDMONEY, GROWW)
        if (p1 === "TRADE" || p1 === "BROKER" || p1 === "BUY" || p1 === "ZERODHA" || p1 === "IBKR") {
            if (p2) window.terminalApp.setSymbol(p2);
            window.terminalApp.buffettController.openBrokerTrade(p2 || window.terminalApp.currentSymbol);
            return;
        }

        // 14. RESET / RESTORE / ESC
        if (p1 === "RESET" || p1 === "RESTORE") {
            window.terminalApp.restorePanels();
            return;
        }

        // 15. Compound Bloomberg syntax: "<TICKER> <MNEMONIC>" or "<MNEMONIC> <TICKER>"
        const isKnownMnemonic = (str) => ["DES", "FA", "BS", "SPLC", "GP", "CHART", "DEBT", "SOLV", "CRPR", "CREDIT", "OWN", "HDS", "COMP", "NEWS", "N", "CN", "QUOTE", "ERN", "OMON", "YCRV", "BUFFETT", "MOAT", "ANR", "TARGET", "RADAR", "FACTOR", "VAL", "DCF", "BRIEF", "VOICE", "PDF", "MEMO", "MGMT", "GOV", "13F", "THESIS", "SELL", "ETF", "FUND", "TRADE", "BROKER", "BUY"].includes(str);
        
        let ticker = null;
        let mnemonic = null;

        if (p1 && p2) {
            if (isKnownMnemonic(p2)) {
                ticker = p1;
                mnemonic = p2;
            } else if (isKnownMnemonic(p1)) {
                ticker = p2;
                mnemonic = p1;
            }
        }

        if (ticker && mnemonic) {
            window.terminalApp.setSymbol(ticker);

            if (mnemonic === "BUFFETT" || mnemonic === "MOAT") {
                window.terminalApp.buffettController.openLibrary("buffett", ticker);
            } else if (mnemonic === "ANR" || mnemonic === "TARGET") {
                window.terminalApp.buffettController.openLibrary("analysts", ticker);
            } else if (mnemonic === "RADAR" || mnemonic === "FACTOR") {
                window.terminalApp.buffettController.openLibrary("radar", ticker);
            } else if (mnemonic === "DCF" || mnemonic === "VAL") {
                window.terminalApp.buffettController.openLibrary("dcf", ticker);
            } else if (mnemonic === "BRIEF" || mnemonic === "VOICE") {
                window.terminalApp.buffettController.playVoiceBriefing(ticker);
            } else if (mnemonic === "PDF" || mnemonic === "MEMO") {
                window.terminalApp.buffettController.generatePdfMemo(ticker);
            } else if (mnemonic === "MGMT" || mnemonic === "GOV" || mnemonic === "13F") {
                window.terminalApp.buffettController.openLibrary("leadership", ticker);
            } else if (mnemonic === "THESIS" || mnemonic === "SELL") {
                window.terminalApp.buffettController.openLibrary("thesis", ticker);
            } else if (mnemonic === "ETF" || mnemonic === "FUND") {
                window.terminalApp.buffettController.openLibrary("etf", ticker);
            } else if (mnemonic === "TRADE" || mnemonic === "BROKER" || mnemonic === "BUY") {
                window.terminalApp.buffettController.openBrokerTrade(ticker);
            } else if (mnemonic === "DES") {
                window.terminalApp.debtHealthController.setTab("overview");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "FA" || mnemonic === "BS") {
                window.terminalApp.debtHealthController.setTab("balancesheet");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "SPLC") {
                window.terminalApp.toggleMaximizePanel("panelSupplyChain");
            } else if (mnemonic === "GP" || mnemonic === "CHART") {
                window.terminalApp.toggleMaximizePanel("panelChartOrderBook");
            } else if (mnemonic === "COMP") {
                window.terminalApp.chartEngine.toggleCompMode("SPY");
            } else if (mnemonic === "DEBT" || mnemonic === "SOLV" || mnemonic === "CRPR" || mnemonic === "CREDIT") {
                window.terminalApp.debtHealthController.setTab("solvency");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "OWN" || mnemonic === "HDS") {
                window.terminalApp.debtHealthController.setTab("ownership");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "ERN") {
                window.terminalApp.debtHealthController.setTab("earnings");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "OMON") {
                window.terminalApp.orderBook.setView("omon");
            } else if (mnemonic === "YCRV") {
                window.terminalApp.commoditiesController.setTab("yieldcurve");
            } else if (mnemonic === "NEWS" || mnemonic === "N" || mnemonic === "CN") {
                window.terminalApp.debtHealthController.setTab("news");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "QUOTE") {
                window.terminalApp.restorePanels();
            }
            return;
        }

        // 11. Single token: Mnemonic or Ticker
        if (p1 === "SPLC") {
            window.terminalApp.toggleMaximizePanel("panelSupplyChain");
            return;
        }
        if (p1 === "CHART" || p1 === "GP") {
            window.terminalApp.toggleMaximizePanel("panelChartOrderBook");
            return;
        }
        if (p1 === "DEBT" || p1 === "CRPR" || p1 === "SOLV") {
            window.terminalApp.debtHealthController.setTab("solvency");
            return;
        }
        if (p1 === "OWN" || p1 === "HDS") {
            window.terminalApp.debtHealthController.setTab("ownership");
            return;
        }
        if (p1 === "ERN") {
            window.terminalApp.debtHealthController.setTab("earnings");
            return;
        }
        if (p1 === "OMON") {
            window.terminalApp.orderBook.setView("omon");
            return;
        }
        if (p1 === "YCRV") {
            window.terminalApp.commoditiesController.setTab("yieldcurve");
            return;
        }
        if (p1 === "COMP") {
            window.terminalApp.chartEngine.toggleCompMode("SPY");
            return;
        }
        if (p1 === "QUOTE") {
            window.terminalApp.restorePanels();
            return;
        }

        // Direct ticker change (e.g. "NVDA", "AAPL", "BTC-USD", "XOM")
        window.terminalApp.setSymbol(p1);
    }
}

window.TerminalCommandBar = TerminalCommandBar;
