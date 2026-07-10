/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Correlation Matrix Analytics
========================================================== */

"use strict";

class CorrelationMatrix {

    /* ======================================================
       MEAN
    ====================================================== */

    static mean(values) {

        if (!values.length) return 0;

        return values.reduce(

            (a, b) => a + b,

            0

        ) / values.length;

    }

    /* ======================================================
       VARIANCE
    ====================================================== */

    static variance(values) {

        if (values.length < 2) return 0;

        const mean = this.mean(values);

        return values.reduce(

            (sum, value) =>

                sum +

                Math.pow(value - mean, 2),

            0

        ) / (values.length - 1);

    }

    /* ======================================================
       STANDARD DEVIATION
    ====================================================== */

    static std(values) {

        return Math.sqrt(

            this.variance(values)

        );

    }

    /* ======================================================
       COVARIANCE
    ====================================================== */

    static covariance(x, y) {

        if (

            x.length !== y.length ||

            x.length < 2

        ) {

            return 0;

        }

        const meanX = this.mean(x);

        const meanY = this.mean(y);

        let sum = 0;

        for (

            let i = 0;

            i < x.length;

            i++

        ) {

            sum +=

                (x[i] - meanX) *

                (y[i] - meanY);

        }

        return sum / (x.length - 1);

    }

    /* ======================================================
       PEARSON CORRELATION
    ====================================================== */

    static correlation(x, y) {

        const cov =

            this.covariance(x, y);

        const stdX =

            this.std(x);

        const stdY =

            this.std(y);

        if (

            stdX === 0 ||

            stdY === 0

        ) {

            return 0;

        }

        return cov / (stdX * stdY);

    }

    /* ======================================================
       CORRELATION MATRIX
    ====================================================== */

    static matrix(data) {

        const assets =

            Object.keys(data);

        const matrix = [];

        for (

            let i = 0;

            i < assets.length;

            i++

        ) {

            matrix[i] = [];

            for (

                let j = 0;

                j < assets.length;

                j++

            ) {

                matrix[i][j] =

                    this.correlation(

                        data[assets[i]],

                        data[assets[j]]

                    );

            }

        }

        return {

            assets,

            matrix

        };

    }

    /* ======================================================
       DIVERSIFICATION SCORE
    ====================================================== */

    static diversificationScore(data) {

        const result =

            this.matrix(data);

        const values = [];

        for (

            let i = 0;

            i < result.matrix.length;

            i++

        ) {

            for (

                let j = i + 1;

                j < result.matrix.length;

                j++

            ) {

                values.push(

                    Math.abs(

                        result.matrix[i][j]

                    )

                );

            }

        }

        if (!values.length) {

            return 100;

        }

        const avg =

            values.reduce(

                (a, b) => a + b,

                0

            ) / values.length;

        return (1 - avg) * 100;

    }

}

window.CorrelationMatrix = CorrelationMatrix;