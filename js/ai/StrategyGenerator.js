/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Strategy Generator
   Suggests or builds simple rule-based trading strategies
   from a set of available indicators and a risk profile.
========================================================== */

"use strict";

class StrategyGenerator {

    constructor(options = {}) {

        this.templates = options.templates || this.buildTemplates();

    }

    /* ==========================================
       STRATEGY TEMPLATES
    ========================================== */

    buildTemplates() {

        return [

            {

                name: "RSI Mean Reversion",

                requires: ["RSI"],

                entryRule: "Buy when RSI < 30 (oversold)",

                exitRule: "Sell when RSI > 60 or after 10 bars",

                profile: "range-bound / low trend strength"

            },

            {

                name: "MACD Momentum Crossover",

                requires: ["MACD"],

                entryRule: "Buy when MACD line crosses above signal line",

                exitRule: "Sell when MACD line crosses below signal line",

                profile: "trending"

            },

            {

                name: "Moving Average Trend Following",

                requires: ["SMA"],

                entryRule: "Buy when 50-day SMA crosses above 200-day SMA",

                exitRule: "Sell when 50-day SMA crosses below 200-day SMA",

                profile: "trending / longer holding period"

            },

            {

                name: "Bollinger Band Breakout",

                requires: ["BOLLINGER"],

                entryRule: "Buy on close above upper band with volume confirmation",

                exitRule: "Sell on close back below the middle band",

                profile: "breakout / volatility expansion"

            },

            {

                name: "ATR Volatility Breakout",

                requires: ["ATR"],

                entryRule: "Buy when price closes more than 1.5x ATR above prior close",

                exitRule: "Trailing stop of 2x ATR",

                profile: "volatile / momentum"

            }

        ];

    }

    /* ==========================================
       GENERATE STRATEGY FROM AVAILABLE INDICATORS
       available: array of indicator names, e.g. ["RSI","MACD"]
    ========================================== */

    generate(symbol, available = [], riskTolerance = "moderate") {

        const upperAvailable = available.map(a => a.toUpperCase());

        const candidates = this.templates.filter(template =>

            template.requires.every(req =>
                upperAvailable.includes(req)
            )

        );

        if (!candidates.length) {

            return {

                symbol,

                name: "No Matching Strategy",

                entryRule: "n/a",

                exitRule: "n/a",

                indicators: available,

                notes:
                    "No available indicators matched a known strategy template. " +
                    "Add RSI, MACD, SMA, Bollinger Bands, or ATR to unlock suggestions."

            };

        }

        const chosen = this.rankByRiskFit(candidates, riskTolerance)[0];

        return {

            symbol,

            name: `${chosen.name} — ${symbol}`,

            entryRule: chosen.entryRule,

            exitRule: chosen.exitRule,

            indicators: chosen.requires,

            notes:
                `Selected for a ${riskTolerance} risk tolerance. Profile: ${chosen.profile}.`

        };

    }

    /* ==========================================
       RANK CANDIDATES BY RISK FIT
    ========================================== */

    rankByRiskFit(candidates, riskTolerance) {

        const riskOrder = {

            conservative: ["RSI Mean Reversion", "Moving Average Trend Following"],

            moderate: ["MACD Momentum Crossover", "Moving Average Trend Following"],

            aggressive: ["ATR Volatility Breakout", "Bollinger Band Breakout"]

        };

        const preferred = riskOrder[riskTolerance] || [];

        return [...candidates].sort((a, b) => {

            const aIndex = preferred.indexOf(a.name);

            const bIndex = preferred.indexOf(b.name);

            const aScore = aIndex === -1 ? 99 : aIndex;

            const bScore = bIndex === -1 ? 99 : bIndex;

            return aScore - bScore;

        });

    }

    /* ==========================================
       LIST ALL AVAILABLE TEMPLATES
    ========================================== */

    listTemplates() {

        return this.templates.map(t => ({

            name: t.name,

            requires: t.requires,

            profile: t.profile

        }));

    }

    /* ==========================================
       ADD CUSTOM TEMPLATE
    ========================================== */

    addTemplate(template) {

        if (!template || !template.name) return;

        this.templates.push(template);

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.StrategyGenerator = StrategyGenerator;