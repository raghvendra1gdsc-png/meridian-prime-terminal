/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Statistics Worker
========================================================== */

"use strict";

class StatisticsWorker extends BaseWorker {

    constructor() {

        super("StatisticsWorker");

    }

    /* ======================================================
       EXECUTE
    ====================================================== */

    async execute(type, payload) {

        switch (type) {

            case "mean":
                return this.mean(payload.values);

            case "median":
                return this.median(payload.values);

            case "variance":
                return this.variance(payload.values);

            case "stddev":
                return this.standardDeviation(payload.values);

            case "min":
                return Math.min(...payload.values);

            case "max":
                return Math.max(...payload.values);

            case "sum":
                return this.sum(payload.values);

            case "describe":
                return this.describe(payload.values);

            default:
                throw new Error(
                    `Unknown statistics operation: ${type}`
                );

        }

    }

    /* ======================================================
       SUM
    ====================================================== */

    sum(values) {

        return values.reduce(

            (a, b) => a + b,

            0

        );

    }

    /* ======================================================
       MEAN
    ====================================================== */

    mean(values) {

        if (!values.length) {

            return 0;

        }

        return this.sum(values) / values.length;

    }

    /* ======================================================
       MEDIAN
    ====================================================== */

    median(values) {

        const sorted =

            [...values].sort(

                (a, b) => a - b

            );

        const middle =

            Math.floor(

                sorted.length / 2

            );

        return sorted.length % 2

            ? sorted[middle]

            : (

                sorted[middle - 1] +

                sorted[middle]

              ) / 2;

    }

    /* ======================================================
       VARIANCE
    ====================================================== */

    variance(values) {

        const mean =

            this.mean(values);

        return (

            values.reduce(

                (sum, value) =>

                    sum +

                    Math.pow(

                        value - mean,

                        2

                    ),

                0

            ) /

            values.length

        );

    }

    /* ======================================================
       STANDARD DEVIATION
    ====================================================== */

    standardDeviation(values) {

        return Math.sqrt(

            this.variance(values)

        );

    }

    /* ======================================================
       DESCRIPTION
    ====================================================== */

    describe(values) {

        const mean =

            this.mean(values);

        const variance =

            this.variance(values);

        const stddev =

            Math.sqrt(variance);

        return {

            count:

                values.length,

            sum:

                this.sum(values),

            mean,

            median:

                this.median(values),

            variance,

            standardDeviation:

                stddev,

            minimum:

                Math.min(...values),

            maximum:

                Math.max(...values),

            range:

                Math.max(...values) -

                Math.min(...values)

        };

    }

}

/* ==========================================================
   START WORKER
========================================================== */

const statisticsWorker =

    new StatisticsWorker();

new WorkerBootstrap(

    statisticsWorker

);