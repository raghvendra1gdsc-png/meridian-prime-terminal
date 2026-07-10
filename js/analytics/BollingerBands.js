/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Bollinger Bands Analytics
========================================================== */

"use strict";

class BollingerBands {

    /* ======================================================
       CALCULATE
    ====================================================== */

    static calculate(
        prices,
        period = 20,
        multiplier = 2
    ) {

        if (!Array.isArray(prices)) return null;

        if (prices.length < period) {

            return null;

        }

        const sma =

            MovingAverage.sma(

                prices,

                period

            );

        const upper = [];

        const lower = [];

        const middle = [];

        for (

            let i = 0;

            i < prices.length;

            i++

        ) {

            if (

                sma[i] === null

            ) {

                upper.push(null);

                lower.push(null);

                middle.push(null);

                continue;

            }

            const window = prices.slice(

                i - period + 1,

                i + 1

            );

            const mean = sma[i];

            const variance =

                window.reduce(

                    (sum, value) =>

                        sum +

                        Math.pow(

                            value - mean,

                            2

                        ),

                    0

                ) / period;

            const stdDev =

                Math.sqrt(

                    variance

                );

            middle.push(mean);

            upper.push(

                mean +

                multiplier *

                stdDev

            );

            lower.push(

                mean -

                multiplier *

                stdDev

            );

        }

        return {

            upper,

            middle,

            lower

        };

    }

    /* ======================================================
       LATEST
    ====================================================== */

    static latest(
        prices,
        period = 20,
        multiplier = 2
    ) {

        const bands =

            this.calculate(

                prices,

                period,

                multiplier

            );

        if (!bands) {

            return null;

        }

        const i =

            bands.middle.length - 1;

        return {

            upper:

                bands.upper[i],

            middle:

                bands.middle[i],

            lower:

                bands.lower[i]

        };

    }

    /* ======================================================
       SIGNAL
    ====================================================== */

    static signal(
        prices,
        period = 20,
        multiplier = 2
    ) {

        const latest =

            this.latest(

                prices,

                period,

                multiplier

            );

        if (!latest) {

            return "NONE";

        }

        const price =

            prices[prices.length - 1];

        if (

            price >

            latest.upper

        ) {

            return "SELL";

        }

        if (

            price <

            latest.lower

        ) {

            return "BUY";

        }

        return "HOLD";

    }

    /* ======================================================
       BANDWIDTH
    ====================================================== */

    static bandwidth(
        prices,
        period = 20,
        multiplier = 2
    ) {

        const latest =

            this.latest(

                prices,

                period,

                multiplier

            );

        if (!latest) {

            return null;

        }

        return (

            (

                latest.upper -

                latest.lower

            ) /

            latest.middle

        ) * 100;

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

            bandwidth:

                this.bandwidth(

                    prices

                ),

            signal:

                this.signal(

                    prices

                )

        };

    }

}

window.BollingerBands = BollingerBands;