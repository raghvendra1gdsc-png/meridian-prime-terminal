/* ==========================================================
   JPMC PORTFOLIO TRACKER
   MACD Analytics
========================================================== */

"use strict";

class MACD {

    /* ======================================================
       CALCULATE MACD
    ====================================================== */

    static calculate(
        prices,
        fastPeriod = 12,
        slowPeriod = 26,
        signalPeriod = 9
    ) {

        if (!Array.isArray(prices)) return null;

        if (prices.length < slowPeriod) {

            return null;

        }

        const fastEMA =
            MovingAverage.ema(
                prices,
                fastPeriod
            );

        const slowEMA =
            MovingAverage.ema(
                prices,
                slowPeriod
            );

        const macdLine = [];

        for (
            let i = 0;
            i < prices.length;
            i++
        ) {

            macdLine.push(

                fastEMA[i] -

                slowEMA[i]

            );

        }

        const signalLine =
            MovingAverage.ema(

                macdLine,

                signalPeriod

            );

        const histogram = [];

        for (
            let i = 0;
            i < macdLine.length;
            i++
        ) {

            histogram.push(

                macdLine[i] -

                signalLine[i]

            );

        }

        return {

            macd: macdLine,

            signal: signalLine,

            histogram

        };

    }

    /* ======================================================
       LATEST VALUES
    ====================================================== */

    static latest(prices) {

        const result =

            this.calculate(prices);

        if (!result) {

            return null;

        }

        const i =

            result.macd.length - 1;

        return {

            macd:

                result.macd[i],

            signal:

                result.signal[i],

            histogram:

                result.histogram[i]

        };

    }

    /* ======================================================
       SIGNAL
    ====================================================== */

    static signal(prices) {

        const latest =

            this.latest(prices);

        if (!latest) {

            return "NONE";

        }

        if (

            latest.macd >

            latest.signal

        ) {

            return "BUY";

        }

        if (

            latest.macd <

            latest.signal

        ) {

            return "SELL";

        }

        return "HOLD";

    }

    /* ======================================================
       ANALYSIS
    ====================================================== */

    static analyze(prices) {

        const latest =

            this.latest(prices);

        if (!latest) {

            return null;

        }

        return {

            ...latest,

            signal:

                this.signal(prices)

        };

    }

}

window.MACD = MACD;