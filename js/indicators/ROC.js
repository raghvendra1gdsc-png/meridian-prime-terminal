/* ==========================================================
   JPMC PORTFOLIO TRACKER
   Rate of Change (ROC)
========================================================== */

"use strict";

class ROC {

    constructor(options = {}) {

        this.period = options.period ?? 12;

        this.source = options.source ?? "close";

        this.name = "ROC";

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

        const length = data.length;

        const result =

            new Array(length)

            .fill(null);

        if (

            length <= this.period

        ) {

            return result;

        }

        const prices =

            this.extractPrices(data);

        for (

            let i = this.period;

            i < length;

            i++

        ) {

            const previous =

                prices[i - this.period];

            const current =

                prices[i];

            if (

                previous === 0

            ) {

                result[i] = 0;

                continue;

            }

            result[i] =

                (

                    (

                        current -

                        previous

                    ) /

                    previous

                ) * 100;

        }

        return result;

    }


    /* ======================================================
       STREAMING UPDATE
    ====================================================== */

    update(

        currentPrice,

        previousPrice

    ) {

        if (

            previousPrice === 0

        ) {

            return 0;

        }

        return (

            (

                currentPrice -

                previousPrice

            ) /

            previousPrice

        ) * 100;

    }


    /* ======================================================
       SIGNALS
    ====================================================== */

    signal(value) {

        if (value == null) {

            return "NEUTRAL";

        }

        if (

            value > 0

        ) {

            return "BULLISH";

        }

        if (

            value < 0

        ) {

            return "BEARISH";

        }

        return "NEUTRAL";

    }


    isPositive(value) {

        return value > 0;

    }


    isNegative(value) {

        return value < 0;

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


    setSource(source) {

        this.source = source;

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

window.ROC = ROC;