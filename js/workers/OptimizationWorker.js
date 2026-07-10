/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Optimization Worker
========================================================== */

"use strict";

class OptimizationWorker extends BaseWorker {

    constructor() {

        super("OptimizationWorker");

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    async execute(type, payload) {

        switch (type) {

            case "equalWeight":

                return this.equalWeight(payload);

            case "minimumVariance":

                return this.minimumVariance(payload);

            case "maximumSharpe":

                return this.maximumSharpe(payload);

            case "riskParity":

                return this.riskParity(payload);

            default:

                throw new Error(

                    `Unknown optimization: ${type}`

                );

        }

    }

    /* ======================================================
       EQUAL WEIGHT
    ====================================================== */

    equalWeight({

        assets

    }) {

        const weight =

            1 / assets.length;

        return assets.map(

            asset => ({

                asset,

                weight

            })

        );

    }

    /* ======================================================
       MINIMUM VARIANCE
    ====================================================== */

    minimumVariance({

        covariance,

        assets

    }) {

        const diagonal =

            covariance.map(

                (row, i) =>

                    row[i]

            );

        const inverse =

            diagonal.map(

                value =>

                    value > 0

                        ? 1 / value

                        : 0

            );

        const total =

            inverse.reduce(

                (a, b) => a + b,

                0

            );

        return assets.map(

            (asset, index) => ({

                asset,

                weight:

                    inverse[index] /

                    total

            })

        );

    }

    /* ======================================================
       MAXIMUM SHARPE
    ====================================================== */

    maximumSharpe({

        assets,

        expectedReturns,

        volatility,

        riskFreeRate = 0.02

    }) {

        const scores =

            assets.map(

                (_, i) =>

                    (

                        expectedReturns[i] -

                        riskFreeRate

                    ) /

                    volatility[i]

            );

        const positive =

            scores.map(

                s =>

                    Math.max(0, s)

            );

        const total =

            positive.reduce(

                (a, b) =>

                    a + b,

                0

            );

        return assets.map(

            (asset, i) => ({

                asset,

                weight:

                    total === 0

                        ? 0

                        : positive[i] /

                          total

            })

        );

    }

    /* ======================================================
       RISK PARITY
    ====================================================== */

    riskParity({

        assets,

        volatility

    }) {

        const inverse =

            volatility.map(

                v =>

                    v > 0

                        ? 1 / v

                        : 0

            );

        const total =

            inverse.reduce(

                (a, b) =>

                    a + b,

                0

            );

        return assets.map(

            (asset, i) => ({

                asset,

                weight:

                    inverse[i] /

                    total

            })

        );

    }

}

/* ==========================================================
   START WORKER
========================================================== */

const optimizationWorker =

    new OptimizationWorker();

new WorkerBootstrap(

    optimizationWorker

);