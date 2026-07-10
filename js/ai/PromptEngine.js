/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Prompt Engine
   Turns structured data from advisor modules into
   human-readable, consistently formatted responses.
========================================================== */

"use strict";

class PromptEngine {

    constructor(options = {}) {

        this.tone = options.tone || "institutional";

        this.maxBullets = options.maxBullets || 6;

    }

    /* ==========================================
       HELPERS
    ========================================== */

    formatPercent(value, decimals = 2) {

        if (value === null || value === undefined || isNaN(value)) {

            return "n/a";

        }

        return (value >= 0 ? "+" : "") + value.toFixed(decimals) + "%";

    }

    formatNumber(value, decimals = 2) {

        if (value === null || value === undefined || isNaN(value)) {

            return "n/a";

        }

        return Number(value).toFixed(decimals);

    }

    bulletList(items) {

        return items

            .slice(0, this.maxBullets)

            .map(item => `• ${item}`)

            .join("\n");

    }

    heading(text) {

        return `\n${text.toUpperCase()}\n${"-".repeat(text.length)}`;

    }

    /* ==========================================
       MARKET SUMMARY REPORT
    ========================================== */

    buildMarketSummary(data) {

        const lines = [];

        lines.push(this.heading(`${data.symbol} Market Summary`));

        lines.push(

            `Trend: ${data.trend} | Change: ${this.formatPercent(data.changePercent)}`

        );

        lines.push(

            `Volatility: ${data.volatility} | Volume: ${data.volumeTrend}`

        );

        if (data.notes && data.notes.length) {

            lines.push(this.bulletList(data.notes));

        }

        return lines.join("\n");

    }

    /* ==========================================
       RISK EXPLANATION REPORT
    ========================================== */

    buildRiskReport(data) {

        const lines = [];

        lines.push(this.heading(`${data.symbol || "Portfolio"} Risk Profile`));

        lines.push(

            `VaR (95%): ${this.formatPercent(data.var95)}  |  CVaR (95%): ${this.formatPercent(data.cvar95)}`

        );

        lines.push(

            `Max Drawdown: ${this.formatPercent(data.maxDrawdown)}  |  Beta: ${this.formatNumber(data.beta)}  |  Sharpe: ${this.formatNumber(data.sharpe)}`

        );

        lines.push(`Risk Rating: ${data.riskRating}`);

        if (data.commentary) {

            lines.push(`\n${data.commentary}`);

        }

        return lines.join("\n");

    }

    /* ==========================================
       PORTFOLIO ADVICE REPORT
    ========================================== */

    buildPortfolioReport(data) {

        const lines = [];

        lines.push(this.heading("Portfolio Review"));

        lines.push(

            `Diversification Score: ${this.formatNumber(data.diversificationScore)} / 100`

        );

        lines.push(

            `Expected Return: ${this.formatPercent(data.expectedReturn)}  |  Volatility: ${this.formatPercent(data.volatility)}`

        );

        if (data.overweight && data.overweight.length) {

            lines.push(

                `\nOverweight positions:\n` +

                this.bulletList(

                    data.overweight.map(

                        p => `${p.symbol} at ${this.formatPercent(p.weight)} of portfolio`

                    )

                )

            );

        }

        if (data.recommendations && data.recommendations.length) {

            lines.push(

                `\nRecommendations:\n` + this.bulletList(data.recommendations)

            );

        }

        return lines.join("\n");

    }

    /* ==========================================
       TRADE PLAN REPORT
    ========================================== */

    buildTradePlan(data) {

        const lines = [];

        lines.push(this.heading(`${data.symbol} Trade Plan`));

        lines.push(`Suggested Quantity: ${data.quantity} shares`);

        lines.push(

            `Entry: $${this.formatNumber(data.entry)}  |  Stop: $${this.formatNumber(data.stop)}  |  Target: $${this.formatNumber(data.target)}`

        );

        lines.push(

            `Risk per Trade: ${this.formatPercent(data.riskPercent)}  |  Reward/Risk: ${this.formatNumber(data.rewardRiskRatio)}`

        );

        return lines.join("\n");

    }

    /* ==========================================
       SIGNAL EXPLANATION
    ========================================== */

    buildSignalExplanation(data) {

        const lines = [];

        lines.push(this.heading(`${data.symbol} Signal: ${data.signal}`));

        lines.push(data.summary);

        if (data.reasons && data.reasons.length) {

            lines.push(this.bulletList(data.reasons));

        }

        return lines.join("\n");

    }

    /* ==========================================
       NEWS DIGEST
    ========================================== */

    buildNewsDigest(data) {

        const lines = [];

        lines.push(this.heading(`${data.symbol} News Digest`));

        lines.push(

            `Overall Sentiment: ${data.sentimentLabel} (${this.formatNumber(data.sentimentScore)})`

        );

        if (data.headlines && data.headlines.length) {

            lines.push(

                this.bulletList(

                    data.headlines.map(

                        h => `[${h.sentiment}] ${h.title}`

                    )

                )

            );

        }

        return lines.join("\n");

    }

    /* ==========================================
       STRATEGY REPORT
    ========================================== */

    buildStrategyReport(data) {

        const lines = [];

        lines.push(this.heading(data.name || "Generated Strategy"));

        lines.push(`Entry Rule: ${data.entryRule}`);

        lines.push(`Exit Rule: ${data.exitRule}`);

        if (data.indicators && data.indicators.length) {

            lines.push(`Indicators Used: ${data.indicators.join(", ")}`);
        }

        if (data.notes) {

            lines.push(`\n${data.notes}`);

        }

        return lines.join("\n");

    }

    /* ==========================================
       GENERIC / FALLBACK
    ========================================== */

    buildGenericMessage(text) {

        return text;

    }

    buildHelpMessage(commands) {

        const lines = [this.heading("Available Commands")];

        lines.push(this.bulletList(commands));

        return lines.join("\n");

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.PromptEngine = PromptEngine;