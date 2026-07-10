/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Williams %R
========================================================== */

"use strict";

class WilliamsR {

    constructor(options = {}) {

        this.period = options.period ?? 14;

        this.name = "WilliamsR";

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

        const result =

            new Array(length)

            .fill(null);

        if (

            length < this.period

        ) {

            return result;

        }

        for (

            let i = this.period - 1;

            i < length;

            i++

        ) {

            let highestHigh = -Infinity;

            let lowestLow = Infinity;


            for (

                let j =

                    i -

                    this.period +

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


            if (

                range === 0

            ) {

                result[i] = 0;

                continue;

            }


            result[i] =

                (

                    (

                        highestHigh -

                        candles[i].close

                    )

                    /

                    range

                )

                * -100;

        }

        return result;

    }


    /* ======================================================
       STREAMING UPDATE
    ====================================================== */

    update(candles) {

        const values =

            this.calculate(

                candles

            );

        return values.at(-1);

    }


    /* ======================================================
       SIGNALS
    ====================================================== */

    signal(value) {

        if (

            value === null

        ) {

            return "NEUTRAL";

        }


        if (

            value <= -80

        ) {

            return "BUY";

        }


        if (

            value >= -20

        ) {

            return "SELL";

        }


        return "NEUTRAL";

    }


    isOversold(value) {

        return value <= -80;

    }


    isOverbought(value) {

        return value >= -20;

    }


    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setPeriod(period) {

        if (

            period <= 0

        ) {

            throw new Error(

                "Period must be positive."

            );

        }


        this.period = period;

    }


    getConfig() {

        return {

            name:

                this.name,

            period:

                this.period

        };

    }

}


window.WilliamsR = WilliamsR;