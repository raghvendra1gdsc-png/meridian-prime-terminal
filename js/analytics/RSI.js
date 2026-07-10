/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Relative Strength Index (RSI)
========================================================== */

"use strict";

class RSI {

    /* ======================================================
       CALCULATE RSI (WILDER)
    ====================================================== */

    static calculate(prices, period = 14) {

        if (!Array.isArray(prices)) return [];

        if (prices.length < period + 1) return [];

        const result = [];

        let gain = 0;

        let loss = 0;

        for (let i = 1; i <= period; i++) {

            const change = prices[i] - prices[i - 1];

            if (change >= 0) {

                gain += change;

            } else {

                loss += Math.abs(change);

            }

        }

        let avgGain = gain / period;

        let avgLoss = loss / period;

        for (let i = 0; i < period; i++) {

            result.push(null);

        }

        let rs = avgLoss === 0 ? 100 : avgGain / avgLoss;

        result.push(

            100 - (100 / (1 + rs))

        );

        for (let i = period + 1; i < prices.length; i++) {

            const change =

                prices[i] -

                prices[i - 1];

            const currentGain =

                change > 0 ? change : 0;

            const currentLoss =

                change < 0

                    ? Math.abs(change)

                    : 0;

            avgGain =

                (

                    avgGain *

                    (period - 1)

                    +

                    currentGain

                ) / period;

            avgLoss =

                (

                    avgLoss *

                    (period - 1)

                    +

                    currentLoss

                ) / period;

            rs =

                avgLoss === 0

                    ? 100

                    : avgGain / avgLoss;

            result.push(

                100 -

                (

                    100 /

                    (1 + rs)

                )

            );

        }

        return result;

    }

    /* ======================================================
       LATEST RSI
    ====================================================== */

    static latest(prices, period = 14) {

        const values =

            this.calculate(

                prices,

                period

            );

        return values.length

            ? values[values.length - 1]

            : null;

    }

    /* ======================================================
       OVERBOUGHT
    ====================================================== */

    static isOverbought(

        value,

        level = 70

    ) {

        return value >= level;

    }

    /* ======================================================
       OVERSOLD
    ====================================================== */

    static isOversold(

        value,

        level = 30

    ) {

        return value <= level;

    }

    /* ======================================================
       SIGNAL
    ====================================================== */

    static signal(value) {

        if (value === null) {

            return "NONE";

        }

        if (

            this.isOverbought(value)

        ) {

            return "SELL";

        }

        if (

            this.isOversold(value)

        ) {

            return "BUY";

        }

        return "HOLD";

    }

    /* ======================================================
       RSI SUMMARY
    ====================================================== */

    static analyze(prices, period = 14) {

        const value =

            this.latest(

                prices,

                period

            );

        return {

            value,

            overbought:

                this.isOverbought(

                    value

                ),

            oversold:

                this.isOversold(

                    value

                ),

            signal:

                this.signal(value)

        };

    }

}

window.RSI = RSI;