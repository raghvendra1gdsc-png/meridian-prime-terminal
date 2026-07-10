/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Commodity Channel Index (CCI)
========================================================== */

"use strict";

class CCI {

    constructor(options = {}) {

        this.period = options.period ?? 20;

        this.constant = options.constant ?? 0.015;

        this.name = "CCI";

    }

    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(candles = []) {

        if (!Array.isArray(candles)) {

            throw new TypeError(
                "Candles must be an array."
            );

        }

        const length = candles.length;

        const result = new Array(length).fill(null);

        if (length < this.period) {

            return result;

        }

        const typicalPrices = candles.map(

            candle =>

                (

                    candle.high +

                    candle.low +

                    candle.close

                ) / 3

        );

        for (

            let i = this.period - 1;

            i < length;

            i++

        ) {

            let sma = 0;

            for (

                let j =

                    i -

                    this.period +

                    1;

                j <= i;

                j++

            ) {

                sma += typicalPrices[j];

            }

            sma /= this.period;

            let meanDeviation = 0;

            for (

                let j =

                    i -

                    this.period +

                    1;

                j <= i;

                j++

            ) {

                meanDeviation +=

                    Math.abs(

                        typicalPrices[j] -

                        sma

                    );

            }

            meanDeviation /= this.period;

            if (

                meanDeviation === 0

            ) {

                result[i] = 0;

                continue;

            }

            result[i] =

                (

                    typicalPrices[i] -

                    sma

                ) /

                (

                    this.constant *

                    meanDeviation

                );

        }

        return result;

    }

    /* ======================================================
       STREAMING UPDATE
    ====================================================== */

    update(candles) {

        const values =

            this.calculate(candles);

        return values.at(-1);

    }

    /* ======================================================
       SIGNALS
    ====================================================== */

    signal(value) {

        if (value == null) {

            return "NEUTRAL";

        }

        if (value >= 100) {

            return "BUY";

        }

        if (value <= -100) {

            return "SELL";

        }

        return "NEUTRAL";

    }

    isOverbought(value) {

        return value >= 100;

    }

    isOversold(value) {

        return value <= -100;

    }

    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setPeriod(period) {

        if (period <= 0) {

            throw new Error(
                "Period must be positive."
            );

        }

        this.period = period;

    }

    getConfig() {

        return {

            name: this.name,

            period: this.period,

            constant: this.constant

        };

    }

}

window.CCI = CCI;