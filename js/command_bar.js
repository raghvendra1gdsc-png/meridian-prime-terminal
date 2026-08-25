/* ==========================================================
   Meridian Prime Terminal - Command Bar & Bloomberg Parser
   Supports: <TICKER> US <Equity> DES, <TICKER> US <Equity> SPLC,
   <TICKER> US <Equity> GP, <TICKER> CRPR, <TICKER> OWN, <TICKER> N,
   COMP <GO>, ASKB <QUERY>, EQS, BQL, AIS, EIA, TOP, CONFIG, HELP
   with interactive live Bloomberg-syntax autocomplete & hotkeys.
   ========================================================== */

"use strict";

const BLOOMBERG_MNEMONICS = [
    { cmd: "ASKB", syntax: "ASKB <QUERY>", desc: "Bloomberg Conversational AI Market Assistant (e.g. ASKB Why did NVDA surge?)" },
    { cmd: "EQS", syntax: "EQS <GO>", desc: "Institutional Equity & Multi-Factor Screener" },
    { cmd: "BQL", syntax: "BQL <GO>", desc: "Bloomberg Query Language (BQL) Execution Console" },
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
                matches.push({
                    text: `${t.symbol} ${t.sec} DES <GO>`,
                    desc: `${t.symbol} Corporate Overview & Valuation Multiples`,
                    exec: `${t.symbol} DES`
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
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('AAPL CRPR')">
                <span class="text-cyan text-bold">AAPL US &lt;Equity&gt; CRPR &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Apple Credit Solvency, Altman Z &amp; Piotroski F</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('COMP')">
                <span class="text-purple text-bold">COMP &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Multi-Asset Benchmark Performance Overlay (SPY / QQQ)</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('AIS')">
                <span class="text-cyan text-bold">AIS &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Real-Time Maritime AIS Commodity Tanker Map</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('TOP')">
                <span class="text-green text-bold">TOP &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Live Breaking Financial News Wire Stream</span>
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

        // Check for ASKB natural language query (e.g. "ASKB Why did JPM move today?")
        if (cleanRaw.toUpperCase().startsWith("ASKB")) {
            const query = cleanRaw.replace(/^ASKB/i, "").trim();
            window.terminalApp.askbController.openAssistant(query);
            return;
        }

        // Check for BQL direct expression (e.g. BQL("MEMBERS('SPX') WHERE ROE > 20"))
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

        // 3. NEWS / TOP / WIRE
        if (p1 === "NEWS" || p1 === "TOP" || p1 === "WIRE" || p1 === "READ") {
            if (p2) {
                window.terminalApp.setSymbol(p2);
                window.terminalApp.debtHealthController.setTab("news");
            } else {
                window.terminalApp.newsWireController.openNewsDrawer();
            }
            return;
        }

        // 4. AIS / MARITIME / SHIP / MAP
        if (p1 === "AIS" || p1 === "SHIP" || p1 === "MAP" || p1 === "MARITIME") {
            window.terminalApp.commoditiesController.setTab("maritime");
            return;
        }

        // 5. EIA / WTI / MACRO
        if (p1 === "EIA" || p1 === "WTI" || p1 === "MACRO") {
            window.terminalApp.commoditiesController.setTab("energy");
            return;
        }

        // 6. RESET / RESTORE / ESC
        if (p1 === "RESET" || p1 === "RESTORE") {
            window.terminalApp.restorePanels();
            return;
        }

        // 7. Compound Bloomberg syntax: "<TICKER> <MNEMONIC>" or "<MNEMONIC> <TICKER>"
        const isKnownMnemonic = (str) => ["DES", "FA", "BS", "SPLC", "GP", "CHART", "DEBT", "SOLV", "CRPR", "CREDIT", "OWN", "HDS", "COMP", "NEWS", "N", "CN", "QUOTE"].includes(str);
        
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

            if (mnemonic === "DES") {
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
            } else if (mnemonic === "NEWS" || mnemonic === "N" || mnemonic === "CN") {
                window.terminalApp.debtHealthController.setTab("news");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "QUOTE") {
                window.terminalApp.restorePanels();
            }
            return;
        }

        // 8. Single token: Mnemonic or Ticker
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
