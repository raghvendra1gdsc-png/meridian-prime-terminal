/* ==========================================================
   QuantTrack Bloomberg Terminal X - Command Bar & Bloomberg Parser
   Supports: <TICKER> DES, <TICKER> FA, <TICKER> SPLC, <TICKER> GP,
   AIS, EIA, TOP, CONFIG, HELP with interactive live autocomplete.
   ========================================================== */

"use strict";

const BLOOMBERG_MNEMONICS = [
    { cmd: "DES", desc: "Security Description & Operational Overview" },
    { cmd: "FA", desc: "Financial Analysis (SEC EDGAR Balance Sheet)" },
    { cmd: "SPLC", desc: "Supply Chain & Counterparty Concentration Graph" },
    { cmd: "GP", desc: "Graph Price & Candlestick Technical Analysis" },
    { cmd: "DEBT", desc: "Debt Solvency, Credit Ratios & Altman Z-Score" },
    { cmd: "NEWS", desc: "Company / Market News Wire" },
    { cmd: "AIS", desc: "Real-Time Maritime AIS Commodity Tracker" },
    { cmd: "EIA", desc: "U.S. EIA Petroleum Intelligence & WPSR" },
    { cmd: "TOP", desc: "Live Breaking Financial News Wire" },
    { cmd: "CONFIG", desc: "API Credentials & Environment Settings" },
    { cmd: "HELP", desc: "Bloomberg Terminal Command Matrix & Shortcut Guide" },
    { cmd: "RESET", desc: "Restore Standard 4-Quadrant Layout" }
];

const POPULAR_TICKERS = [
    { symbol: "AAPL", name: "Apple Inc." },
    { symbol: "NVDA", name: "NVIDIA Corporation" },
    { symbol: "TSLA", name: "Tesla, Inc." },
    { symbol: "MSFT", name: "Microsoft Corporation" },
    { symbol: "AMZN", name: "Amazon.com, Inc." },
    { symbol: "GOOGL", name: "Alphabet Inc." },
    { symbol: "META", name: "Meta Platforms, Inc." },
    { symbol: "XOM", name: "Exxon Mobil Corp." },
    { symbol: "JPM", name: "JPMorgan Chase & Co." },
    { symbol: "LLY", name: "Eli Lilly and Co." },
    { symbol: "BA", name: "The Boeing Company" },
    { symbol: "CL=F", name: "Crude Oil (WTI Futures)" },
    { symbol: "BZ=F", name: "Brent Crude Oil Futures" },
    { symbol: "BTC-USD", name: "Bitcoin USD Spot" }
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
            if (e.key === "F6") { e.preventDefault(); window.terminalApp.toggleMaximizePanel("panelCommoditiesMacro"); }
            if (e.key === "F7") { e.preventDefault(); window.terminalApp.commoditiesController.setTab("maritime"); }
            if (e.key === "F8") { e.preventDefault(); window.terminalApp.openSettingsModal(); }
            if (e.key === "F9") { e.preventDefault(); window.terminalApp.newsWireController.openNewsDrawer(); }
            if (e.key === "Escape") {
                window.terminalApp.restorePanels();
                window.terminalApp.debtHealthController.closeSecFilingDrawer();
                window.terminalApp.newsWireController.closeNewsDrawer();
                window.terminalApp.closeSettingsModal();
                window.terminalApp.closeHelpModal();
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

        // 2. Check Ticker + Mnemonic combinations
        POPULAR_TICKERS.forEach(t => {
            if (t.symbol.startsWith(val) || t.name.toUpperCase().includes(val)) {
                matches.push({
                    text: `${t.symbol} <GO>`,
                    desc: `Load all 5 panels for ${t.name}`,
                    exec: t.symbol
                });
                matches.push({
                    text: `${t.symbol} SPLC <GO>`,
                    desc: `${t.symbol} Supply Chain Network Graph`,
                    exec: `${t.symbol} SPLC`
                });
                matches.push({
                    text: `${t.symbol} GP <GO>`,
                    desc: `${t.symbol} Candlestick Price Graph & Depth`,
                    exec: `${t.symbol} GP`
                });
                matches.push({
                    text: `${t.symbol} DES <GO>`,
                    desc: `${t.symbol} Overview & Valuation Multiples`,
                    exec: `${t.symbol} DES`
                });
                matches.push({
                    text: `${t.symbol} FA <GO>`,
                    desc: `${t.symbol} SEC EDGAR Balance Sheet & Solvency`,
                    exec: `${t.symbol} FA`
                });
            }
        });

        if (matches.length > 0) {
            this.autocompleteDropdown.innerHTML = matches.slice(0, 8).map(m => `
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
                BLOOMBERG MNEMONICS &amp; ASSETS (TYPE OR CLICK):
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('NVDA SPLC')">
                <span class="text-amber text-bold">NVDA SPLC &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Focus NVIDIA SPLC Supply Chain Tree</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('TSLA GP')">
                <span class="text-amber text-bold">TSLA GP &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Focus Tesla Candlestick Price Graph</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('AIS')">
                <span class="text-cyan text-bold">AIS &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Real-Time Maritime Commodity Tanker Map</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('JPM FA')">
                <span class="text-amber text-bold">JPM FA &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">JPMorgan SEC EDGAR Balance Sheet &amp; Ratios</span>
            </div>
            <div class="command-autocomplete-item" onclick="window.terminalApp.commandBar.selectAutocomplete('HELP')">
                <span class="text-green text-bold">HELP &lt;GO&gt;</span>
                <span class="text-dim" style="font-size:10px;">Open Bloomberg Shortcut Cheat Sheet (F1)</span>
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
        const text = rawText.trim().toUpperCase().replace(/<GO>/g, "").trim();
        this.input.value = "";
        this.hideAutocomplete();

        console.log(`[COMMAND] Executing Bloomberg Command: "${text}"`);

        const parts = text.split(/\s+/);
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
        const isKnownMnemonic = (str) => ["DES", "FA", "BS", "SPLC", "GP", "CHART", "DEBT", "SOLV", "NEWS", "CN", "QUOTE"].includes(str);
        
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
            } else if (mnemonic === "DEBT" || mnemonic === "SOLV") {
                window.terminalApp.debtHealthController.setTab("solvency");
                window.terminalApp.toggleMaximizePanel("panelFundamentals");
            } else if (mnemonic === "NEWS" || mnemonic === "CN") {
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
        if (p1 === "DEBT") {
            window.terminalApp.debtHealthController.setTab("solvency");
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
