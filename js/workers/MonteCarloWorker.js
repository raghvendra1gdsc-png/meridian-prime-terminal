/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Monte Carlo Worker
========================================================== */

"use strict";

/* ==========================================================
   MONTE CARLO WORKER
========================================================== */

class MonteCarloWorker extends BaseWorker {

    constructor() {

        super("MonteCarloWorker");

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    async execute(type, payload) {

        switch (type) {

            case "simulate":

                return this.simulate(payload);

            case "var":

                return this.valueAtRisk(payload);

            case "cvar":

                return this.conditionalVaR(payload);

            default:

                throw new Error(

                    `Unknown task: ${type}`

                );

        }

    }

    /* ======================================================
       MONTE CARLO
    ====================================================== */

    simulate({

        initialPrice,

        expectedReturn,

        volatility,

        days = 252,

        simulations = 10000

    }) {

        const paths = [];

        const endingPrices = [];

        const dt = 1 / 252;

        for (

            let s = 0;

            s < simulations;

            s++

        ) {

            let price = initialPrice;

            const path = [price];

            for (

                let d = 0;

                d < days;

                d++

            ) {

                const random =

                    this.normalRandom();

                price *= Math.exp(

                    (

                        expectedReturn -

                        0.5 *

                        volatility *

                        volatility

                    ) *

                    dt +

                    volatility *

                    Math.sqrt(dt) *

                    random

                );

                path.push(price);

            }

            endingPrices.push(price);

            paths.push(path);

        }

        const mean =

            endingPrices.reduce(

                (a, b) => a + b,

                0

            ) /

            endingPrices.length;

        const minimum =

            Math.min(

                ...endingPrices

            );

        const maximum =

            Math.max(

                ...endingPrices

            );

        return {

            paths,

            endingPrices,

            mean,

            minimum,

            maximum,

            simulations,

            days

        };

    }

    /* ======================================================
       VAR
    ====================================================== */

    valueAtRisk({

        returns,

        confidence = 0.95

    }) {

        const sorted =

            [...returns]

            .sort(

                (a, b) => a - b

            );

        const index =

            Math.floor(

                (

                    1 -

                    confidence

                ) *

                sorted.length

            );

        return sorted[index];

    }

    /* ======================================================
       CVAR
    ====================================================== */

    conditionalVaR({

        returns,

        confidence = 0.95

    }) {

        const varValue =

            this.valueAtRisk({

                returns,

                confidence

            });

        const losses =

            returns.filter(

                r => r <= varValue

            );

        return (

            losses.reduce(

                (a, b) => a + b,

                0

            ) /

            losses.length

        );

    }

    /* ======================================================
       BOX-MULLER RANDOM
    ====================================================== */

    normalRandom() {

        let u = 0;

        let v = 0;

        while (u === 0) {

            u = Math.random();

        }

        while (v === 0) {

            v = Math.random();

        }

        return Math.sqrt(

            -2 *

            Math.log(u)

        ) *

        Math.cos(

            2 *

            Math.PI *

            v

        );

    }

}

/* ==========================================================
   START WORKER
========================================================== */

const monteCarloWorker =

    new MonteCarloWorker();

new WorkerBootstrap(

    monteCarloWorker

);