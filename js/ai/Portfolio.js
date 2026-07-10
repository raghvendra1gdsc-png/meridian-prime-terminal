/* ==========================================================
   JPMC PORTFOLIO TRACKER
   AI :: Portfolio Advisor
   Reviews allocations, diversification, and performance
   metrics for the user's current holdings.
========================================================== */

"use strict";

class PortfolioAdvisor {

    constructor(options = {}) {

        this.overweightThreshold = options.overweightThreshold || 0.20;

        this.minPositions = options.minPositions || 8;

    }

    /* ==========================================
       MAIN REVIEW
       holdings: [{ symbol, sector, value, dailyReturns: [] }]
    ========================================== */

    review(holdings = []) {

        if (!holdings.length) {

            return {

                diversificationScore: 0,

                expectedReturn: 0,

                volatility: 0,

                overweight: [],

                recommendations: ["No holdings found to analyze."]

            };

        }

        const totalValue =
            holdings.reduce((sum, h) => sum + h.value, 0);

        const weighted = holdings.map(h => ({

            ...h,

            weight: totalValue ? h.value / totalValue : 0

        }));

        const diversificationScore = this.scoreDiversification(weighted);

        const { expectedReturn, volatility } = this.portfolioStats(weighted);

        const overweight = weighted.filter(

            h => h.weight >= this.overweightThreshold

        );

        const recommendations = this.buildRecommendations(

            weighted,
            diversificationScore,
            overweight

        );

        return {

            diversificationScore,

            expectedReturn,

            volatility,

            overweight,

            weighted,

            recommendations

        };

    }

    /* ==========================================
       DIVERSIFICATION SCORE
       Based on inverse Herfindahl-Hirschman Index (HHI)
       across positions and sectors, scaled 0-100.
    ========================================== */

    scoreDiversification(weighted) {

        const positionHHI =
            weighted.reduce((sum, h) => sum + Math.pow(h.weight, 2), 0);

        const sectorWeights = {};

        weighted.forEach(h => {

            const sector = h.sector || "Unclassified";

            sectorWeights[sector] =
                (sectorWeights[sector] || 0) + h.weight;

        });

        const sectorHHI =
            Object.values(sectorWeights)

                .reduce((sum, w) => sum + Math.pow(w, 2), 0);

        const combinedHHI = (positionHHI + sectorHHI) / 2;

        const score = Math.max(0, Math.min(100, (1 - combinedHHI) * 100));

        return score;

    }

    /* ==========================================
       PORTFOLIO RETURN / VOLATILITY
       Simple weighted average of position-level
       mean daily return and std-dev, annualized.
    ========================================== */

    portfolioStats(weighted) {

        let expectedReturn = 0;

        let volatility = 0;

        weighted.forEach(h => {

            const returns = h.dailyReturns || [];

            if (!returns.length) return;

            const mean =
                returns.reduce((sum, r) => sum + r, 0) / returns.length;

            const variance =
                returns.reduce(

                    (sum, r) => sum + Math.pow(r - mean, 2),
                    0

                ) / returns.length;

            const stdDev = Math.sqrt(variance);

            expectedReturn += h.weight * mean * 252;

            volatility += h.weight * stdDev * Math.sqrt(252);

        });

        return {

            expectedReturn: expectedReturn * 100,

            volatility: volatility * 100

        };

    }

    /* ==========================================
       RECOMMENDATIONS
    ========================================== */

    buildRecommendations(weighted, diversificationScore, overweight) {

        const recommendations = [];

        if (weighted.length < this.minPositions) {

            recommendations.push(

                `Consider adding more positions — currently holding only ${weighted.length}.`

            );

        }

        if (diversificationScore < 50) {

            recommendations.push(

                "Concentration risk is elevated; diversify across more sectors."

            );

        }

        overweight.forEach(h => {

            recommendations.push(

                `${h.symbol} makes up ${(h.weight * 100).toFixed(1)}% of the portfolio — consider trimming.`

            );

        });

        if (!recommendations.length) {

            recommendations.push(

                "Portfolio allocation looks reasonably balanced."

            );

        }

        return recommendations;

    }

    /* ==========================================
       REBALANCE SUGGESTIONS
       target: { symbol: targetWeight }
    ========================================== */

    suggestRebalance(weighted, target = {}) {

        return weighted.map(h => {

            const targetWeight =
                target[h.symbol] !== undefined
                    ? target[h.symbol]
                    : h.weight;

            const delta = targetWeight - h.weight;

            return {

                symbol: h.symbol,

                currentWeight: h.weight,

                targetWeight,

                action:

                    delta > 0.01 ? "buy" :

                    delta < -0.01 ? "sell" :

                    "hold",

                deltaWeight: delta

            };

        });

    }

}

/* ==========================================================
   EXPORTS
========================================================== */

window.PortfolioAdvisor = PortfolioAdvisor;