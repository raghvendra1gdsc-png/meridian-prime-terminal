/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Institutional Risk Engine
   ----------------------------------------------------------
   Central coordinator for all quantitative risk analytics.
========================================================== */

"use strict";

/* ==========================================
   RISK ENGINE
========================================== */

const RiskEngine = {

    metrics: {},

    initialized: false,

    lastCalculation: null

};

/* ==========================================
   INITIALIZE
========================================== */

function initializeRiskEngine() {

    if (RiskEngine.initialized) return;

    RiskEngine.initialized = true;

    console.log("Risk Engine Initialized");

}

/* ==========================================
   CALCULATE ALL RISK METRICS
========================================== */

function calculateRisk(portfolio) {

    portfolio = portfolio ||
        (typeof portfolioSummary === "function" ? portfolioSummary() : {});

    const metrics = {

        timestamp: Date.now(),

        portfolioValue: portfolio.totalValue,

        invested: portfolio.invested,

        cash: portfolio.cash,

        unrealizedPnL: portfolio.unrealizedPnL,

        diversification: portfolio.diversification,

        volatility:
            typeof calculateVolatility === "function"
                ? calculateVolatility()
                : null,

        sharpe:
            typeof calculateSharpeRatio === "function"
                ? calculateSharpeRatio()
                : null,

        sortino:
            typeof calculateSortinoRatio === "function"
                ? calculateSortinoRatio()
                : null,

        beta:
            typeof calculateBeta === "function"
                ? calculateBeta()
                : null,

        alpha:
            typeof calculateAlpha === "function"
                ? calculateAlpha()
                : null,

        maxDrawdown:
            typeof calculateMaxDrawdown === "function"
                ? calculateMaxDrawdown()
                : null,

        valueAtRisk:
            typeof calculateVaR === "function"
                ? calculateVaR()
                : null,

        conditionalVaR:
            typeof calculateCVaR === "function"
                ? calculateCVaR()
                : null

    };

    RiskEngine.metrics = metrics;

    RiskEngine.lastCalculation = Date.now();

    if (typeof publishEvent === "function") {

        publishEvent("risk:update", metrics);

    }

    return metrics;

}
function safeCalc(fn) {

    if (typeof fn !== "function") return null;

    try {
        return fn();
    }
    catch (error) {
        console.warn("[RiskEngine] metric calculation failed:", fn.name || "anonymous", error);
        return null;
    }

}

function calculateRisk(portfolio) {

    portfolio = portfolio ||
        (typeof portfolioSummary === "function" ? portfolioSummary() : {});

    const metrics = {

        timestamp: Date.now(),

        portfolioValue: portfolio.totalValue,
        invested: portfolio.invested,
        cash: portfolio.cash,
        unrealizedPnL: portfolio.unrealizedPnL,
        diversification: portfolio.diversification,

        volatility: safeCalc(calculateVolatility),
        sharpe: safeCalc(calculateSharpeRatio),
        sortino: safeCalc(calculateSortinoRatio),
        beta: safeCalc(calculateBeta),
        alpha: safeCalc(calculateAlpha),
        maxDrawdown: safeCalc(calculateMaxDrawdown),
        valueAtRisk: safeCalc(calculateVaR),
        conditionalVaR: safeCalc(calculateCVaR)

    };

    RiskEngine.metrics = metrics;
    RiskEngine.lastCalculation = Date.now();

    if (typeof publishEvent === "function") {
        publishEvent("risk:update", metrics);
    }

    return metrics;

}
/* ==========================================
   GET LAST RESULT
========================================== */

function getRiskMetrics() {

    return RiskEngine.metrics;

}

/* ==========================================
   RECALCULATE WHEN PORTFOLIO CHANGES
   (kept as a fallback in case something
   outside app.js's pipeline needs it)
========================================== */

if (typeof window !== "undefined") {

    window.addEventListener("DOMContentLoaded", () => {

        if (window.eventBus && typeof window.eventBus.on === "function") {

            window.eventBus.on("portfolio:updated", portfolio => {

                calculateRisk(portfolio);

            });

        }

    });

}

/* ==========================================
   BRIDGE FOR app.js
   app.js calls riskEngine.calculate(portfolio)
========================================== */

RiskEngine.calculate = calculateRisk;

/* ==========================================
   EXPORTS
========================================== */

window.RiskEngine = RiskEngine;

window.initializeRiskEngine = initializeRiskEngine;

window.calculateRisk = calculateRisk;

window.getRiskMetrics = getRiskMetrics;