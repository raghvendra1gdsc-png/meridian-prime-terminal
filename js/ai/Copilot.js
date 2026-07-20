

"use strict";

class Copilot {

    constructor(options = {}) {

        this.eventBus = options.eventBus || null;

        this.ai = options.ai || null;

        this.container =
            options.container ||
            document.getElementById("aiPanel");

        this.lastMarket = null;
        this.lastPortfolio = null;
        this.lastRisk = null;

        this.messages = [];

        if (this.container) {
            this.mount();
        }

        this.registerEvents();

    }

    /* ======================================================
       MOUNT
    ====================================================== */

    mount() {

        this.container.innerHTML = "";

        this.header = document.createElement("div");
        this.header.className = "copilot-header";
        this.header.textContent = "AI COPILOT";

        this.feed = document.createElement("div");
        this.feed.className = "copilot-feed";

        this.container.appendChild(this.header);
        this.container.appendChild(this.feed);

        this.say("Copilot online. Watching market, portfolio, and risk feeds.");

    }

    /* ======================================================
       EVENTS
    ====================================================== */

    registerEvents() {

        if (!this.eventBus || !this.eventBus.on) return;

        this.eventBus.on("market:update", data => {
            this.lastMarket = data;
        });

        this.eventBus.on("portfolio:updated", portfolio => {

            this.lastPortfolio = portfolio;

            this.say(this.summarizePortfolio(portfolio));

        });

        this.eventBus.on("risk:updated", risk => {

            this.lastRisk = risk;

            this.say(this.summarizeRisk(risk));

        });

        this.eventBus.on("strategy:signals", signals => {

            const list = Array.isArray(signals) ? signals : [signals];

            if (!list.length || !list[0]) return;

            this.say(`Signal detected: ${list.length} strategy signal(s) fired.`);

        });

        this.eventBus.on("order:filled", order => {

            this.say(
                `Order filled: ${order.side} ${order.quantity} ${order.symbol} @ ${order.filledPrice ?? order.limitPrice ?? "market"}.`
            );

        });

    }

    /* ======================================================
       SUMMARIES
    ====================================================== */

    summarizePortfolio(portfolio) {

        if (!portfolio) return "Portfolio update received.";

        const value =
            portfolio.totalValue ??
            portfolio.value ??
            null;

        const pnl =
            portfolio.unrealizedPnL ??
            portfolio.pnl ??
            null;

        let text = "Portfolio updated.";

        if (value !== null) {
            text += ` Value: $${Number(value).toLocaleString()}.`;
        }

        if (pnl !== null) {
            const sign = pnl >= 0 ? "+" : "";
            text += ` Unrealized P/L: ${sign}${Number(pnl).toFixed(2)}.`;
        }

        return text;

    }

    summarizeRisk(risk) {

        if (!risk) return "Risk metrics updated.";

        const parts = [];

        if (risk.volatility != null) parts.push(`Vol ${(risk.volatility * 100).toFixed(2)}%`);
        if (risk.sharpe != null) parts.push(`Sharpe ${risk.sharpe.toFixed(2)}`);
        if (risk.valueAtRisk != null) parts.push(`VaR ${risk.valueAtRisk}`);
        if (risk.maxDrawdown != null) parts.push(`MaxDD ${(risk.maxDrawdown * 100).toFixed(2)}%`);

        return parts.length
            ? `Risk snapshot — ${parts.join(", ")}.`
            : "Risk metrics updated.";

    }

    /* ======================================================
       MESSAGE FEED
    ====================================================== */

    say(text) {

        const entry = {
            text,
            timestamp: Date.now()
        };

        this.messages.push(entry);

        if (!this.feed) return;

        const line = document.createElement("div");
        line.className = "copilot-message";

        const time = document.createElement("span");
        time.className = "copilot-time";
        time.textContent = new Date(entry.timestamp).toLocaleTimeString();

        const body = document.createElement("span");
        body.className = "copilot-text";
        body.textContent = " " + text;

        line.appendChild(time);
        line.appendChild(body);

        this.feed.appendChild(line);

        this.feed.scrollTop = this.feed.scrollHeight;

    }

    /* ======================================================
       ASK (manual query support)
    ====================================================== */

    ask(prompt) {

        this.say(`> ${prompt}`);

        if (this.ai && typeof this.ai.ask === "function") {

            const response = this.ai.ask(prompt, {
                market: this.lastMarket,
                portfolio: this.lastPortfolio,
                risk: this.lastRisk
            });

            this.say(response);

            return response;

        }

        this.say("AI engine unavailable.");

        return null;

    }

}

window.Copilot = Copilot;