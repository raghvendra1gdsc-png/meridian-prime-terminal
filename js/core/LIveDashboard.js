/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Live Dashboard — self-contained renderer
========================================================== */

"use strict";

class LiveDashboard {

    constructor(app) {

        this.app = app;
        this.eventBus = app.eventBus;

        this.watchSymbols = ["AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "META", "TSLA", "BTCUSD"];

        this.lastPrices = {};
        this.activeSymbol = "AAPL";
        this.chartHistory = {};
        this.sessionStats = {};
        this.candleBuckets = {};

        this.el = {
            watchlist: document.getElementById("watchlist"),
            orderBook: document.getElementById("orderBook"),
            portfolioBody: document.querySelector("#portfolioTable tbody"),
            riskMetrics: document.getElementById("riskMetrics"),
            alertsPanel: document.getElementById("alertsPanel"),
            aiPanel: document.getElementById("aiPanel"),
            ticker: document.getElementById("tickerContent"),
            clock: document.getElementById("clock")
        };

        this.alerts = [];

        this.init();

    }

    /* ======================================================
       INIT
    ====================================================== */

    init() {
        
        this.loadState();
        this.renderWatchlistShell();
        this.renderTradeTicket();
        this.renderOrderBook();
        this.renderPortfolio();
        this.renderRisk();
        this.initChart();
        this.wireCommandInputs();
        this.aiSay("Copilot online. Watching market, portfolio, and risk feeds.");

        if (this.eventBus && this.eventBus.on) {

            this.eventBus.on("order:created", () => this.renderOrderBook());
            this.eventBus.on("order:filled", order => this.onOrderFilled(order));
            this.eventBus.on("order:cancelled", () => this.renderOrderBook());
            this.eventBus.on("risk:updated", risk => this.renderRisk(risk));
            this.eventBus.on("portfolio:updated", () => this.renderPortfolio());

        }

        this.startMarketPolling();

    setInterval(() => this.tickClock(), 1000);
    setInterval(() => this.renderRisk(), 4000);
    setInterval(() => this.renderMovers(), 2000);
    setInterval(() => this.saveState(), 5000);


    }

    /* ======================================================
       CLOCK
    ====================================================== */

    tickClock() {

        if (!this.el.clock) return;

        this.el.clock.textContent = new Date().toLocaleTimeString("en-US", { hour12: false });

    }

    /* ======================================================
       MARKET POLLING
    ====================================================== */

    startMarketPolling() {

        const poll = () => {

            let gotAny = false;

            this.watchSymbols.forEach(symbol => {

                const asset =
                    typeof getAsset === "function" ? getAsset(symbol) : null;

                if (asset && typeof asset.price === "number") {

                    gotAny = true;

                    this.onMarketUpdate({
                        symbol,
                        price: asset.price
                    });

                }

            });

            if (gotAny && this.el.ticker && this.el.ticker.textContent.includes("Loading")) {
                this.el.ticker.textContent = "";
            }

        };

        poll();

        setInterval(poll, 400);

    }

    /* ======================================================
       WATCHLIST + MOVERS
    ====================================================== */

    renderWatchlistShell() {

        if (!this.el.watchlist) return;

        this.el.watchlist.innerHTML = "";

        if (!document.getElementById("moversPanel") && this.el.watchlist.parentElement) {

            const movers = document.createElement("div");
            movers.id = "moversPanel";
            movers.className = "movers-panel";
            movers.innerHTML = `<div class="movers-title">TOP MOVERS</div><div class="movers-list"></div>`;

            this.el.watchlist.parentElement.insertBefore(movers, this.el.watchlist);

        }

        this.watchSymbols.forEach(symbol => {

            const row = document.createElement("div");
            row.className = "liveRow";
            row.dataset.symbol = symbol;

            if (symbol === this.activeSymbol) {
                row.classList.add("symbol-active");
            }

            row.innerHTML = `
                <span class="liveSymbol">${symbol}</span>
                <span class="livePrice">--</span>
                <span class="liveChange">--</span>
            `;

            row.addEventListener("click", () => this.selectSymbol(symbol));

            this.el.watchlist.appendChild(row);

        });

    }

    renderMovers() {

        const list = document.querySelector("#moversPanel .movers-list");

        if (!list) return;

        const movers = this.watchSymbols

            .map(symbol => {

                const stats = this.sessionStats[symbol];
                const price = this.lastPrices[symbol];

                if (!stats || price == null) return null;

                const pct = ((price - stats.open) / stats.open) * 100;

                return { symbol, pct };

            })

            .filter(Boolean)

            .sort((a, b) => Math.abs(b.pct) - Math.abs(a.pct))

            .slice(0, 4);

        if (!movers.length) {
            list.innerHTML = `<span class="qs-empty">Calculating...</span>`;
            return;
        }

        list.innerHTML = movers.map(m => {

            const color = m.pct >= 0 ? "#00ff99" : "#ff4d4d";

            return `<div class="mover-row"><span>${m.symbol}</span><span style="color:${color}">${m.pct >= 0 ? "+" : ""}${m.pct.toFixed(2)}%</span></div>`;

        }).join("");

    }

    selectSymbol(symbol) {

        this.activeSymbol = symbol;

        if (this.el.watchlist) {

            this.el.watchlist.querySelectorAll("[data-symbol]").forEach(row => {
                row.classList.toggle("symbol-active", row.dataset.symbol === symbol);
            });

        }

        if (this.chartTitleEl) {
            this.chartTitleEl.textContent = symbol;
        }

        const ticketSelect = document.getElementById("ticketSymbol");
        if (ticketSelect) ticketSelect.value = symbol;

        this.drawChart(symbol);
        this.renderQuoteStats(symbol);

    }

    /* ======================================================
       MARKET UPDATE HANDLING
    ====================================================== */
onMarketUpdate(data) {

        if (!data || !data.symbol) return;

        const prev = this.lastPrices[data.symbol];
        this.lastPrices[data.symbol] = data.price;

        this.updateSessionStats(data);
        this.recordReturn(data.symbol, prev, data.price);
        this.updateWatchlistRow(data, prev);
        this.updateTicker();
        this.recordCandle(data.symbol, data.price);

        if (data.symbol === this.activeSymbol) {
            this.drawChart(data.symbol);
            this.renderQuoteStats(data.symbol);
        }

    }

    recordReturn(symbol, prevPrice, price) {

        if (prevPrice == null || !prevPrice) return;

        this.returnHistory = this.returnHistory || {};

        if (!this.returnHistory[symbol]) {
            this.returnHistory[symbol] = [];
        }

        const dailyReturn = (price - prevPrice) / prevPrice;

        const history = this.returnHistory[symbol];

        history.push(dailyReturn);

        if (history.length > 60) {
            history.shift();
        }

    }

    updateSessionStats(data) {

        if (!this.sessionStats[data.symbol]) {

            this.sessionStats[data.symbol] = {
                open: data.price,
                high: data.price,
                low: data.price,
                volume: 0,
                tickCount: 0
            };

        }

        const stats = this.sessionStats[data.symbol];

        stats.high = Math.max(stats.high, data.price);
        stats.low = Math.min(stats.low, data.price);
        stats.volume += Math.floor(50 + Math.random() * 400);
        stats.tickCount++;

    }

    getSpread(symbol) {

        const price = this.lastPrices[symbol];

        if (price == null) return null;

        const spreadPct = 0.0004 + Math.random() * 0.0003;
        const halfSpread = price * spreadPct / 2;

        return {
            bid: price - halfSpread,
            ask: price + halfSpread
        };

    }

    updateWatchlistRow(data, prevPrice) {

        if (!this.el.watchlist) return;

        const row = this.el.watchlist.querySelector(`[data-symbol="${data.symbol}"]`);

        if (!row) return;

        const priceEl = row.querySelector(".livePrice");
        const changeEl = row.querySelector(".liveChange");

        const up = prevPrice != null && data.price > prevPrice;
        const down = prevPrice != null && data.price < prevPrice;

        priceEl.textContent = "$" + data.price.toFixed(2);

        if (prevPrice != null) {

            const pct = ((data.price - prevPrice) / prevPrice) * 100;

            changeEl.textContent = (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%";
            changeEl.className = "liveChange " + (up ? "up" : down ? "down" : "");

        }

        row.classList.remove("flash-up", "flash-down");

        void row.offsetWidth;

        if (up) row.classList.add("flash-up");
        if (down) row.classList.add("flash-down");

    }

    updateTicker() {

        if (!this.el.ticker) return;

        const parts = this.watchSymbols

            .filter(s => this.lastPrices[s] != null)

            .map(s => `${s} $${this.lastPrices[s].toFixed(2)}`);

        if (parts.length) {
            this.el.ticker.textContent = parts.join("     •     ");
        }

    }

    /*=======================================================
    NEW METHOD 
    =======================================================*/
    saveState() {

    try {

        localStorage.setItem("jp-returnHistory", JSON.stringify(this.returnHistory || {}));
        localStorage.setItem("jp-sessionStats", JSON.stringify(this.sessionStats || {}));

    } catch (e) {

        console.warn("Failed to save dashboard state.", e);

    }

}

loadState() {

    try {

        const returns = localStorage.getItem("jp-returnHistory");
        const stats = localStorage.getItem("jp-sessionStats");

        if (returns) this.returnHistory = JSON.parse(returns);
        if (stats) this.sessionStats = JSON.parse(stats);

    } catch (e) {

        console.warn("Failed to load dashboard state.", e);

    }

} /* ======================================================
NEW METHOD 2
===================================================== */


resetSession() {

    localStorage.removeItem("jp-orders");
    localStorage.removeItem("jp-trades");
    localStorage.removeItem("jp-nextOrderId");
    localStorage.removeItem("jp-returnHistory");
    localStorage.removeItem("jp-sessionStats");

    location.reload();

}

    /* ======================================================
       TRADE TICKET
    ====================================================== */

    renderTradeTicket() {

        if (!this.el.orderBook || !this.el.orderBook.parentElement) return;

        if (document.getElementById("tradeTicket")) return;

        const ticket = document.createElement("div");
        ticket.id = "tradeTicket";
        ticket.className = "trade-ticket";

        ticket.innerHTML = `
            <select id="ticketSymbol">
                ${this.watchSymbols.map(s => `<option value="${s}">${s}</option>`).join("")}
            </select>
            <input id="ticketQty" type="number" min="1" value="10" />
            <button id="ticketBuy" class="ticket-buy">BUY</button>
            <button id="ticketSell" class="ticket-sell">SELL</button>
        `;

        this.el.orderBook.parentElement.insertBefore(ticket, this.el.orderBook);

        const submit = side => {

            const symbol = document.getElementById("ticketSymbol").value;
            const qty = parseInt(document.getElementById("ticketQty").value, 10);

            if (!qty || qty <= 0) return;

            if (typeof placeOrder !== "function") {
                this.pushAlert({ title: "Trade Failed", message: "Order engine unavailable.", severity: "warning" });
                return;
            }

            const order = placeOrder({
                symbol,
                side,
                type: "MARKET",
                quantity: qty
            });

            if (!order) {
                this.pushAlert({ title: "Trade Rejected", message: `Could not place ${side} order for ${symbol}.`, severity: "warning" });
            }

        };

        document.getElementById("ticketBuy").addEventListener("click", () => submit("BUY"));
        document.getElementById("ticketSell").addEventListener("click", () => submit("SELL"));

        document.getElementById("ticketSymbol").addEventListener("change", e => {
            this.selectSymbol(e.target.value);
        });

    }

    /* ======================================================
       ORDER BOOK
    ====================================================== */

    renderOrderBook() {

        if (!this.el.orderBook) return;

        const open = typeof getOpenOrders === "function" ? getOpenOrders() : [];
        const filled = typeof getFilledOrders === "function" ? getFilledOrders() : [];

        const rows = [...open, ...filled.slice(-8)];

        if (!rows.length) {
            this.el.orderBook.innerHTML = "<div class='orderRow orderEmpty'>Waiting...</div>";
            return;
        }

        this.el.orderBook.innerHTML = "";

        rows.slice().reverse().forEach(order => {

            const row = document.createElement("div");
            row.className = "orderRow";

            const color =
                order.status === "FILLED" ? "#00ff99" :
                (order.status === "CANCELLED" || order.status === "REJECTED") ? "#ff4d4d" :
                "#ffaa00";

            const cancellable =
                order.status === "NEW" || order.status === "PENDING" || order.status === "PARTIALLY_FILLED";

            row.innerHTML = `
                <span class="orderSymbol">${order.symbol}</span>
                <span class="orderSide" style="color:${order.side === "BUY" ? "#00ff99" : "#ff4d4d"}">${order.side}</span>
                <span class="orderQty">${order.quantity}</span>
                <span class="orderStatus" style="color:${color}">${order.status}</span>
                ${cancellable ? `<button class="orderCancel" data-order-id="${order.id}">✕</button>` : `<span></span>`}
            `;

            this.el.orderBook.appendChild(row);

        });

        this.el.orderBook.querySelectorAll(".orderCancel").forEach(btn => {

            btn.addEventListener("click", () => {

                const id = btn.dataset.orderId;

                if (typeof cancelOrder === "function" && cancelOrder(id)) {

                    this.pushAlert({
                        title: "Order Cancelled",
                        message: `Cancelled ${id}`,
                        severity: "info"
                    });

                    this.renderOrderBook();

                }

            });

        });

    }

    onOrderFilled(order) {

        this.renderOrderBook();
        this.renderPortfolio();
        this.renderRisk();

        this.pushAlert({
            title: "Order Filled",
            message: `${order.side} ${order.quantity} ${order.symbol} @ ${order.limitPrice ?? "market"}`,
            severity: "info"
        });

        this.aiSay(`Executed: ${order.side} ${order.quantity} ${order.symbol}.`);

    }

    /* ======================================================
       PORTFOLIO
    ====================================================== */

    renderPortfolio() {

        if (!this.el.portfolioBody) return;

        const orders = (typeof getFilledOrders === "function" ? getFilledOrders() : []);

        const positions = {};

        orders.forEach(order => {

            if (!positions[order.symbol]) {
                positions[order.symbol] = { symbol: order.symbol, qty: 0, cost: 0 };
            }

            const pos = positions[order.symbol];
            const sign = order.side === "BUY" ? 1 : -1;

            pos.qty += sign * order.quantity;
            pos.cost += sign * order.quantity * (order.limitPrice || this.lastPrices[order.symbol] || 0);

        });

        const rows = Object.values(positions).filter(p => p.qty !== 0);

        if (!rows.length) {
            this.el.portfolioBody.innerHTML = `<tr><td colspan="5" class="portfolioEmpty">No positions yet.</td></tr>`;
            this.renderPortfolioSummary(0, 0);
            return;
        }

        this.el.portfolioBody.innerHTML = "";

        let totalValue = 0;
        let totalPnl = 0;

        rows.forEach(pos => {

            const currentPrice =
                this.lastPrices[pos.symbol] ??
                (typeof getAsset === "function" ? getAsset(pos.symbol)?.price : null) ??
                0;

            const marketValue = pos.qty * currentPrice;
            const pnl = marketValue - pos.cost;
            const pnlColor = pnl >= 0 ? "#00ff99" : "#ff4d4d";

            totalValue += marketValue;
            totalPnl += pnl;

            const tr = document.createElement("tr");

            tr.innerHTML = `
                <td>${pos.symbol}</td>
                <td>${pos.qty}</td>
                <td>$${currentPrice.toFixed(2)}</td>
                <td style="color:${pnlColor}">${pnl >= 0 ? "+" : ""}$${pnl.toFixed(2)}</td>
                <td><button class="closePosition" data-symbol="${pos.symbol}" data-qty="${pos.qty}">Close</button></td>
            `;

            this.el.portfolioBody.appendChild(tr);

        });

        this.el.portfolioBody.querySelectorAll(".closePosition").forEach(btn => {

            btn.addEventListener("click", () => {

                const symbol = btn.dataset.symbol;
                const qty = parseFloat(btn.dataset.qty);

                if (!qty || typeof placeOrder !== "function") return;

                placeOrder({
                    symbol,
                    side: qty > 0 ? "SELL" : "BUY",
                    type: "MARKET",
                    quantity: Math.abs(qty)
                });

            });

        });

        this.renderPortfolioSummary(totalValue, totalPnl);

    }

    renderPortfolioSummary(totalValue, totalPnl) {

        const table = document.getElementById("portfolioTable");

        if (!table || !table.parentElement) return;

        let summary = document.getElementById("portfolioSummary");

        if (!summary) {

            summary = document.createElement("div");
            summary.id = "portfolioSummary";
            summary.className = "portfolio-summary";

            table.parentElement.insertBefore(summary, table);

        }

        const color = totalPnl >= 0 ? "#00ff99" : "#ff4d4d";

        summary.innerHTML = `
            <span>Total Value: <strong>$${totalValue.toFixed(2)}</strong></span>
            <span style="color:${color}">Total P/L: <strong>${totalPnl >= 0 ? "+" : ""}$${totalPnl.toFixed(2)}</strong></span>
        `;

    }

    /* ======================================================
       RISK
    ====================================================== */

    renderRisk() {

        if (!this.el.riskMetrics) return;

        const orders = (typeof getFilledOrders === "function" ? getFilledOrders() : []);

        if (!orders.length) {
            this.el.riskMetrics.innerHTML = `<div class="riskEmpty">No positions to assess.</div>`;
            return;
        }

        const positions = {};

        orders.forEach(order => {

            if (!positions[order.symbol]) {
                positions[order.symbol] = { qty: 0, cost: 0 };
            }

            const pos = positions[order.symbol];
            const sign = order.side === "BUY" ? 1 : -1;

            pos.qty += sign * order.quantity;
            pos.cost += sign * order.quantity * (order.limitPrice || this.lastPrices[order.symbol] || 0);

        });

        let totalValue = 0;
        let totalCost = 0;
        let count = 0;

        Object.entries(positions).forEach(([symbol, pos]) => {

            if (pos.qty === 0) return;

            const price = this.lastPrices[symbol] ?? (typeof getAsset === "function" ? getAsset(symbol)?.price : 0) ?? 0;

            totalValue += pos.qty * price;
            totalCost += pos.cost;
            count++;

        });

        const pnl = totalValue - totalCost;
        const pnlPct = totalCost !== 0 ? (pnl / Math.abs(totalCost)) * 100 : 0;

        const concentration = count > 0 ? (100 / count).toFixed(1) : 0;

        this.el.riskMetrics.innerHTML = `
            <div class="riskRow"><span>Portfolio Value</span><span>$${totalValue.toFixed(2)}</span></div>
            <div class="riskRow"><span>Unrealized P/L</span><span style="color:${pnl >= 0 ? '#00ff99' : '#ff4d4d'}">${pnl >= 0 ? '+' : ''}$${pnl.toFixed(2)} (${pnlPct.toFixed(2)}%)</span></div>
            <div class="riskRow"><span>Positions</span><span>${count}</span></div>
            <div class="riskRow"><span>Avg. Concentration</span><span>${concentration}%</span></div>
        `;

    }

    /* ======================================================
    ATR METHODS
    ====================================================== */
    calculateATR(symbol, period = 14) {

    const candles = this.candleBuckets[symbol] || [];

    if (candles.length < 2) return null;

    const recent = candles.slice(-period);

    const trueRanges = [];

    for (let i = 1; i < recent.length; i++) {

        const curr = recent[i];
        const prev = recent[i - 1];

        const tr = Math.max(
            curr.high - curr.low,
            Math.abs(curr.high - prev.close),
            Math.abs(curr.low - prev.close)
        );

        trueRanges.push(tr);

    }

    if (!trueRanges.length) return null;

    return trueRanges.reduce((a, b) => a + b, 0) / trueRanges.length;

}

    /* ======================================================
       ALERTS
    ====================================================== */

    pushAlert(alert) {

        if (!this.el.alertsPanel) return;

        const item = document.createElement("div");
        item.className = `alert-card ${alert.severity || "info"}`;

        item.innerHTML = `
            <div class="alert-title">${alert.title}</div>
            <div class="alert-message">${alert.message}</div>
            <div class="alert-footer">${new Date().toLocaleTimeString()}</div>
        `;

        this.el.alertsPanel.prepend(item);

        while (this.el.alertsPanel.children.length > 50) {
            this.el.alertsPanel.removeChild(this.el.alertsPanel.lastChild);
        }

    }

    /* ======================================================
       AI COPILOT
    ====================================================== */

    aiSay(text) {

        if (!this.el.aiPanel) return;

        if (!this.aiFeed) {

            this.el.aiPanel.innerHTML = "";

            const header = document.createElement("div");
            header.className = "copilot-header";
            header.textContent = "AI COPILOT";

            this.aiFeed = document.createElement("div");
            this.aiFeed.className = "copilot-feed";

            this.el.aiPanel.appendChild(header);
            this.el.aiPanel.appendChild(this.aiFeed);

        }

        const line = document.createElement("div");
        line.className = "copilot-message";
        line.textContent = `[${new Date().toLocaleTimeString()}] ${text}`;

        this.aiFeed.appendChild(line);
        this.aiFeed.scrollTop = this.aiFeed.scrollHeight;

    }

    /* ======================================================
       CHART (canvas-based, no external library)
    ====================================================== */

    initChart() {

        const container = document.getElementById("chartContainer");

        if (!container) {
            console.warn("chartContainer not found.");
            return;
        }

        container.innerHTML = "";

        const header = document.createElement("div");
        header.className = "chart-header";

        this.chartTitleEl = document.createElement("span");
        this.chartTitleEl.className = "chart-title";
        this.chartTitleEl.textContent = this.activeSymbol;

        this.chartPriceEl = document.createElement("span");
        this.chartPriceEl.className = "chart-price";

        header.appendChild(this.chartTitleEl);
        header.appendChild(this.chartPriceEl);

        this.chartCanvas = document.createElement("canvas");
        this.chartCanvas.className = "chart-canvas";
        this.chartCanvas.height = 260;

        container.appendChild(header);
        container.appendChild(this.chartCanvas);

        const resize = () => {
            this.chartCanvas.width = this.chartCanvas.clientWidth;
            this.drawChart(this.activeSymbol);
        };

        window.addEventListener("resize", resize);

        requestAnimationFrame(resize);

    }

    recordCandle(symbol, price) {

        if (!this.candleBuckets[symbol]) {
            this.candleBuckets[symbol] = [];
        }

        const bucketSize = 3000;
        const now = Date.now();
        const bucketTime = Math.floor(now / bucketSize) * bucketSize;

        const candles = this.candleBuckets[symbol];
        const last = candles[candles.length - 1];

        if (last && last.time === bucketTime) {

            last.high = Math.max(last.high, price);
            last.low = Math.min(last.low, price);
            last.close = price;

        }
        else {

            candles.push({
                time: bucketTime,
                open: price,
                high: price,
                low: price,
                close: price
            });

            if (candles.length > 100) candles.shift();

        }

    }

    renderQuoteStats(symbol) {

        let panel = document.getElementById("quoteStats");

        const chartContainer = document.getElementById("chartContainer");

        if (!panel && chartContainer) {

            panel = document.createElement("div");
            panel.id = "quoteStats";
            panel.className = "quote-stats";

            const header = chartContainer.querySelector(".chart-header");

            if (header) {
                header.insertAdjacentElement("afterend", panel);
            } else {
                chartContainer.appendChild(panel);
            }

        }

        if (!panel) return;

        const stats = this.sessionStats[symbol];
        const spread = this.getSpread(symbol);
        const price = this.lastPrices[symbol];

        if (!stats || price == null) {
            panel.innerHTML = `<span class="qs-empty">Waiting for data...</span>`;
            return;
        }

        const dayChange = price - stats.open;
        const dayChangePct = (dayChange / stats.open) * 100;
        const color = dayChange >= 0 ? "#00ff99" : "#ff4d4d";

        panel.innerHTML = `
            <span>O <strong>$${stats.open.toFixed(2)}</strong></span>
            <span>H <strong>$${stats.high.toFixed(2)}</strong></span>
            <span>L <strong>$${stats.low.toFixed(2)}</strong></span>
            <span>Vol <strong>${stats.volume.toLocaleString()}</strong></span>
            <span style="color:${color}">Chg <strong>${dayChange >= 0 ? "+" : ""}${dayChange.toFixed(2)} (${dayChangePct.toFixed(2)}%)</strong></span>
            ${spread ? `<span>Bid <strong>$${spread.bid.toFixed(2)}</strong></span>
            <span>Ask <strong>$${spread.ask.toFixed(2)}</strong></span>` : ""}
        `;

    }

    drawChart(symbol) {

        if (!this.chartCanvas) return;

        const ctx = this.chartCanvas.getContext("2d");
        const w = this.chartCanvas.width || this.chartCanvas.clientWidth;
        const h = this.chartCanvas.height;

        ctx.clearRect(0, 0, w, h);

        const candles = this.candleBuckets[symbol] || [];

        if (candles.length < 2) {
            ctx.fillStyle = "#555";
            ctx.font = "12px monospace";
            ctx.fillText("Waiting for ticks...", 12, h / 2);
            return;
        }

        const highs = candles.map(c => c.high);
        const lows = candles.map(c => c.low);
        const min = Math.min(...lows);
        const max = Math.max(...highs);
        const range = (max - min) || 1;

        const padding = 10;
        const usableH = h - padding * 2;
        const candleWidth = Math.max(2, (w - padding * 2) / candles.length - 2);
        const stepX = (w - padding * 2) / candles.length;

        const y = price => padding + usableH - ((price - min) / range) * usableH;

        candles.forEach((candle, i) => {

            const x = padding + i * stepX + stepX / 2;
            const up = candle.close >= candle.open;

            ctx.strokeStyle = up ? "#00ff99" : "#ff4d4d";
            ctx.fillStyle = up ? "#00ff99" : "#ff4d4d";

            ctx.beginPath();
            ctx.moveTo(x, y(candle.high));
            ctx.lineTo(x, y(candle.low));
            ctx.stroke();

            const bodyTop = y(Math.max(candle.open, candle.close));
            const bodyBottom = y(Math.min(candle.open, candle.close));
            const bodyHeight = Math.max(1, bodyBottom - bodyTop);

            ctx.fillRect(x - candleWidth / 2, bodyTop, candleWidth, bodyHeight);

        });

        ctx.fillStyle = "#777";
        ctx.font = "10px monospace";
        ctx.fillText(max.toFixed(2), w - 50, padding + 8);
        ctx.fillText(min.toFixed(2), w - 50, h - padding);

    }

    /* ======================================================
       COMMAND INPUTS
    ====================================================== */

    wireCommandInputs() {

        const attach = inputId => {

            const input = document.getElementById(inputId);

            if (!input) {
                console.warn(inputId + " not found.");
                return;
            }

            input.addEventListener("keydown", event => {

                if (event.key !== "Enter") return;

                event.preventDefault();

                const value = input.value.trim();
                input.value = "";

                this.runCommand(value);

            });

        };

        attach("commandInput");
        attach("consoleInput");

    }

    runCommand(raw) {

        if (!raw) return;

        const command = raw.toUpperCase();

        this.aiSay("> " + raw);

        if (command === "HELP") {
            this.aiSay("Commands: AAPL/MSFT/NVDA/... , PORT, RISK, NEWS, ALERTS, BUY <SYM> <QTY>, SELL <SYM> <QTY>");
            return;
        }

        if (command === "RESET") {
        this.aiSay("Resetting session...");
        setTimeout(() => this.resetSession(), 500);
        return;
        }

        if (command === "PORT") {
            this.flashPanel("portfolioTable");
            return;
        }

        if (command === "RISK") {
            this.flashPanel("riskMetrics");
            return;
        }

        if (command === "NEWS") {
            this.flashPanel("newsFeed");
            return;
        }

        if (command === "ALERTS") {
            this.flashPanel("alertsPanel");
            return;
        }
        const planMatch = raw.match(/^PLAN\s+([A-Za-z]+)$/i);

if (planMatch) {

    const symbol = planMatch[1].toUpperCase();

    const plan = window.app.buildTradePlan ? window.app.buildTradePlan(symbol) : null;

    if (!plan) {
        this.aiSay(`No data available to build a plan for ${symbol}.`);
        return;
    }

    if (plan.error) {
        this.aiSay(plan.error);
        return;
    }

    this.aiSay(
        `Trade plan ${symbol} (long): entry $${plan.entry.toFixed(2)}, stop $${plan.stop.toFixed(2)}, target $${plan.target.toFixed(2)}, size ${plan.quantity} shares (risking $${plan.riskAmount.toFixed(2)}).`
    );

    return;

}

        const buySell = raw.match(/^(BUY|SELL)\s+([A-Za-z]+)\s+(\d+)$/i);

        if (buySell) {

            const [, side, symbol, qty] = buySell;

            if (typeof placeOrder === "function") {

                const order = placeOrder({
                    symbol: symbol.toUpperCase(),
                    side: side.toUpperCase(),
                    type: "MARKET",
                    quantity: parseInt(qty, 10)
                });

                if (!order) {
                    this.aiSay(`Order rejected: unknown symbol ${symbol.toUpperCase()}.`);
                }

            }

            return;

        }

        if (typeof getAsset === "function" && getAsset(command)) {

            this.selectSymbol(command);
            if (command === "HELP") {
             this.aiSay("Commands: AAPL/MSFT/NVDA/... , PORT, RISK, NEWS, ALERTS, BUY <SYM> <QTY>, SELL <SYM> <QTY>, PLAN <SYM>, RESET");
            return;
             }
            this.aiSay(`${command} price: $${getAsset(command).price.toFixed(2)}`);
            return;

        }

        this.aiSay(`Unknown command: ${raw}`);

    }

    flashPanel(elementId) {

        const el = document.getElementById(elementId);

        if (!el) return;

        el.scrollIntoView({ behavior: "smooth", block: "center" });

        const widget = el.closest(".terminalWidget") || el;

        widget.classList.add("panel-flash");

        setTimeout(() => widget.classList.remove("panel-flash"), 700);

    }

}

window.LiveDashboard = LiveDashboard;