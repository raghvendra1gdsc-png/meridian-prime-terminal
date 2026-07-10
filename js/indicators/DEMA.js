/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Double Exponential Moving Average (DEMA)
========================================================== */

"use strict";

class DEMA {

    constructor(options = {}) {

        this.period = options.period ?? 20;

        this.source = options.source ?? "close";

        this.name = "DEMA";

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


        const ema1 =

            this.EMA(

                prices,

                this.period

            );


        const ema2 =

            this.EMA(

                ema1,

                this.period

            );


        const result =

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

                ema1[i] !== null &&

                ema2[i] !== null

            ) {

                result[i] =

                    (

                        2 *

                        ema1[i]

                    )

                    -

                    ema2[i];

            }

        }


        return result;

    }


    /* ======================================================
       EMA INTERNAL
    ====================================================== */

    EMA(values, period) {

        const result =

            new Array(

                values.length

            )

            .fill(null);


        if (

            values.length < period

        ) {

            return result;

        }


        let sum = 0;


        for (

            let i = 0;

            i < period;

            i++

        ) {

            if (

                values[i] == null

            ) {

                return result;

            }

            sum += values[i];

        }


        let ema =

            sum /

            period;


        result[

            period - 1

        ] = ema;


        const multiplier =

            2 /

            (

                period +

                1

            );


        for (

            let i = period;

            i < values.length;

            i++

        ) {


            if (

                values[i] == null

            ) {

                continue;

            }


            ema =

                (

                    values[i] -

                    ema

                )

                *

                multiplier +

                ema;


            result[i] = ema;

        }


        return result;

    }


    /* ======================================================
       STREAMING UPDATE
    ====================================================== */

    update(

        ema1,

        ema2

    ) {

        return (

            2 *

            ema1

        )

        -

        ema2;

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

    signal(

        current,

        previous

    ) {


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


window.DEMA = DEMA;