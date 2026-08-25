/* ==========================================================
   Meridian Prime Terminal - Level 2 Order Book Depth & Options Greeks Monitor (OMON)
   Supports: L2 Real-time Order Ladder & Institutional Options Chain Matrix
   ========================================================== */

"use strict";

class OrderBookController {
    constructor() {
        this.container = document.querySelector(".orderbook-section");
        this.bidsBody = document.getElementById("obBidsBody");
        this.asksBody = document.getElementById("obAsksBody");
        this.spreadBadge = document.getElementById("obSpreadBadge");
        this.imbalancePill = document.getElementById("obImbalance");
        this.currentSymbol = "AAPL";
        this.activeView = "l2"; // "l2" or "omon"
        this.currentExpiration = 30; // 30, 60, 90, 180
        this.cachedOptionsData = null;
        
        // Throttling & rAF State for L2
        this.pendingData = null;
        this.rafScheduled = false;
        this.lastRenderTime = 0;
        this.throttleBufferMs = 150;
        this.previousBids = new Map();
        this.previousAsks = new Map();
    }

    async loadOrderBook(symbol) {
        this.currentSymbol = symbol.toUpperCase();
        try {
            const data = await window.apiClient.getOrderBook(this.currentSymbol);
            this.queueRender(data);
            if (this.activeView === "omon") {
                this.loadOptionsChain(this.currentSymbol, this.currentExpiration);
            }
        } catch (e) {
            console.warn("OrderBook fetch failed:", e);
        }
    }

    async loadOptionsChain(symbol, expDays = 30) {
        this.currentSymbol = symbol.toUpperCase();
        this.currentExpiration = expDays;
        try {
            const data = await window.apiClient.getOptionsChain(this.currentSymbol, this.currentExpiration);
            this.cachedOptionsData = data;
            if (this.activeView === "omon") {
                this.renderOmonView();
            }
        } catch (e) {
            console.warn("Options chain fetch failed:", e);
        }
    }

    setView(viewName) {
        this.activeView = viewName;
        const l2View = document.getElementById("obL2ViewContainer");
        const omonView = document.getElementById("obOmonViewContainer");
        const btnL2 = document.getElementById("obTabBtnL2");
        const btnOmon = document.getElementById("obTabBtnOmon");

        if (viewName === "l2") {
            if (l2View) l2View.style.display = "block";
            if (omonView) omonView.style.display = "none";
            if (btnL2) btnL2.classList.add("active");
            if (btnOmon) btnOmon.classList.remove("active");
            if (this.pendingData) this.executeRender();
        } else {
            if (l2View) l2View.style.display = "none";
            if (omonView) omonView.style.display = "block";
            if (btnL2) btnL2.classList.remove("active");
            if (btnOmon) btnOmon.classList.add("active");
            this.loadOptionsChain(this.currentSymbol, this.currentExpiration);
        }
    }

    queueRender(data) {
        if (!data) return;
        this.pendingData = data;

        const now = performance.now();
        const timeSinceLast = now - this.lastRenderTime;

        if (timeSinceLast >= this.throttleBufferMs) {
            if (!this.rafScheduled) {
                this.rafScheduled = true;
                requestAnimationFrame(() => {
                    this.executeRender();
                    this.rafScheduled = false;
                    this.lastRenderTime = performance.now();
                });
            }
        } else {
            if (!this.rafScheduled) {
                this.rafScheduled = true;
                setTimeout(() => {
                    requestAnimationFrame(() => {
                        this.executeRender();
                        this.rafScheduled = false;
                        this.lastRenderTime = performance.now();
                    });
                }, this.throttleBufferMs - timeSinceLast);
            }
        }
    }

    render(data) {
        this.queueRender(data);
    }

    executeRender() {
        if (this.activeView !== "l2") return;
        const data = this.pendingData;
        if (!data) return;

        const maxDepth = Math.max(data.totalBidDepth || 1, data.totalAskDepth || 1);

        // Render Asks
        if (this.asksBody && data.asks) {
            const displayAsks = [...data.asks.slice(0, 6)].reverse();
            this.asksBody.innerHTML = displayAsks.map(a => {
                const depthPct = Math.min(Math.round((a.cumulative / maxDepth) * 100), 100);
                const prevSize = this.previousAsks.get(a.price);
                const flashClass = prevSize && prevSize !== a.size ? "flash-ask" : "";
                this.previousAsks.set(a.price, a.size);

                return `
                    <tr class="ob-ask-row ${flashClass}">
                        <td style="position:relative;">
                            <div class="depth-bar ask" style="width:${depthPct}%;"></div>
                            <span style="position:relative; z-index:1;">${a.orders}</span>
                        </td>
                        <td style="position:relative; z-index:1;">${Number(a.size).toLocaleString()}</td>
                        <td style="position:relative; z-index:1; font-weight:700;">$${Number(a.price).toFixed(2)}</td>
                    </tr>
                `;
            }).join("");
        }

        // Render Spread Mid Badge
        if (this.spreadBadge) {
            this.spreadBadge.innerHTML = `
                MID: $${Number(data.midPrice).toFixed(2)} | SPREAD: $${Number(data.spread).toFixed(2)} (${data.spreadBps || 0.6} bps)
            `;
        }

        // Render Bids
        if (this.bidsBody && data.bids) {
            const displayBids = data.bids.slice(0, 6);
            this.bidsBody.innerHTML = displayBids.map(b => {
                const depthPct = Math.min(Math.round((b.cumulative / maxDepth) * 100), 100);
                const prevSize = this.previousBids.get(b.price);
                const flashClass = prevSize && prevSize !== b.size ? "flash-bid" : "";
                this.previousBids.set(b.price, b.size);

                return `
                    <tr class="ob-bid-row ${flashClass}">
                        <td style="position:relative; z-index:1; font-weight:700;">$${Number(b.price).toFixed(2)}</td>
                        <td style="position:relative; z-index:1;">${Number(b.size).toLocaleString()}</td>
                        <td style="position:relative;">
                            <div class="depth-bar bid" style="width:${depthPct}%;"></div>
                            <span style="position:relative; z-index:1;">${b.orders}</span>
                        </td>
                    </tr>
                `;
            }).join("");
        }

        // Update Imbalance Badge
        if (this.imbalancePill) {
            const imb = data.depthImbalance || 0;
            const sign = imb >= 0 ? "+" : "";
            this.imbalancePill.textContent = `IMB: ${sign}${imb}%`;
            this.imbalancePill.className = `status-pill ${imb >= 0 ? 'live' : 'danger'}`;
        }
    }

    /* ==========================================================
       OPTIONS GREEKS & IV MONITOR (OMON <GO>)
       Institutional Strike Matrix with Delta, Gamma, IV & Skew
       ========================================================== */
    renderOmonView() {
        const omonContainer = document.getElementById("obOmonViewContainer");
        if (!omonContainer) return;

        const data = this.cachedOptionsData;
        if (!data || !data.chain) {
            omonContainer.innerHTML = `
                <div style="display:flex; height:100%; align-items:center; justify-content:center; color:var(--text-muted); font-size:10px;">
                    <span class="live-dot" style="margin-right:6px;"></span> Calculating Black-Scholes Greeks for ${this.currentSymbol}...
                </div>
            `;
            return;
        }

        omonContainer.innerHTML = `
            <!-- Top Greeks & Vol Metrics Ribbon -->
            <div style="padding:4px 6px; background:rgba(0,0,0,0.4); border-bottom:1px solid var(--border-subtle); font-size:9.5px; font-family:var(--font-mono); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:4px;">
                <div style="display:flex; gap:8px;">
                    <span>ATM IV: <b class="text-cyan">${data.atmIV}%</b></span>
                    <span>P/C RATIO: <b class="${data.putCallRatio > 1 ? 'text-red' : 'text-green'}">${data.putCallRatio}</b></span>
                    <span>25Δ SKEW: <b class="text-amber">${data.skew25Delta > 0 ? '+' : ''}${data.skew25Delta}%</b></span>
                </div>
                <!-- Expiration Filter Chips -->
                <div style="display:flex; gap:2px;">
                    <button class="chip-btn ${this.currentExpiration === 30 ? 'active' : ''}" onclick="window.terminalApp.orderBook.loadOptionsChain('${this.currentSymbol}', 30)" style="font-size:8px; padding:1px 4px;">30D</button>
                    <button class="chip-btn ${this.currentExpiration === 60 ? 'active' : ''}" onclick="window.terminalApp.orderBook.loadOptionsChain('${this.currentSymbol}', 60)" style="font-size:8px; padding:1px 4px;">60D</button>
                    <button class="chip-btn ${this.currentExpiration === 90 ? 'active' : ''}" onclick="window.terminalApp.orderBook.loadOptionsChain('${this.currentSymbol}', 90)" style="font-size:8px; padding:1px 4px;">90D</button>
                    <button class="chip-btn ${this.currentExpiration === 180 ? 'active' : ''}" onclick="window.terminalApp.orderBook.loadOptionsChain('${this.currentSymbol}', 180)" style="font-size:8px; padding:1px 4px;">180D</button>
                </div>
            </div>

            <!-- Quantitative Options Matrix Table -->
            <div style="overflow-y:auto; max-height:220px;">
                <table class="macro-table" style="font-size:8.5px; width:100%; text-align:center;">
                    <thead>
                        <tr style="color:var(--text-muted); border-bottom:1px solid var(--border-card); font-size:8px;">
                            <th colspan="3" style="color:var(--accent-green); text-align:center;">CALLS</th>
                            <th style="color:#fff; background:rgba(255,255,255,0.06); text-align:center;">STRIKE</th>
                            <th colspan="3" style="color:var(--accent-red); text-align:center;">PUTS</th>
                        </tr>
                        <tr style="color:var(--text-dim); font-size:7.5px;">
                            <th>Δ Delta</th>
                            <th>IV</th>
                            <th>Bid/Ask</th>
                            <th style="background:rgba(255,255,255,0.06);">$K</th>
                            <th>Bid/Ask</th>
                            <th>IV</th>
                            <th>Δ Delta</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.chain.map(row => `
                            <tr style="${row.isATM ? 'background:rgba(255,170,0,0.12); font-weight:800;' : ''}">
                                <td style="color:var(--accent-green); font-weight:700;">+${row.call.delta.toFixed(2)}</td>
                                <td style="color:var(--text-secondary);">${row.call.ivPct}%</td>
                                <td>$${row.call.bid.toFixed(1)} / $${row.call.ask.toFixed(1)}</td>
                                <td style="background:rgba(255,255,255,0.06); font-weight:800; color:${row.isATM ? 'var(--accent-amber)' : '#fff'};">
                                    $${row.strike.toFixed(1)} ${row.isATM ? '<span style="color:var(--accent-amber); font-size:7px;">[ATM]</span>' : ''}
                                </td>
                                <td>$${row.put.bid.toFixed(1)} / $${row.put.ask.toFixed(1)}</td>
                                <td style="color:var(--text-secondary);">${row.put.ivPct}%</td>
                                <td style="color:var(--accent-red); font-weight:700;">${row.put.delta.toFixed(2)}</td>
                            </tr>
                        `).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }
}

window.OrderBookController = OrderBookController;
