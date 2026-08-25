/* ==========================================================
   Meridian Prime Terminal - Institutional Stock Screener (EQS) & BQL Console
   Multi-Factor Screening across Market Cap, P/E, Debt/Equity, ROE, 1Y Return,
   Sector & Dynamic Bloomberg Query Language (BQL) Parser
   ========================================================== */

"use strict";

class BQLScreenerController {
    constructor() {
        this.drawer = document.getElementById("eqsScreenerDrawer");
        this.tableBody = document.getElementById("eqsResultsBody");
        this.statsHeader = document.getElementById("eqsStatsHeader");
        this.bqlInput = document.getElementById("eqsBqlInput");
        this.currentResults = [];
        this.sortField = "marketCap";
        this.sortAsc = false;

        this.init();
    }

    init() {
        if (!this.bqlInput) return;

        this.bqlInput.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                this.executeCustomBql(this.bqlInput.value);
            }
        });
    }

    openScreener(initialBql = "") {
        if (!this.drawer) return;
        this.drawer.style.display = "flex";

        if (initialBql) {
            if (this.bqlInput) this.bqlInput.value = initialBql;
            this.executeCustomBql(initialBql);
        } else {
            this.runFilterSearch();
        }
    }

    closeScreener() {
        if (this.drawer) this.drawer.style.display = "none";
    }

    async runFilterSearch() {
        const sectorEl = document.getElementById("eqsFilterSector");
        const mcapEl = document.getElementById("eqsFilterMcap");
        const peEl = document.getElementById("eqsFilterPe");
        const deEl = document.getElementById("eqsFilterDe");
        const roeEl = document.getElementById("eqsFilterRoe");
        const retEl = document.getElementById("eqsFilterRet");

        const filters = {
            sector: sectorEl ? sectorEl.value : "ALL",
            minMarketCap: mcapEl ? parseFloat(mcapEl.value) || 0 : 0,
            maxPe: peEl ? parseFloat(peEl.value) || 999 : 999,
            maxDebtToEquity: deEl ? parseFloat(deEl.value) || 999 : 999,
            minRoe: roeEl ? parseFloat(roeEl.value) || -999 : -999,
            minReturn1Y: retEl ? parseFloat(retEl.value) || -999 : -999
        };

        if (this.tableBody) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="11" style="text-align:center; padding:30px; color:var(--text-muted);">
                        <span class="live-dot" style="margin-right:8px;"></span> Executing multi-factor screening across equity universe...
                    </td>
                </tr>
            `;
        }

        try {
            const data = await window.apiClient.queryScreener(filters);
            this.currentResults = data.securities || [];
            this.renderTable(this.currentResults, `SCREENER QUERY (${this.currentResults.length} MATCHES)`);
        } catch (e) {
            console.error("Screener query failed:", e);
        }
    }

    async executeCustomBql(rawBql) {
        if (!rawBql) return;
        const bql = rawBql.trim();
        if (this.bqlInput) this.bqlInput.value = bql;

        if (this.tableBody) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="11" style="text-align:center; padding:30px; color:var(--text-muted);">
                        <span class="live-dot" style="margin-right:8px;"></span> Compiling BQL query expression &amp; filtering universe...
                    </td>
                </tr>
            `;
        }

        try {
            const data = await window.apiClient.executeBql(bql);
            this.currentResults = data.securities || [];
            this.renderTable(this.currentResults, `BQL RESULT: ${bql} (${this.currentResults.length} MATCHES)`);
        } catch (e) {
            console.error("BQL execution failed:", e);
        }
    }

    setSampleBql(sample) {
        if (this.bqlInput) this.bqlInput.value = sample;
        this.executeCustomBql(sample);
    }

    renderTable(securities, statusText) {
        if (!this.tableBody) return;

        if (this.statsHeader) {
            this.statsHeader.textContent = statusText || `DISPLAYING ${securities.length} CONSTITUENTS`;
        }

        if (!securities || securities.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="11" style="text-align:center; padding:30px; color:var(--text-muted);">
                        No securities met the specified multi-factor criteria. Try loosening the filter constraints.
                    </td>
                </tr>
            `;
            return;
        }

        // Sort securities
        const sorted = [...securities].sort((a, b) => {
            const va = a[this.sortField] !== undefined ? a[this.sortField] : 0;
            const vb = b[this.sortField] !== undefined ? b[this.sortField] : 0;
            return this.sortAsc ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
        });

        const formatB = (val) => val ? `$${(val / 1e9).toFixed(1)}B` : "N/A";
        const formatPct = (val) => val !== undefined ? `${val >= 0 ? '+' : ''}${val.toFixed(1)}%` : "N/A";

        this.tableBody.innerHTML = sorted.map(s => {
            const retColor = s.return1Y >= 0 ? "var(--accent-green)" : "var(--accent-red)";
            const roeColor = s.roe >= 15 ? "var(--accent-green)" : (s.roe < 0 ? "var(--accent-red)" : "var(--text-primary)");
            const zColor = s.altmanZScore >= 3.0 ? "var(--accent-green)" : (s.altmanZScore < 1.8 ? "var(--accent-red)" : "var(--accent-amber)");

            return `
                <tr style="cursor:pointer; transition:background 0.12s ease;"
                    onmouseover="this.style.background='rgba(255,170,0,0.06)'"
                    onmouseout="this.style.background='transparent'"
                    onclick="window.terminalApp.setSymbol('${s.symbol}'); window.terminalApp.bqlScreenerController.closeScreener();"
                    title="Click to load ${s.symbol} into terminal workspace">
                    <td style="font-weight:800; color:var(--accent-amber);">${s.symbol}</td>
                    <td style="text-align:left; font-weight:600; color:var(--text-primary);">${s.name}</td>
                    <td><span class="status-pill amber" style="font-size:8.5px;">${s.sector}</span></td>
                    <td style="font-weight:700; color:#fff;">$${s.price.toFixed(2)}</td>
                    <td style="color:var(--accent-green); font-weight:600;">${formatB(s.marketCap)}</td>
                    <td>${s.peRatio ? s.peRatio.toFixed(1) + 'x' : 'N/A'}</td>
                    <td>${s.debtToEquity !== undefined ? s.debtToEquity.toFixed(2) + 'x' : 'N/A'}</td>
                    <td style="color:${roeColor}; font-weight:600;">${s.roe !== undefined ? s.roe.toFixed(1) + '%' : 'N/A'}</td>
                    <td style="color:${retColor}; font-weight:700;">${formatPct(s.return1Y)}</td>
                    <td style="color:${zColor}; font-weight:700;">${s.altmanZScore !== undefined ? s.altmanZScore.toFixed(2) : 'N/A'}</td>
                    <td><span class="status-pill live" style="font-size:8.5px;">${s.creditRating || 'A'}</span></td>
                </tr>
            `;
        }).join("");
    }

    sortBy(field) {
        if (this.sortField === field) {
            this.sortAsc = !this.sortAsc;
        } else {
            this.sortField = field;
            this.sortAsc = false;
        }
        this.renderTable(this.currentResults, this.statsHeader?.textContent || "");
    }

    exportCsv() {
        if (!this.currentResults || this.currentResults.length === 0) return;
        const headers = ["Symbol", "Name", "Sector", "Price", "MarketCap", "PE", "DebtEquity", "ROE", "1YReturn", "AltmanZ", "CreditRating"];
        const rows = this.currentResults.map(s => [
            s.symbol, `"${s.name}"`, `"${s.sector}"`, s.price, s.marketCap, s.peRatio, s.debtToEquity, s.roe, s.return1Y, s.altmanZScore, s.creditRating
        ]);
        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `Meridian_EQS_Screener_${Date.now()}.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
    }
}

window.BQLScreenerController = BQLScreenerController;
