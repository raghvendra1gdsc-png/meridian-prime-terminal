/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Moving Average Analytics Library
========================================================== */

"use strict";

class MovingAverage {

    /* ======================================================
       SIMPLE MOVING AVERAGE (SMA)
    ====================================================== */

    static sma(values, period) {

        if (!Array.isArray(values)) return [];

        if (period <= 0) return [];

        const result = [];

        for (let i = 0; i < values.length; i++) {

            if (i < period - 1) {

                result.push(null);

                continue;

            }

            let sum = 0;

            for (let j = i - period + 1; j <= i; j++) {

                sum += values[j];

            }

            result.push(sum / period);

        }

        return result;

    }

    /* ======================================================
       EXPONENTIAL MOVING AVERAGE (EMA)
    ====================================================== */

    static ema(values, period) {

        if (!Array.isArray(values)) return [];

        if (values.length === 0) return [];

        const result = [];

        const multiplier = 2 / (period + 1);

        let ema = values[0];

        result.push(ema);

        for (let i = 1; i < values.length; i++) {

            ema =

                ((values[i] - ema) * multiplier) +

                ema;

            result.push(ema);

        }

        return result;

    }

    /* ======================================================
       WEIGHTED MOVING AVERAGE (WMA)
    ====================================================== */

    static wma(values, period) {

        if (!Array.isArray(values)) return [];

        const result = [];

        const denominator =

            period * (period + 1) / 2;

        for (let i = 0; i < values.length; i++) {

            if (i < period - 1) {

                result.push(null);

                continue;

            }

            let weightedSum = 0;

            let weight = 1;

            for (

                let j = i - period + 1;

                j <= i;

                j++

            ) {

                weightedSum +=

                    values[j] * weight;

                weight++;

            }

            result.push(

                weightedSum /

                denominator

            );

        }

        return result;

    }

    /* ======================================================
       SMOOTHED MOVING AVERAGE (SMMA)
    ====================================================== */

    static smma(values, period) {

        if (!Array.isArray(values)) return [];

        const result = [];

        let smma = 0;

        for (let i = 0; i < values.length; i++) {

            if (i < period) {

                smma += values[i];

                result.push(null);

                continue;

            }

            if (i === period) {

                smma /= period;

            } else {

                smma =

                    (

                        smma *

                        (period - 1)

                        +

                        values[i]

                    ) / period;

            }

            result.push(smma);

        }

        return result;

    }

    /* ======================================================
       HULL MOVING AVERAGE (HMA)
    ====================================================== */

    static hma(values, period) {

        if (!Array.isArray(values)) return [];

        const half = Math.floor(period / 2);

        const sqrt = Math.floor(Math.sqrt(period));

        const wmaHalf = this.wma(values, half);

        const wmaFull = this.wma(values, period);

        const diff = [];

        for (let i = 0; i < values.length; i++) {

            if (

                wmaHalf[i] === null ||

                wmaFull[i] === null

            ) {

                diff.push(null);

                continue;

            }

            diff.push(

                2 * wmaHalf[i] -

                wmaFull[i]

            );

        }

        const cleaned = diff.map(v =>

            v === null ? 0 : v

        );

        return this.wma(

            cleaned,

            sqrt

        );

    }

    /* ======================================================
       ROLLING WINDOW
    ====================================================== */

    static rolling(values, period, fn) {

        if (!Array.isArray(values)) return [];

        const output = [];

        for (

            let i = 0;

            i < values.length;

            i++

        ) {

            if (i < period - 1) {

                output.push(null);

                continue;

            }

            const window = values.slice(

                i - period + 1,

                i + 1

            );

            output.push(

                fn(window)

            );

        }

        return output;

    }

}

/* ==========================================================
   EXPORT
========================================================== */

window.MovingAverage = MovingAverage;