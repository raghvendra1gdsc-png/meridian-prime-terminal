/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Hull Moving Average (HMA)
========================================================== */

"use strict";

class HMA {

    constructor(options = {}) {

        this.period = options.period ?? 20;

        this.source = options.source ?? "close";

        this.name = "HMA";

    }


    /* ======================================================
       CALCULATE
    ====================================================== */

    calculate(data = []) {

        if (!Array.isArray(data)) {

            throw new TypeError(

                "Data must be an array."

            );

        }


        const prices =

            this.extractPrices(data);


        const halfPeriod =

            Math.floor(

                this.period / 2

            );


        const sqrtPeriod =

            Math.floor(

                Math.sqrt(

                    this.period

                )

            );


        const wmaHalf =

            this.WMA(

                prices,

                halfPeriod

            );


        const wmaFull =

            this.WMA(

                prices,

                this.period

            );


        const diff =

            new Array(

                prices.length

            )

            .fill(null);


        for (

            let i = 0;

            i < prices.length;

            i++

        ) {

            if (

                wmaHalf[i] !== null &&

                wmaFull[i] !== null

            ) {

                diff[i] =

                    (

                        2 *

                        wmaHalf[i]

                    )

                    -

                    wmaFull[i];

            }

        }


        return this.WMA(

            diff,

            sqrtPeriod

        );

    }


    /* ======================================================
       WEIGHTED MOVING AVERAGE
    ====================================================== */

    WMA(values, period) {

        const result =

            new Array(

                values.length

            )

            .fill(null);


        const weightSum =

            (

                period *

                (

                    period + 1

                )

            )

            /

            2;


        for (

            let i = period - 1;

            i < values.length;

            i++

        ) {

            let sum = 0;

            let valid = true;


            for (

                let j = 0;

                j < period;

                j++

            ) {

                const value =

                    values[i - j];


                if (

                    value === null ||

                    value === undefined

                ) {

                    valid = false;

                    break;

                }


                sum +=

                    value *

                    (

                        period -

                        j

                    );

            }


            if (valid) {

                result[i] =

                    sum /

                    weightSum;

            }

        }


        return result;

    }


    /* ======================================================
       PRICE EXTRACTION
    ====================================================== */

    extractPrices(data) {

        if (

            typeof data[0] === "number"

        ) {

            return data;

        }


        return data.map(

            candle =>

                Number(

                    candle[this.source]

                )

        );

    }


    /* ======================================================
       SIGNAL
    ====================================================== */

    signal(current, previous) {

        if (

            current == null ||

            previous == null

        ) {

            return "NEUTRAL";

        }


        if (

            current >

            previous

        ) {

            return "UP";

        }


        if (

            current <

            previous

        ) {

            return "DOWN";

        }


        return "FLAT";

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

                this.period,

            source:

                this.source

        };

    }

}


window.HMA = HMA;