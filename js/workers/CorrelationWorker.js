/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Correlation Worker
========================================================== */

"use strict";

class CorrelationWorker extends BaseWorker {

    constructor() {

        super("CorrelationWorker");

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    async execute(type, payload) {

        switch (type) {

            case "correlation":

                return this.correlationMatrix(

                    payload.data

                );

            case "covariance":

                return this.covarianceMatrix(

                    payload.data

                );

            case "pearson":

                return this.pearson(

                    payload.x,

                    payload.y

                );

            default:

                throw new Error(

                    `Unknown task: ${type}`

                );

        }

    }

    /* ======================================================
       MEAN
    ====================================================== */

    mean(values) {

        return (

            values.reduce(

                (a, b) => a + b,

                0

            ) /

            values.length

        );

    }

    /* ======================================================
       COVARIANCE
    ====================================================== */

    covariance(x, y) {

        const mx = this.mean(x);

        const my = this.mean(y);

        let total = 0;

        for (

            let i = 0;

            i < x.length;

            i++

        ) {

            total +=

                (

                    x[i] - mx

                ) *

                (

                    y[i] - my

                );

        }

        return total /

            (

                x.length - 1

            );

    }

    /* ======================================================
       STANDARD DEVIATION
    ====================================================== */

    standardDeviation(values) {

        const mean =

            this.mean(values);

        const variance =

            values.reduce(

                (sum, value) =>

                    sum +

                    Math.pow(

                        value - mean,

                        2

                    ),

                0

            ) /

            (

                values.length - 1

            );

        return Math.sqrt(

            variance

        );

    }

    /* ======================================================
       PEARSON
    ====================================================== */

    pearson(x, y) {

        const cov =

            this.covariance(x, y);

        const sx =

            this.standardDeviation(x);

        const sy =

            this.standardDeviation(y);

        if (

            sx === 0 ||

            sy === 0

        ) {

            return 0;

        }

        return cov /

            (

                sx * sy

            );

    }

    /* ======================================================
       CORRELATION MATRIX
    ====================================================== */

    correlationMatrix(data) {

        const matrix = [];

        for (

            let i = 0;

            i < data.length;

            i++

        ) {

            const row = [];

            for (

                let j = 0;

                j < data.length;

                j++

            ) {

                row.push(

                    this.pearson(

                        data[i],

                        data[j]

                    )

                );

            }

            matrix.push(row);

        }

        return matrix;

    }

    /* ======================================================
       COVARIANCE MATRIX
    ====================================================== */

    covarianceMatrix(data) {

        const matrix = [];

        for (

            let i = 0;

            i < data.length;

            i++

        ) {

            const row = [];

            for (

                let j = 0;

                j < data.length;

                j++

            ) {

                row.push(

                    this.covariance(

                        data[i],

                        data[j]

                    )

                );

            }

            matrix.push(row);

        }

        return matrix;

    }

}

/* ==========================================================
   START WORKER
========================================================== */

const correlationWorker =

    new CorrelationWorker();

new WorkerBootstrap(

    correlationWorker

);