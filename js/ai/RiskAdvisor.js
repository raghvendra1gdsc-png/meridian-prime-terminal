/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Risk Advisor
   Computes and explains VaR, CVaR, drawdown, beta, Sharpe,
   and overall risk exposure.
========================================================== */

"use strict";

class RiskAdvisor {

    constructor(options = {}) {

        this.riskFreeRate = options.riskFreeRate || 0.04;

        this.confidenceLevel = options.confidenceLevel || 0.95;

    }

    /* ==========================================
       MAIN ANALYSIS
       returns: array of daily returns (decimal, e.g. 0.012)
       benchmarkReturns: matching array for beta calc
    ========================================== */

    analyze(symbol, returns = [], benchmarkReturns = []) {

        if (!returns || returns.length < 2) {

            return {

                symbol,

                var95: 0,

                cvar95: 0,

                maxDrawdown: 0,

                beta: null,

                sharpe: null,

                riskRating: "insufficient data",

                commentary: "Not enough return history to assess risk."

            };

        }

        const var95 = this.valueAtRisk(returns, this.confidenceLevel);

        const cvar95 = this.conditionalVaR(returns, this.confidenceLevel);

        const maxDrawdown = this.maxDrawdownFromReturns(returns);

        const beta =
            benchmarkReturns.length === returns.length
                ? this.calculateBeta(returns, benchmarkReturns)
                : null;

        const sharpe = this.calculateSharpe(returns);

        const riskRating =
            this.rateRisk(var95, maxDrawdown, sharpe);

        const commentary =
            this.buildCommentary(symbol, var95, cvar95, maxDrawdown, beta, sharpe);

        return {

            symbol,

            var95: var95 * 100,

            cvar95: cvar95 * 100,

            maxDrawdown: maxDrawdown * 100,

            beta,

            sharpe,

            riskRating,

            commentary

        };

    }

    /* ==========================================
       VALUE AT RISK (historical method)
       Returns a positive percentage representing
       the loss threshold at the given confidence level.
    ========================================== */

    valueAtRisk(returns, confidence) {

        const sorted = [...returns].sort((a, b) => a - b);

        const index = Math.floor((1 - confidence) * sorted.length);

        const worst = sorted[Math.max(0, index)];

        return Math.abs(Math.min(0, worst));

    }

    /* ==========================================
       CONDITIONAL VaR (expected shortfall)
       Average loss in the tail beyond VaR.
    ========================================== */

    conditionalVaR(returns, confidence) {

        const sorted = [...returns].sort((a, b) => a - b);

        const cutoff = Math.max(1, Math.floor((1 - confidence) * sorted.length));

        const tail = sorted.slice(0, cutoff);

        if (!tail.length) return 0;

        const avg =
            tail.reduce((sum, r) => sum + r, 0) / tail.length;

        return Math.abs(Math.min(0, avg));

    }

    /* ==========================================
       MAX DRAWDOWN
       Computed from a synthetic equity curve built
       from the return series.
    ========================================== */

    maxDrawdownFromReturns(returns) {

        let equity = 1;

        let peak = 1;

        let maxDrawdown = 0;

        returns.forEach(r => {

            equity *= (1 + r);

            peak = Math.max(peak, equity);

            const drawdown = (peak - equity) / peak;

            maxDrawdown = Math.max(maxDrawdown, drawdown);

        });

        return maxDrawdown;

    }

    /* ==========================================
       BETA vs BENCHMARK
    ========================================== */

    calculateBeta(returns, benchmarkReturns) {

        const meanA =
            returns.reduce((sum, r) => sum + r, 0) / returns.length;

        const meanB =
            benchmarkReturns.reduce((sum, r) => sum + r, 0) / benchmarkReturns.length;

        let covariance = 0;

        let benchmarkVariance = 0;

        for (let i = 0; i < returns.length; i++) {

            covariance += (returns[i] - meanA) * (benchmarkReturns[i] - meanB);

            benchmarkVariance += Math.pow(benchmarkReturns[i] - meanB, 2);

        }

        if (benchmarkVariance === 0) return null;

        return covariance / benchmarkVariance;

    }

    /* ==========================================
       SHARPE RATIO (annualized)
    ========================================== */

    calculateSharpe(returns) {

        const mean =
            returns.reduce((sum, r) => sum + r, 0) / returns.length;

        const variance =
            returns.reduce((sum, r) => sum + Math.pow(r - mean, 2), 0) /
            returns.length;

        const stdDev = Math.sqrt(variance);

        if (stdDev === 0) return null;

        const annualizedReturn = mean * 252;

        const annualizedStdDev = stdDev * Math.sqrt(252);

        return (annualizedReturn - this.riskFreeRate) / annualizedStdDev;

    }

    /* ==========================================
       RISK RATING
    ========================================== */

    rateRisk(var95, maxDrawdown, sharpe) {

        let score = 0;

        if (var95 > 0.04) score += 2;

        else if (var95 > 0.02) score += 1;

        if (maxDrawdown > 0.25) score += 2;

        else if (maxDrawdown > 0.10) score += 1;

        if (sharpe !== null && sharpe < 0) score += 1;

        if (score >= 4) return "high";

        if (score >= 2) return "moderate";

        return "low";

    }

    /* ==========================================
       PLAIN-ENGLISH COMMENTARY
    ========================================== */

    buildCommentary(symbol, var95, cvar95, maxDrawdown, beta, sharpe) {

        const parts = [];

        parts.push(

            `At the ${(this.confidenceLevel * 100).toFixed(0)}% confidence level, ${symbol} is not expected to lose more than ${(var95 * 100).toFixed(2)}% in a single day.`

        );

        parts.push(

            `In the worst-case tail, average losses run closer to ${(cvar95 * 100).toFixed(2)}%.`

        );

        parts.push(

            `The largest peak-to-trough decline over the period was ${(maxDrawdown * 100).toFixed(2)}%.`

        );

        if (beta !== null) {

            parts.push(

                `With a beta of ${beta.toFixed(2)}, it moves ` +

                (beta > 1 ? "more sharply than" : "less sharply than") +

                " the benchmark."

            );

        }

        if (sharpe !== null) {

            parts.push(

                `Risk-adjusted return (Sharpe) stands at ${sharpe.toFixed(2)}.`

            );

        }

        return parts.join(" ");

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.RiskAdvisor = RiskAdvisor;