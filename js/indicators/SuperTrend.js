/* ==========================================================
   JPMC PORTFOLIO TRACKER
   SuperTrend Indicator
========================================================== */

"use strict";

class SuperTrend {

    constructor(options = {}) {

        this.period = options.period ?? 10;

        this.multiplier = options.multiplier ?? 3;

        this.name = "SuperTrend";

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


        const result = new Array(length)

            .fill(null);


        const atr = this.calculateATR(

            candles

        );


        const upperBand =

            new Array(length)

            .fill(null);


        const lowerBand =

            new Array(length)

            .fill(null);


        const trend =

            new Array(length)

            .fill(true);


        for (

            let i = 0;

            i < length;

            i++

        ) {

            const hl2 =

                (

                    candles[i].high +

                    candles[i].low

                ) / 2;


            upperBand[i] =

                hl2 +

                (

                    this.multiplier *

                    atr[i]

                );


            lowerBand[i] =

                hl2 -

                (

                    this.multiplier *

                    atr[i]

                );


            if (

                i === 0

            ) {

                result[i] = null;

                continue;

            }


            if (

                candles[i].close >

                upperBand[i - 1]

            ) {

                trend[i] = true;

            }

            else if (

                candles[i].close <

                lowerBand[i - 1]

            ) {

                trend[i] = false;

            }

            else {

                trend[i] = trend[i - 1];

            }


            result[i] = {

                value:

                    trend[i]

                        ? lowerBand[i]

                        : upperBand[i],

                trend:

                    trend[i]

                        ? "UP"

                        : "DOWN",

                buy:

                    trend[i] &&

                    !trend[i - 1],

                sell:

                    !trend[i] &&

                    trend[i - 1]

            };

        }


        return result;

    }


    /* ======================================================
       ATR INTERNAL
    ====================================================== */

    calculateATR(candles) {

        const atr =

            new Array(

                candles.length

            )

            .fill(null);


        const tr = [];


        for (

            let i = 0;

            i < candles.length;

            i++

        ) {


            if (

                i === 0

            ) {

                tr.push(

                    candles[i].high -

                    candles[i].low

                );

            }

            else {

                tr.push(

                    Math.max(

                        candles[i].high -

                        candles[i].low,

                        Math.abs(

                            candles[i].high -

                            candles[i - 1].close

                        ),

                        Math.abs(

                            candles[i].low -

                            candles[i - 1].close

                        )

                    )

                );

            }

        }


        let value = 0;


        for (

            let i = 0;

            i < this.period;

            i++

        ) {

            value += tr[i] ?? 0;

        }


        value /= this.period;


        atr[this.period - 1] = value;


        for (

            let i = this.period;

            i < candles.length;

            i++

        ) {

            value =

                (

                    value *

                    (

                        this.period - 1

                    ) +

                    tr[i]

                )

                /

                this.period;


            atr[i] = value;

        }


        return atr;

    }


    /* ======================================================
       SIGNAL
    ====================================================== */

    signal(data) {

        if (!data) {

            return "NEUTRAL";

        }


        if (data.buy) {

            return "BUY";

        }


        if (data.sell) {

            return "SELL";

        }


        return data.trend;

    }


    /* ======================================================
       CONFIGURATION
    ====================================================== */

    setParameters(

        period,

        multiplier

    ) {

        this.period = period;

        this.multiplier = multiplier;

    }


    getConfig() {

        return {

            name:

                this.name,

            period:

                this.period,

            multiplier:

                this.multiplier

        };

    }

}


window.SuperTrend = SuperTrend;