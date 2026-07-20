/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Portfolio Volatility Engine
========================================================== */

"use strict";

const VolatilityEngine = {

    tradingDays: 252

};

/* ==========================================
   GET PRICE HISTORY FOR A SYMBOL
   Pulls accumulated ticks from the live
   candleStore and adapts them to the
   {close} shape this module expects.
========================================== */

function getHistory(symbol) {

    const store =
        window.app?.candleStore ??
        (typeof candleStore !== "undefined" ? candleStore : null);

    if (!store || typeof store.getAll !== "function") {
        return [];
    }

    const all = store.getAll();

    if (!Array.isArray(all)) return [];

    return all

        .filter(tick => tick && tick.symbol === symbol)

        .map(tick => ({

            close: tick.close ?? tick.price,

            timestamp: tick.timestamp

        }))

        .filter(tick => typeof tick.close === "number" && !isNaN(tick.close));

}

/* ==========================================
   CALCULATE DAILY RETURNS
========================================== */

function calculateReturns(symbol) {

    const history = getHistory(symbol);

    if (!history || history.length < 2) return [];

    const returns = [];

    for (let i = 1; i < history.length; i++) {

        const previous = history[i - 1].close;
        const current = history[i].close;

        if (!previous || previous <= 0) continue;

        returns.push((current - previous) / previous);

    }

    return returns;

}

/* ==========================================
   STANDARD DEVIATION
========================================== */

function standardDeviation(values) {

    if (!values || values.length === 0) return 0;

    const mean =
        values.reduce((a, b) => a + b, 0) / values.length;

    const variance =
        values.reduce((sum, value) => {

            return sum + Math.pow(value - mean, 2);

        }, 0) / values.length;

    return Math.sqrt(variance);

}

/* ==========================================
   ANNUALIZED VOLATILITY
========================================== */

function calculateVolatility(symbol = null) {

    if (symbol) {

        const returns = calculateReturns(symbol);

        if (!returns.length) return 0;

        return (
            standardDeviation(returns) *
            Math.sqrt(VolatilityEngine.tradingDays)
        );

    }

    const positions =
        typeof getPositions === "function" ? getPositions() : [];

    if (!positions || positions.length === 0) return 0;

    if (typeof calculatePortfolioWeights !== "function") {
        return 0;
    }

    let weightedVolatility = 0;

    const weights = calculatePortfolioWeights();

    if (!Array.isArray(weights)) return 0;

    weights.forEach(weight => {

        const volatility = calculateVolatility(weight.symbol);

        weightedVolatility +=
            (weight.weight / 100) *
            volatility;

    });

    return weightedVolatility;

}

/* ==========================================
   EXPORT
========================================== */

window.getHistory = getHistory;

window.calculateReturns = calculateReturns;

window.standardDeviation = standardDeviation;

window.calculateVolatility = calculateVolatility;