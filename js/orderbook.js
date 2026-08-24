/* ==========================================================
   QuantTrack Bloomberg Terminal X - Level 2 Order Book Depth
   Optimized with requestAnimationFrame & 150ms Coalescing Buffer
   ========================================================== */

"use strict";

class OrderBookController {
    constructor() {
        this.bidsBody = document.getElementById("obBidsBody");
        this.asksBody = document.getElementById("obAsksBody");
        this.spreadBadge = document.getElementById("obSpreadBadge");
        this.imbalancePill = document.getElementById("obImbalance");
        this.currentSymbol = "AAPL";
        
        // Throttling & rAF State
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
        } catch (e) {
            console.warn("OrderBook fetch failed:", e);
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
            // Buffer update for remainder of window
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

    // Direct render alias for backward-compat
    render(data) {
        this.queueRender(data);
    }

    executeRender() {
        const data = this.pendingData;
        if (!data) return;

        const start = performance.now();
        const maxDepth = Math.max(data.totalBidDepth || 1, data.totalAskDepth || 1);

        // Render Asks (Reversed: highest price at top, lowest at bottom near spread)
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

        // Render Bids (Descending: best bid at top)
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

        const renderDuration = performance.now() - start;
        if (renderDuration > 20) {
            console.debug(`[OrderBook] Render took ${renderDuration.toFixed(1)}ms`);
        }
    }
}

window.OrderBookController = OrderBookController;
