/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Stochastic Oscillator
========================================================== */

"use strict";

class Stochastic {

    constructor(options = {}) {

        this.kPeriod = options.kPeriod ?? 14;

        this.dPeriod = options.dPeriod ?? 3;

        this.name = "Stochastic";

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

        const k = new Array(length).fill(null);

        const d = new Array(length).fill(null);

        if (length < this.kPeriod) {

            return {

                k,

                d

            };

        }

        for (

            let i = this.kPeriod - 1;

            i < length;

            i++

        ) {

            let highestHigh = -Infinity;

            let lowestLow = Infinity;

            for (

                let j =

                    i -

                    this.kPeriod +

                    1;

                j <= i;

                j++

            ) {

                highestHigh = Math.max(

                    highestHigh,

                    candles[j].high

                );

                lowestLow = Math.min(

                    lowestLow,

                    candles[j].low

                );

            }

            const range =

                highestHigh -

                lowestLow;

            k[i] =

                range === 0

                    ? 0

                    : (

                        (

                            candles[i].close -

                            lowestLow

                        ) /

                        range

                      ) * 100;

        }

        for (

            let i =

                this.kPeriod -

                1 +

                this.dPeriod -

                1;

            i < length;

            i++

        ) {

            let sum = 0;

            let count = 0;

            for (

                let j =

                    i -

                    this.dPeriod +

                    1;

                j <= i;

                j++

            ) {

                if (

                    k[j] !== null

                ) {

                    sum += k[j];

                    count++;

                }

            }

            d[i] =

                count === 0

                    ? null

                    : sum / count;

        }

        return {

            k,

            d

        };

    }

    /* ======================================================
       STREAMING UPDATE
    ====================================================== */

    update(candles) {

        const result =

            this.calculate(

                candles

            );

        const last =

            candles.length - 1;

        return {

            k:

                result.k[last],

            d:

                result.d[last]

        };

    }

    /* ======================================================
       SIGNALS
    ====================================================== */

    signal(kValue, dValue) {

        if (

            kValue == null ||

            dValue == null

        ) {

            return "NEUTRAL";

        }

        if (

            kValue > dValue

        ) {

            return "BUY";

        }

        if (

            kValue < dValue

        ) {

            return "SELL";

        }

        return "NEUTRAL";

    }

    isOverbought(value) {

        return value >= 80;

    }

    isOversold(value) {

        return value <= 20;

    }

    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setPeriods(

        kPeriod,

        dPeriod

    ) {

        if (

            kPeriod <= 0 ||

            dPeriod <= 0

        ) {

            throw new Error(

                "Periods must be positive."

            );

        }

        this.kPeriod = kPeriod;

        this.dPeriod = dPeriod;

    }

    getConfig() {

        return {

            name: this.name,

            kPeriod: this.kPeriod,

            dPeriod: this.dPeriod

        };

    }

}

window.Stochastic = Stochastic; 
