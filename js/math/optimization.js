/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Optimization Utilities

   Responsibilities
   - Weight normalization
   - Portfolio return
   - Portfolio variance
   - Sharpe ratio
   - Random portfolio generation
   - Constraint validation
========================================================== */

"use strict";

class Optimization {

    /* ======================================================
       NORMALIZE WEIGHTS
    ====================================================== */

    static normalize(weights = []) {

        if (!weights.length) {

            return [];

        }

        const total =

            weights.reduce(

                (sum, value) => sum + value,

                0

            );

        if (total === 0) {

            return weights.map(

                () => 1 / weights.length

            );

        }

        return weights.map(

            value => value / total

        );

    }

    /* ======================================================
       EXPECTED RETURN
    ====================================================== */

    static portfolioReturn(weights, returns) {

        let result = 0;

        for (let i = 0; i < weights.length; i++) {

            result +=

                weights[i] *

                returns[i];

        }

        return result;

    }

    /* ======================================================
       PORTFOLIO VARIANCE
    ====================================================== */

    static portfolioVariance(weights, covariance) {

        let variance = 0;

        for (let i = 0; i < weights.length; i++) {

            for (let j = 0; j < weights.length; j++) {

                variance +=

                    weights[i] *

                    covariance[i][j] *

                    weights[j];

            }

        }

        return variance;

    }

    /* ======================================================
       PORTFOLIO VOLATILITY
    ====================================================== */

    static portfolioVolatility(weights, covariance) {

        return Math.sqrt(

            this.portfolioVariance(

                weights,

                covariance

            )

        );

    }

    /* ======================================================
       SHARPE RATIO
    ====================================================== */

    static sharpeRatio(

        expectedReturn,

        volatility,

        riskFreeRate = 0

    ) {

        if (volatility === 0) {

            return 0;

        }

        return (

            expectedReturn -

            riskFreeRate

        ) / volatility;

    }

    /* ======================================================
       RANDOM PORTFOLIO
    ====================================================== */

    static randomWeights(assetCount) {

        const weights = [];

        for (let i = 0; i < assetCount; i++) {

            weights.push(Math.random());

        }

        return this.normalize(weights);

    }

    /* ======================================================
       RANDOM PORTFOLIOS
    ====================================================== */

    static generateRandomPortfolios(

        assetCount,

        count = 1000

    ) {

        const portfolios = [];

        for (let i = 0; i < count; i++) {

            portfolios.push(

                this.randomWeights(

                    assetCount

                )

            );

        }

        return portfolios;

    }

    /* ======================================================
       CONSTRAINTS
    ====================================================== */

    static validateWeights(weights) {

        if (!Array.isArray(weights)) {

            return false;

        }

        const total =

            weights.reduce(

                (sum, value) => sum + value,

                0

            );

        if (

            Math.abs(total - 1) >

            0.000001

        ) {

            return false;

        }

        return weights.every(

            weight => weight >= 0

        );

    }

    /* ======================================================
       CLAMP
    ====================================================== */

    static clamp(weights, min = 0, max = 1) {

        return this.normalize(

            weights.map(weight =>

                Math.min(

                    max,

                    Math.max(min, weight)

                )

            )

        );

    }

    /* ======================================================
       EQUAL WEIGHT
    ====================================================== */

    static equalWeight(assetCount) {

        return Array(assetCount)

            .fill(1 / assetCount);

    }

}

window.Optimization = Optimization;